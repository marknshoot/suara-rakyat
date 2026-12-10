// Kata penentu satu ulasan: token yang paling mendorong model ke nada pilihannya.
// Kata umum yang ikut mendorong tapi tidak menunjukkan topik keluhan atau pujian dibuang.

import type { TokenContribution } from "@/lib/model";

export const GENERIC = new Set([
  "tidak", "aplikasi", "aplikasinya", "sangat", "yang", "dan", "ini", "itu", "saya", "nya",
  "aja", "juga", "untuk", "dengan", "sudah", "lagi", "jadi", "kok", "sih",
]);
export const MAX_WORDS = 12;

/** Gabungkan dorongan token yang sama, buang yang tidak bermakna, ambil paling banyak 12 kata terkuat. */
export function pushWords(tokens: TokenContribution[]): [string, number][] {
  const push = new Map<string, number>();
  for (const { token, weight } of tokens) {
    if (weight <= 0 || token.length < 3 || /^\d+$/.test(token) || GENERIC.has(token)) continue;
    push.set(token, (push.get(token) ?? 0) + weight);
  }
  return [...push.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_WORDS)
    .map(([w, s]) => [w, Math.round(s * 10_000) / 10_000]);
}
