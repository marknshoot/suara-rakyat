import * as scraperModule from "google-play-scraper";
import { PAGE_REVIEWS } from "@/lib/cap";
import type { RawReview } from "@/lib/reviews";

type Payload = { id?: string; date?: string; score?: number; text?: string };
type Hasil = { data?: Payload[]; nextPaginationToken?: string | null };
type Scraper = {
  reviews(opts: { appId: string; sort: number; num: number; country: string; lang: string; nextPaginationToken?: string }): Promise<Hasil>;
  sort: { NEWEST: number };
};
const scraper = ((scraperModule as unknown as { default?: Scraper }).default ?? scraperModule) as unknown as Scraper;
export type Page = { reviews: RawReview[]; nextToken: string | null };

export async function fetchPage(appId: string, token: string | null): Promise<Page> {
  const result = await scraper.reviews({
    appId,
    sort: scraper.sort.NEWEST,
    num: PAGE_REVIEWS,
    country: "id",
    lang: "id",
    ...(token ? { nextPaginationToken: token } : {}),
  });
  const data = result.data ?? [];
  const reviews = data.map((r) => ({ id: r.id ?? "", at: r.date ?? "", score: Number(r.score ?? 0), content: r.text ?? "" }));
  return { reviews, nextToken: result.nextPaginationToken ?? null };
}
