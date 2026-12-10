export const CAP_REVIEWS = 1000;
export const PAGE_REVIEWS = 200;

export function capReached(count: number) {
  return count >= CAP_REVIEWS;
}

export function capRemaining(count: number) {
  return Math.max(0, CAP_REVIEWS - count);
}
