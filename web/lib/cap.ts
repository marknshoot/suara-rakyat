// Batas satu pencarian dan ukuran satu halaman ulasan Google Play.
// Google Play selalu membalas 150 ulasan per permintaan (angka tetap di google-play-scraper),
// jadi satu halaman di sini juga 150. Batas 1.000 tercapai di halaman ketujuh.
export const CAP_REVIEWS = 1000;
export const PAGE_REVIEWS = 150;

export function capReached(count: number) {
  return count >= CAP_REVIEWS;
}

export function capRemaining(count: number) {
  return Math.max(0, CAP_REVIEWS - count);
}
