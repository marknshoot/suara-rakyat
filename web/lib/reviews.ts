import { wibDate } from "@/lib/wib";

export type RawReview = { id: string; at: string; score: number; content: string; thumbsUp?: number; replied?: boolean };

/** Tanggal WIB sebuah ulasan. Cap waktu Google Play berupa UTC, jadi tidak cukup dipotong 10 huruf. */
export function dayOf(at: string) {
  const t = Date.parse(at);
  return Number.isNaN(t) ? "" : wibDate(t);
}

export function inRange(at: string, start: string, end: string) {
  const day = dayOf(at);
  if (!day) return false;
  if (start && day < start) return false;
  if (end && day > end) return false;
  return true;
}

export function olderThan(at: string, start: string) {
  return Boolean(start) && dayOf(at) < start;
}

export function unscored(text: string) {
  return text.trim().length === 0;
}
