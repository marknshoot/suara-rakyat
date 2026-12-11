import * as scraperModule from "google-play-scraper";
import type { RawReview } from "@/lib/reviews";

// nama dan foto pengulas sengaja tidak dibaca
type Payload = { id?: string; date?: string; score?: number; text?: string; thumbsUp?: number; replyText?: string | null };
type Hasil = { data?: Payload[]; nextPaginationToken?: string | null };
type Scraper = {
  reviews(opts: { appId: string; sort: number; country: string; lang: string; paginate: boolean; nextPaginationToken?: string }): Promise<Hasil>;
  app(opts: { appId: string; country: string; lang: string }): Promise<{ title?: string; developer?: string }>;
  sort: { NEWEST: number };
};
const scraper = ((scraperModule as unknown as { default?: Scraper }).default ?? scraperModule) as unknown as Scraper;
export type Page = { reviews: RawReview[]; nextToken: string | null };
export type AppInfo = { id: string; title: string; developer: string };

/** Aplikasi dengan application ID ini tidak ada di Google Play Indonesia. */
export class AppNotFound extends Error {}

function isNotFound(e: unknown): boolean {
  const err = e as { status?: number; message?: string } | null;
  return err?.status === 404 || /not found|404/i.test(err?.message ?? "");
}

/** Nama dan pengembang aplikasi. Dipanggil sekali di halaman pertama untuk memastikan aplikasinya ada. */
export async function fetchAppInfo(appId: string): Promise<AppInfo> {
  try {
    const d = await scraper.app({ appId, country: "id", lang: "id" });
    return { id: appId, title: d.title ?? appId, developer: d.developer ?? "" };
  } catch (e) {
    if (isNotFound(e)) throw new AppNotFound(appId);
    throw e;
  }
}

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
  const reviews = data.map((r) => ({
    id: r.id ?? "",
    at: r.date ?? "",
    score: Number(r.score ?? 0),
    content: r.text ?? "",
    thumbsUp: Number(r.thumbsUp ?? 0),
    replied: Boolean(r.replyText),
  }));
  return { reviews, nextToken: result.nextPaginationToken ?? null };
}
