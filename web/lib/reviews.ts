export type RawReview = { id: string; at: string; score: number; content: string };

export function dayOf(at: string) {
  return at.slice(0, 10);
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
