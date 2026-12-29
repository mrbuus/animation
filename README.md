# Хөдөлгөөний сан

Вэб (CSS, жижиг JS) ба Flutter-т нийтлэг 8 хөдөлгөөн. Гадны сан хэрэглэхгүй.
Тоо нэг газар: `tokens.json` (120, 180, 260 ms). Солиод `npm run build`.

| Хөдөлгөөн | Нээх / хаах, ms | Вэб | Flutter | Хэзээ | Хэзээ биш |
|---|---|---|---|---|---|
| Дэлгэгдэх | 260 / 180 | `.motion-expand` | `MotionExpand` | Нэмэлт мэдээлэл нээх | Нэг дор олон арван мөр |
| `<details>` | 260 / 180 | `expandDetails()`, `class="expand"` | - | Safari-д; Chrome-д `interpolate-size` CSS | Унждаг цэс |
| Цонх | 260 / 180 | `.motion-dialog` | Flutter-ийн өөрийнх | Асуух, баталгаажуулах | Энгийн мэдэгдэл |
| Доороос гарах | 260 / 180 | `.motion-sheet` | Flutter-ийн өөрийнх | Утсан дээрх сонголт | Том дэлгэц |
| Таб солих | 180 | `.motion-shift` | Flutter-ийн өөрийнх | Хөрш хэсэг рүү | Шалгалтын бодлого солих |
| Хадгалсны хариу | 120 | `.motion-swap` | `AnimatedSwitcher` | Хүн товч дарсан үед | Автомат хадгалалт |
| Жагсаалт | 180 / 120 | `flip`, `leave` | `MotionListItem` | Хүний нэмсэн, хассан мөр | Серверээс ирсэн олон мөр |
| Ачаалалт | 180 | `.motion-in`, `.motion-out` | `MotionReload` | Саарал мөрийг солих | 300 ms-ээс хурдан хариу |
| Хуудас шилжих | 180 | `.motion-shift` | Аппын шилжилт | Зөвхөн агуулгын хэсэг | Бүтэн дэлгэц, цэс |

## Дуудах

Үргэлж тодорхой tag-аар. npm-д tar.gz холбоос: `github:` хэлбэр нь build хийх машинд git, ssh шаарддаг. `main`-аас шууд татахгүй.

```json
"@mrbuus/animation": "https://github.com/mrbuus/animation/archive/refs/tags/v0.5.0.tar.gz"
```

```css
@import "@mrbuus/animation/motion.css";
```

```yaml
mrbuus_animation:
  git: { url: https://github.com/mrbuus/animation, ref: v0.5.0, path: flutter }
```

Төсөл `--dur-micro`, `--dur-base`, `--dur-enter`, `--ease-out` хувьсагчтай бол сан түүнийг нь дагана.

Эцэг нь шууд устгадаг цонхонд: `leaveRemoved(".dialog, .overlay")` хаагдах хөдөлгөөнийг нь дуусгана.

Ачаалалтын загварын оронд орсон агуулгыг `revealLoaded(".skeleton")` бүдгэрүүлж гаргана.

## Томьёо

- Муруй: `cubic-bezier(0.2, 0, 0, 1)`, хурдан эхэлж зөөлөн зогсоно.
- Жагсаалт: шилжилт = хуучин байр - шинэ байр; үүнээс 0 хүртэл `translateY`.
- Хаагдах хугацаа нээгдэхээс богино.

## Шалгах

`npm test`, `cd flutter && flutter test`. Үзэх: `python3 -m http.server`, дараа нь `/demo/`.
Дүрэм, алдаа, хэмжилт: [SURGAMJ.md](SURGAMJ.md). Эх сурвалж: [SOURCES.md](SOURCES.md).
