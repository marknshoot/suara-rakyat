import { isValidAppId, parseAppId } from "@/lib/appid";
import { CAP_REVIEWS } from "@/lib/cap";
import { AppNotFound, fetchAppInfo, fetchPage, type AppInfo } from "@/lib/gplay";
import { maskPersonal } from "@/lib/mask";
import { predict } from "@/lib/model";
import { inRange, olderThan, unscored } from "@/lib/reviews";

export const runtime = "nodejs";
export const maxDuration = 30;

type Body = { appId?: unknown; start?: unknown; end?: unknown; token?: unknown };

export async function POST(request: Request) {
  let body: Body = {};
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "Format permintaan tidak terbaca." }, { status: 400 });
  }

  const appId = typeof body.appId === "string" ? parseAppId(body.appId) : "";
  const start = typeof body.start === "string" ? body.start : "";
  const end = typeof body.end === "string" ? body.end : "";
  const token = typeof body.token === "string" && body.token ? body.token : null;

  if (!appId) return Response.json({ error: "Paket aplikasi belum dipilih." }, { status: 400 });
  if (!isValidAppId(appId)) return Response.json({ error: "Isi application ID yang valid, misalnya com.bpjstku, atau tempel tautan Play Store-nya." }, { status: 400 });
  if (start && end && start > end) return Response.json({ error: "Tanggal mulai tidak boleh setelah tanggal akhir." }, { status: 400 });

  // halaman pertama: pastikan aplikasinya ada, supaya salah ketik tidak dilaporkan sebagai gangguan Google Play
  let app: AppInfo | undefined;
  let page;
  try {
    if (!token) app = await fetchAppInfo(appId);
    page = await fetchPage(appId, token);
  } catch (e) {
    if (e instanceof AppNotFound) {
      return Response.json({ error: `Application ID ${appId} tidak ditemukan di Google Play Indonesia. Cek lagi ejaannya.` }, { status: 404 });
    }
    return Response.json({ error: "Google Play tidak menjawab. Coba lagi sebentar lagi." }, { status: 502 });
  }

  const inWindow = page.reviews.filter((r) => inRange(r.at, start, end));
  const reachedOlder = page.reviews.some((r) => olderThan(r.at, start));

  const reviews = inWindow.map((r) => {
    const p = unscored(r.content) ? null : predict(r.content);
    return {
      id: r.id,
      at: r.at,
      score: r.score,
      content: maskPersonal(r.content),
      label: p && !p.empty ? p.label : null,
      confidence: p && !p.empty ? Math.max(p.probs.negative, p.probs.neutral, p.probs.positive) : null,
    };
  });

  return Response.json({ ...(app ? { app } : {}), reviews, nextToken: reachedOlder ? null : page.nextToken, cap: CAP_REVIEWS });
}
