import test from "node:test";
import assert from "node:assert/strict";
import { addDays, fmtDate, isValidDate, todayWib, weekStart, wibDateTime, wibMidnight } from "../lib/wib.ts";

test("tengah malam WIB sama dengan 17.00 UTC hari sebelumnya", () => {
  assert.equal(new Date(wibMidnight("2026-12-08")).toISOString(), "2026-12-07T17:00:00.000Z");
});

test("hari ini dihitung menurut jam Jakarta", () => {
  assert.equal(todayWib(Date.parse("2026-12-09T18:00:00Z")), "2026-12-10");
});

test("tanggal tidak valid ditolak", () => {
  assert.equal(isValidDate("2026-02-29"), false);
  assert.equal(isValidDate("2028-02-29"), true);
  assert.equal(isValidDate("10/12/2026"), false);
});

test("pekan dimulai hari Senin dan tanggal bisa digeser lintas bulan", () => {
  assert.equal(weekStart("2026-12-13"), "2026-12-07"); // Minggu
  assert.equal(weekStart("2026-12-07"), "2026-12-07"); // Senin
  assert.equal(addDays("2026-11-30", 1), "2026-12-01");
});

test("format tanggal dan waktu untuk layar dan CSV", () => {
  assert.equal(fmtDate("2026-12-08"), "08/12/2026");
  assert.equal(fmtDate("2026-12-08", "dm"), "08/12");
  assert.equal(wibDateTime(Date.parse("2026-12-08T07:05:00Z")), "2026-12-08 14:05");
});
