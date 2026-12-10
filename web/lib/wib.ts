// Semua tanggal di panel ulasan memakai WIB (UTC+7), apa pun zona waktu server atau peramban.
// Google Play memberi waktu ulasan dalam UTC, sedangkan pengelola memilih tanggal menurut jam Jakarta.

export const WIB_OFFSET_MS = 7 * 3600 * 1000;
const DAY_MS = 86_400_000;
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** "2026-12-08" menjadi milidetik UTC untuk pukul 00.00 WIB di tanggal itu. */
export function wibMidnight(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d) - WIB_OFFSET_MS;
}

/** Tanggal WIB (YYYY-MM-DD) dari waktu UTC dalam milidetik. */
export function wibDate(ms: number): string {
  return new Date(ms + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

/** Waktu ulasan dalam WIB, misalnya "2026-12-08 14:05", untuk kolom tanggal di CSV. */
export function wibDateTime(ms: number): string {
  return new Date(ms + WIB_OFFSET_MS).toISOString().slice(0, 16).replace("T", " ");
}

export function todayWib(now = Date.now()): string {
  return wibDate(now);
}

export function addDays(date: string, days: number): string {
  return wibDate(wibMidnight(date) + days * DAY_MS);
}

export function isValidDate(date: string): boolean {
  if (!DATE_RE.test(date)) return false;
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** Senin pertama pekan itu (pekan Senin sampai Minggu). */
export function weekStart(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Minggu
  return addDays(date, -((dow + 6) % 7));
}

/** "2026-12-08" menjadi "08/12/2026", "08/12/26" (short), atau "08/12" (dm) untuk label grafik. */
export function fmtDate(date: string, style: "full" | "short" | "dm" = "full"): string {
  const [y, m, d] = date.split("-");
  if (style === "dm") return `${d}/${m}`;
  return `${d}/${m}/${style === "short" ? y.slice(2) : y}`;
}
