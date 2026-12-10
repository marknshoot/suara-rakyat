import test from "node:test";
import assert from "node:assert/strict";
import { dayOf, inRange, olderThan, unscored } from "../lib/reviews.ts";
import { CAP_REVIEWS, capReached, capRemaining } from "../lib/cap.ts";
import { maskPersonal } from "../lib/mask.ts";

test("hari diambil dari cap waktu", () => {
  assert.equal(dayOf("2026-11-14T11:46:21Z"), "2026-11-14");
});

test("rentang tanggal inklusif di kedua ujung", () => {
  assert.equal(inRange("2026-11-01T10:00:00Z", "2026-11-01", "2026-11-07"), true);
  assert.equal(inRange("2026-11-07T23:59:00Z", "2026-11-01", "2026-11-07"), true);
});

test("di luar rentang ditolak", () => {
  assert.equal(inRange("2026-10-31T23:59:00Z", "2026-11-01", "2026-11-07"), false);
  assert.equal(inRange("2026-11-08T00:00:00Z", "2026-11-01", "2026-11-07"), false);
});

test("cap waktu kosong tidak dianggap masuk rentang", () => {
  assert.equal(inRange("", "2026-11-01", "2026-11-07"), false);
});

test("halaman yang sudah melewati tanggal mulai menandai batas", () => {
  assert.equal(olderThan("2026-10-30T00:00:00Z", "2026-11-01"), true);
  assert.equal(olderThan("2026-11-02T00:00:00Z", "2026-11-01"), false);
});

test("teks kosong tidak dinilai model", () => {
  assert.equal(unscored("   \n "), true);
  assert.equal(unscored("bagus"), false);
});

test("batas seribu ulasan", () => {
  assert.equal(CAP_REVIEWS, 1000);
  assert.equal(capReached(999), false);
  assert.equal(capReached(1000), true);
  assert.equal(capRemaining(940), 60);
  assert.equal(capRemaining(1000), 0);
});

test("surel dan angka panjang disamarkan", () => {
  assert.equal(maskPersonal("hubungi budi@example.com"), "hubungi [email]");
  assert.equal(maskPersonal("nomor saya 081234567890"), "nomor saya [angka]");
  assert.equal(maskPersonal("kode 12345 tetap"), "kode 12345 tetap");
  assert.equal(maskPersonal("aplikasi bagus"), "aplikasi bagus");
});
