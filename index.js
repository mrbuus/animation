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
