// tokens.json -> tokens.css, flutter/lib/tokens.dart. Тоог зөвхөн tokens.json-д солино.
import { readFileSync, writeFileSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const { duration, ease } = JSON.parse(readFileSync(at("tokens.json"), "utf8"));
const names = Object.entries(duration);
const head = "tokens.json-оос гарсан. Гараар засахгүй: npm run build";

export const files = {
  "tokens.css": `/* ${head} */
:root {
${names.map(([k, v]) => `  --motion-${k}: var(--dur-${k}, ${v}ms);`).join("\n")}
  --motion-ease: var(--ease-out, cubic-bezier(${ease.join(", ")}));
}
@media (prefers-reduced-motion: reduce) {
  :root {
${names.map(([k]) => `    --motion-${k}: 0ms;`).join("\n")}
  }
}
`,
  "flutter/lib/tokens.dart": `// ${head}
import 'package:flutter/widgets.dart';

abstract final class Motion {
${names.map(([k, v]) => `  static const ${k} = Duration(milliseconds: ${v});`).join("\n")}
  static const ease = Cubic(${ease.join(", ")});

  /// Хөдөлгөөн багасгах тохиргоотой үед 0 (iOS-ынх disableAnimations-д ордоггүй).
  static Duration of(BuildContext context, Duration d) =>
      (MediaQuery.maybeDisableAnimationsOf(context) ?? false) ||
              WidgetsBinding.instance.platformDispatcher.accessibilityFeatures.reduceMotion
          ? Duration.zero
          : d;
}
`,
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()))
  for (const [p, text] of Object.entries(files)) writeFileSync(at(p), text);
