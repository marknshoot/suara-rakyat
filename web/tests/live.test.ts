import test from "node:test";
import assert from "node:assert/strict";
import {
  addPage, countTones, csvRows, isWeekly, listReviews, repliedShare, starAgreement, starLabel, topWords, trend, type LiveReview,
} from "../lib/live.ts";

const HOUR = 3_600_000;
const t0 = Date.parse("2026-10-16T09:00:00+07:00");
const mk = (i: number, label: LiveReview["label"], score: number, content: string, words: [string, number][] = []): LiveReview => ({
  id: `r${i}`,
  at: new Date(t0 - i * 24 * HOUR).toISOString(),
  score,
  content,
  thumbsUp: i,
  replied: i === 0,
  label,
  confidence: label ? 0.5 + i / 20 : null,
  words,
});
const items = [
  mk(0, "negative", 1, "aplikasi error terus gak bisa login", [["error", 0.6], ["login", 0.3]]),
  mk(1, "negative", 1, "otp tidak masuk, error terus", [["otp", 0.5], ["error", 0.4]]),
  mk(2, "positive", 5, "mantap sangat membantu", [["mantap", 0.7]]),
  mk(3, "positive", 4, "mantap terima kasih", [["mantap", 0.6]]),
  mk(4, null, 3, "⭐⭐⭐"),
  mk(5, "neutral", 1, "nik saya [angka] tidak terdaftar", [["terdaftar", 0.2]]),
];

test("nada dihitung tanpa ulasan yang tidak terbaca", () => {
  assert.deepEqual(countTones(items), { negative: 2, neutral: 1, positive: 2 });
});

test("kecocokan dengan bintang hanya atas ulasan terbaca", () => {
  assert.equal(starLabel(2), "negative");
  assert.equal(starLabel(3), "neutral");
  assert.equal(starAgreement(items), 4 / 5); // r5 bintang 1 tapi dibaca netral
  assert.equal(repliedShare(items), 1 / 6);
  assert.equal(starAgreement([]), null);
});

test("tren harian berjumlah sama dan hari kosong tetap muncul", () => {
  const rows = trend(items);
  assert.equal(rows.reduce((s, r) => s + r.negative + r.neutral + r.positive, 0), 5);
  assert.equal(rows.length, 6); // 11 sampai 16 Okt, 12 Okt hanya berisi ulasan tak terbaca
  assert.equal(isWeekly(items), false);
  const wide = trend(items, "2026-10-09", "2026-10-18");
  assert.equal(wide.length, 10);
  assert.equal(wide[0].period, "2026-10-09");
});

test("tren mingguan kalau rentang lebih dari 62 hari", () => {
  const far = [...items, { ...items[0], id: "lama", at: new Date(t0 - 70 * 24 * HOUR).toISOString() }];
  assert.equal(isWeekly(far), true);
  for (const r of trend(far)) assert.equal(new Date(`${r.period}T00:00:00Z`).getUTCDay(), 1);
});

test("kata penentu dijumlah per nada", () => {
  const neg = topWords(items, "negative");
  assert.equal(neg[0].word, "error");
  assert.equal(neg[0].docs, 2);
  assert.deepEqual(topWords(items, "positive").map((w) => w.word), ["mantap"]);
});

test("daftar bisa disaring per nada, tak terbaca, dan kata, lalu diurutkan", () => {
  assert.ok(listReviews(items, "negative").every((r) => r.label === "negative"));
  assert.deepEqual(listReviews(items, "unreadable").map((r) => r.id), ["r4"]);
  assert.deepEqual(listReviews(items, null, "terbaru", "MANTAP").map((r) => r.id), ["r2", "r3"]);
  const likes = listReviews(items, null, "disukai").map((r) => r.thumbsUp);
  assert.deepEqual(likes, [...likes].sort((a, b) => b - a));
});

test("CSV memakai waktu WIB dan menandai ulasan tak terbaca", () => {
  const rows = csvRows(items);
  assert.deepEqual(rows[0], ["tanggal", "bintang", "nada", "keyakinan", "disukai", "dibalas", "ulasan"]);
  assert.equal(rows[1][0], "2026-10-16 09:00");
  assert.ok(rows.flat().includes("Tidak terbaca"));
});

test("halaman digabung tanpa kembar dan berhenti tepat di batas", () => {
  const a = addPage([], items.slice(0, 3), 4);
  assert.equal(a.capped, false);
  const b = addPage(a.items, items.slice(2), 4);
  assert.equal(b.items.length, 4);
  assert.equal(b.capped, true);
  assert.deepEqual(b.items.map((r) => r.id), ["r0", "r1", "r2", "r3"]);
});
