// Ringkasan ulasan yang diambil langsung dari Google Play: porsi nada, kecocokan dengan bintang,
// tren harian atau mingguan, kata penentu, daftar yang bisa disaring, dan baris CSV.
// Murni hitungan tanpa modul Node, jadi jalan di peramban.

import { CAP_REVIEWS } from "@/lib/cap";
import { LABEL_ID, type Label } from "@/lib/fmt";
import { addDays, fmtDate, weekStart, wibDate, wibDateTime, wibMidnight } from "@/lib/wib";

/** Satu ulasan seperti yang dibalas /api/reviews. */
export type LiveReview = {
  id: string;
  at: string; // waktu ulasan dari Google Play, ISO UTC
  score: number; // bintang 1 sampai 5
  content: string; // sudah disamarkan
  thumbsUp: number;
  replied: boolean;
  label: Label | null; // kosong kalau tidak ada satu pun kata yang dikenali model
  confidence: number | null;
  words: [string, number][];
};

export type Tones = Record<Label, number>;
export type TrendRow = { period: string; label: string } & Tones;
export type TopWord = { word: string; score: number; docs: number };
export type SortKey = "terbaru" | "disukai" | "keyakinan";
export type ToneFilter = Label | "unreadable" | null;

export const CSV_HEADER = ["tanggal", "bintang", "nada", "keyakinan", "disukai", "dibalas", "ulasan"];
const DAY_MS = 86_400_000;
const time = (r: LiveReview) => Date.parse(r.at);

/** Aturan label dataset IGAR: bintang 1-2 negatif, 3 netral, 4-5 positif. */
export function starLabel(score: number): Label {
  return score <= 2 ? "negative" : score === 3 ? "neutral" : "positive";
}

/** Gabungkan halaman baru tanpa ulasan kembar, berhenti tepat di batas 1.000. */
export function addPage(items: LiveReview[], page: LiveReview[], cap = CAP_REVIEWS): { items: LiveReview[]; capped: boolean } {
  const seen = new Set(items.map((r) => r.id));
  const merged = [...items, ...page.filter((r) => !seen.has(r.id))];
  return merged.length >= cap ? { items: merged.slice(0, cap), capped: true } : { items: merged, capped: false };
}

export function readable(items: LiveReview[]): LiveReview[] {
  return items.filter((r) => r.label !== null);
}

export function countTones(items: LiveReview[]): Tones {
  const c: Tones = { negative: 0, neutral: 0, positive: 0 };
  for (const r of items) if (r.label) c[r.label] += 1;
  return c;
}

/** Porsi ulasan terbaca yang nadanya sama dengan nada dari bintangnya. */
export function starAgreement(items: LiveReview[]): number | null {
  const rs = readable(items);
  if (rs.length === 0) return null;
  return rs.filter((r) => starLabel(r.score) === r.label).length / rs.length;
}

export function repliedShare(items: LiveReview[]): number | null {
  return items.length ? items.filter((r) => r.replied).length / items.length : null;
}

/** Tren dihitung per minggu kalau rentang ulasannya lebih dari 62 hari, supaya batangnya tetap terbaca. */
export function isWeekly(items: LiveReview[]): boolean {
  const ts = readable(items).map(time);
  if (ts.length === 0) return false;
  return Math.floor((Math.max(...ts) - Math.min(...ts)) / DAY_MS) > 62;
}

/**
 * Jumlah ulasan per nada per hari atau per minggu (WIB). Periode tanpa ulasan tetap muncul dengan nol,
 * dan sumbunya bisa direntangkan sampai tanggal `from` dan `to` supaya hari kosong di ujung ikut terlihat.
 */
export function trend(items: LiveReview[], from?: string, to?: string): TrendRow[] {
  const rs = readable(items);
  if (rs.length === 0) return [];
  const weekly = isWeekly(items);
  const periodOf = (r: LiveReview) => (weekly ? weekStart(wibDate(time(r))) : wibDate(time(r)));
  const byPeriod = new Map<string, Tones>();
  for (const r of rs) {
    const p = periodOf(r);
    const row = byPeriod.get(p) ?? { negative: 0, neutral: 0, positive: 0 };
    row[r.label as Label] += 1;
    byPeriod.set(p, row);
  }
  const keys = [...byPeriod.keys()].sort();
  const align = (d: string) => (weekly ? weekStart(d) : d);
  const first = from && align(from) < keys[0] ? align(from) : keys[0];
  const last = to && align(to) > keys[keys.length - 1] ? align(to) : keys[keys.length - 1];
  const out: TrendRow[] = [];
  for (let p = first; wibMidnight(p) <= wibMidnight(last); p = addDays(p, weekly ? 7 : 1)) {
    const c = byPeriod.get(p) ?? { negative: 0, neutral: 0, positive: 0 };
    out.push({ period: p, label: fmtDate(p, weekly ? "short" : "dm"), ...c });
  }
  return out;
}

/** Kata yang paling mendorong ulasan ke nada ini, beserta berapa ulasan yang memuatnya. */
export function topWords(items: LiveReview[], label: Label, n = 10): TopWord[] {
  const score = new Map<string, number>();
  const docs = new Map<string, number>();
  let nLabel = 0;
  for (const r of items) {
    if (r.label !== label) continue;
    nLabel += 1;
    for (const [w, s] of r.words) {
      score.set(w, (score.get(w) ?? 0) + s);
      docs.set(w, (docs.get(w) ?? 0) + 1);
    }
  }
  return [...score.entries()]
    .map(([word, s]) => ({ word, score: s, docs: docs.get(word) ?? 0 }))
    .filter((w) => w.docs >= 2 || nLabel < 20)
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

/** Daftar untuk ditampilkan: saring per nada dan kata, lalu urutkan. */
export function listReviews(items: LiveReview[], tone: ToneFilter = null, sort: SortKey = "terbaru", query = ""): LiveReview[] {
  const q = query.trim().toLowerCase();
  const rows = items.filter(
    (r) => (tone === null || (tone === "unreadable" ? r.label === null : r.label === tone)) && (!q || r.content.toLowerCase().includes(q)),
  );
  const key: Record<SortKey, (r: LiveReview) => number> = {
    terbaru: time,
    disukai: (r) => r.thumbsUp,
    keyakinan: (r) => r.confidence ?? -1,
  };
  return rows.sort((a, b) => key[sort](b) - key[sort](a) || time(b) - time(a));
}

/** Baris CSV: waktu WIB, bintang, nada, keyakinan, jumlah disukai, sudah dibalas, dan teks tersamarkan. */
export function csvRows(items: LiveReview[]): (string | number)[][] {
  const rows = [...items].sort((a, b) => time(b) - time(a));
  return [
    CSV_HEADER,
    ...rows.map((r) => [
      wibDateTime(time(r)),
      r.score,
      r.label ? LABEL_ID[r.label] : "Tidak terbaca",
      r.confidence === null ? "" : r.confidence.toFixed(3),
      r.thumbsUp,
      r.replied ? "sudah" : "belum",
      r.content,
    ]),
  ];
}
