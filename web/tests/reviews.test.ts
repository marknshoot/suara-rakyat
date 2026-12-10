import test from "node:test";
import assert from "node:assert/strict";
import { dayOf, inRange, olderThan, unscored } from "../lib/reviews.ts";
import { CAP_REVIEWS, capReached, capRemaining } from "../lib/cap.ts";
import { maskPersonal } from "../lib/mask.ts";

test("hari diambil dari cap waktu dalam WIB", () => {
  assert.equal(dayOf("2026-11-14T11:46:21Z"), "2026-11-14");
  // 18.30 UTC sudah 01.30 WIB keesokan harinya
  assert.equal(dayOf("2026-11-14T18:30:00Z"), "2026-11-15");
});

test("rentang tanggal inklusif di kedua ujung", () => {
  // 1 Nov 00.00 WIB dan 7 Nov 23.59 WIB
  assert.equal(inRange("2026-10-31T17:00:00Z", "2026-11-01", "2026-11-07"), true);
  assert.equal(inRange("2026-11-07T16:59:00Z", "2026-11-01", "2026-11-07"), true);
});

test("di luar rentang ditolak", () => {
  // 31 Okt 23.59 WIB dan 8 Nov 00.00 WIB
  assert.equal(inRange("2026-10-31T16:59:00Z", "2026-11-01", "2026-11-07"), false);
  assert.equal(inRange("2026-11-07T17:00:00Z", "2026-11-01", "2026-11-07"), false);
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
