import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { files } from "./build.mjs";
import { toMs } from "./index.js";

test("үүсгэсэн файлууд tokens.json-той таарна", () => {
  for (const [p, text] of Object.entries(files)) assert.equal(readFileSync(new URL(p, import.meta.url), "utf8"), text, p);
});
test("хугацааны нэгж", () => {
  assert.equal(toMs("180ms"), 180);
  assert.equal(toMs(".18s"), 180);
  assert.equal(toMs(""), 0);
});
test("motion.css дотор тогтмол хугацаа алга", () => {
  assert.doesNotMatch(readFileSync(new URL("motion.css", import.meta.url), "utf8"), /[1-9]\d*ms/);
});
