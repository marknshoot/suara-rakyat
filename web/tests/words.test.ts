import test from "node:test";
import assert from "node:assert/strict";
import { pushWords } from "../lib/words.ts";

test("kata penentu menggabungkan token sama dan membuang kata umum", () => {
  const words = pushWords([
    { token: "otp", weight: 0.4 },
    { token: "tidak", weight: 0.9 },
    { token: "otp", weight: 0.1 },
    { token: "masuk", weight: 0.2 },
    { token: "ok", weight: 0.5 },
    { token: "12345", weight: 0.3 },
    { token: "bagus", weight: -0.2 },
  ]);
  assert.deepEqual(words, [["otp", 0.5], ["masuk", 0.2]]);
});

test("paling banyak dua belas kata", () => {
  const banyak = Array.from({ length: 20 }, (_, i) => ({ token: `kata${i}`, weight: 1 + i }));
  assert.equal(pushWords(banyak).length, 12);
  assert.equal(pushWords(banyak)[0][0], "kata19");
});
