/** "180ms" | ".18s" -> 180 (CSS шахагч нэгжийг нь сольдог) */
export function toMs(text) {
  const n = parseFloat(text);
  return Number.isFinite(n) ? (text.trim().endsWith("ms") ? n : n * 1000) : 0;
}

const read = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
const options = (el, name) => ({ duration: toMs(read(el, name)), easing: read(el, "--motion-ease") || "ease-out" });

/** Элемент доторх төгсгөлтэй хөдөлгөөн бүгд дуусахыг хүлээнэ */
export function settled(el) {
  return Promise.allSettled(
    el.getAnimations({ subtree: true })
      .filter((a) => a.effect.getTiming().iterations !== Infinity)
      .map((a) => a.finished),
  );
}

/** Жагсаалтыг change() өөрчилнө; үлдсэн мөрүүд шинэ байр руугаа гулсаж, шинэ мөр дээрээс орно */
export function flip(list, change) {
  const from = new Map([...list.children].map((el) => [el, el.getBoundingClientRect().top]));
  change();
  const o = options(list, "--motion-base");
  for (const el of list.children) {
    if (!from.has(el)) el.animate({ opacity: [0, 1], transform: ["translateY(-12px)", "none"] }, o);
    else {
      const dy = from.get(el) - el.getBoundingClientRect().top;
      if (dy) el.animate({ transform: [`translateY(${dy}px)`, "none"] }, o);
    }
  }
}

const leaving = new WeakSet();
/** Мөрийг бүдгэрүүлж хасна. Хоёр дарахад нэг л удаа ажиллана */
export async function leave(row) {
  if (leaving.has(row)) return;
  leaving.add(row);
  await row.animate({ opacity: [1, 0] }, { ...options(row, "--motion-micro"), fill: "forwards" }).finished;
  if (row.parentElement) flip(row.parentElement, () => row.remove());
}

const interactive = "a, button, input, select, textarea, label";
/** Нээлттэй <details>-ийн хаалттай үеийн өндөр */
function closedHeight(details, summary) {
  const d = getComputedStyle(details), s = getComputedStyle(summary);
  return summary.offsetHeight + ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"].reduce((n, k) => n + parseFloat(d[k]), 0)
    + parseFloat(s.marginTop) + parseFloat(s.marginBottom);
}

/** interpolate-size-гүй хөтчид (Safari) <details class="expand">-ийг зөөлөн нээж, хаана. Нэг удаа дуудна; цэвэрлэх функц буцаана */
export function expandDetails(root = document) {
  if (CSS.supports("interpolate-size", "allow-keywords")) return () => {};
  const closing = new WeakMap();
  const run = (el, from, to, ms) =>
    el.animate({ height: [`${from}px`, `${to}px`], overflow: ["clip", "clip"] }, { duration: ms, easing: options(el, "--motion-base").easing });
  const onClick = (e) => {
    const summary = e.target.closest?.("summary"), details = summary?.parentElement;
    if (e.defaultPrevented || !details?.matches("details.expand") || e.target.closest(interactive)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = details.offsetHeight;
    const busy = closing.get(details);
    if (busy) {
      // Хаагдаж байхад дахин дарвал буцаж нээгдэнэ
      e.preventDefault();
      closing.delete(details);
      busy.cancel();
      run(details, from, details.offsetHeight, toMs(read(details, "--motion-enter")));
    } else if (details.open) {
      e.preventDefault();
      const a = run(details, from, closedHeight(details, summary), toMs(read(details, "--motion-base")));
      closing.set(details, a);
      a.finished.then(() => { closing.delete(details); details.open = false; }, () => {});
    } else {
      requestAnimationFrame(() => details.open && run(details, from, details.offsetHeight, toMs(read(details, "--motion-enter"))));
    }
  };
  root.addEventListener("click", onClick);
  return () => root.removeEventListener("click", onClick);
}

/**
 * Эцэг нь шууд устгасан цонхыг хаагдах хөдөлгөөнтэй нь дуусгана: `selector`-т таарсан,
 * data-state="open" хэвээр устсан элементийг буцааж тавиад "closed" болгож, хөдөлгөөн дуусмагц хасна.
 * Хуулбар нь хүрэлт, фокус, дэлгэц уншигчид үгүй. Нэг удаа дуудна; цэвэрлэх функц буцаана.
 */
export function leaveRemoved(selector, root = document.body) {
  const ours = new WeakSet();
  const observer = new MutationObserver((records) => {
    for (const { removedNodes } of records) for (const el of removedNodes) {
      if (!(el instanceof HTMLElement) || el.isConnected || ours.has(el) || el.dataset.state !== "open" || !el.matches(selector)) continue;
      // Дэвсгэр дотроо цонхтой бол хоёул хаагдана.
      for (const x of el.querySelectorAll(selector)) x.dataset.state = "closed";
      ours.add(el);
      el.inert = true;
      el.ariaHidden = "true";
      el.removeAttribute("role");
      // Дахин нээсэн цонхны талбар, шошготой давхцахгүй.
      for (const x of el.querySelectorAll("[id], [for]")) {
        x.removeAttribute("id");
        x.removeAttribute("for");
      }
      el.style.pointerEvents = "none";
      el.dataset.state = "closed";
      root.append(el);
      settled(el).then(() => el.remove());
    }
  });
  observer.observe(root, { childList: true, subtree: true });
  return () => observer.disconnect();
}

/**
 * Ачаалалтын загвар (`skeleton`) арилмагц түүний оронд орсон агуулгыг бүдгэрүүлж гаргана. Нэг удаа дуудна;
 * цэвэрлэх функц буцаана. Шинэ агуулга дотор загвар үлдсэн бол хүлээнэ.
 */
export function revealLoaded(skeleton, root = document.body) {
  const has = (el) => el instanceof HTMLElement && (el.matches(skeleton) || el.querySelector(skeleton));
  const observer = new MutationObserver((records) => {
    const parents = new Set();
    for (const r of records) for (const el of r.removedNodes) if (!el.isConnected && has(el)) parents.add(r.target);
    for (const r of records) if (parents.has(r.target)) for (const el of r.addedNodes) {
      if (!(el instanceof HTMLElement) || !el.isConnected || has(el) || el.getAnimations().length) continue;
      const o = options(el, "--motion-base");
      if (o.duration) el.animate({ opacity: [0, 1] }, o);
    }
  });
  observer.observe(root, { childList: true, subtree: true });
  return () => observer.disconnect();
}
