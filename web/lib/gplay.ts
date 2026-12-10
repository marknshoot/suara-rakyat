import * as scraperModule from "google-play-scraper";
import type { RawReview } from "@/lib/reviews";

type Payload = { id?: string; date?: string; score?: number; text?: string };
type Hasil = { data?: Payload[]; nextPaginationToken?: string | null };
type Scraper = {
  reviews(opts: { appId: string; sort: number; country: string; lang: string; paginate: boolean; nextPaginationToken?: string }): Promise<Hasil>;
  sort: { NEWEST: number };
};
const scraper = ((scraperModule as unknown as { default?: Scraper }).default ?? scraperModule) as unknown as Scraper;
export type Page = { reviews: RawReview[]; nextToken: string | null };

// Satu panggilan = satu halaman Google Play (150 ulasan) beserta token halaman berikutnya.
// paginate harus true. Tanpa itu pustaka meminta dua halaman (300 ulasan), memotongnya jadi `num`,
// lalu mengembalikan token sesudah ulasan ke-300, sehingga ulasan ke-201 sampai 300 tidak pernah
// terambil. Dicek 10 Des 2026 pada Mobile JKN: cara lama melewatkan 100 dari tiap 300 ulasan.
export async function fetchPage(appId: string, token: string | null): Promise<Page> {
  const result = await scraper.reviews({
    appId,
    sort: scraper.sort.NEWEST,
    country: "id",
    lang: "id",
    paginate: true,
    ...(token ? { nextPaginationToken: token } : {}),
  });
  const data = result.data ?? [];
  const reviews = data.map((r) => ({ id: r.id ?? "", at: r.date ?? "", score: Number(r.score ?? 0), content: r.text ?? "" }));
  return { reviews, nextToken: result.nextPaginationToken ?? null };
}
