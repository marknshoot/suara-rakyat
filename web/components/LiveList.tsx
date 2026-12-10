"use client";

// Daftar ulasan hasil pengambilan langsung: saring per nada, cari kata, urutkan, tampilkan bertahap.

import { CLASS_HEX, LABEL_ID, LABELS, nf, pct } from "@/lib/fmt";
import { countTones, listReviews, type LiveReview, type SortKey, type ToneFilter } from "@/lib/live";
import { wibDateTime } from "@/lib/wib";

export const PER_LAYAR = 50;
export type ListState = { tone: ToneFilter; urut: SortKey; cari: string; tampil: number };

export default function LiveList({ items, state, onChange }: { items: LiveReview[]; state: ListState; onChange: (s: ListState) => void }) {
  const c = countTones(items);
  const takTerbaca = items.length - c.negative - c.neutral - c.positive;
  const daftar = listReviews(items, state.tone, state.urut, state.cari);
  const pilihan: { f: ToneFilter; teks: string }[] = [
    { f: null, teks: `Semua (${nf.format(items.length)})` },
    ...LABELS.map((l) => ({ f: l as ToneFilter, teks: `${LABEL_ID[l]} (${nf.format(c[l])})` })),
    ...(takTerbaca ? [{ f: "unreadable" as ToneFilter, teks: `Tidak terbaca (${nf.format(takTerbaca)})` }] : []),
  ];

  return (
    <div id="daftar-ulasan" className="mt-8 scroll-mt-20 rounded-xl border-2 border-aspal bg-white">
      <div className="flex flex-wrap gap-2 border-b-2 border-aspal p-4" role="radiogroup" aria-label="Saring nada">
        {pilihan.map(({ f, teks }) => (
          <button
            key={f ?? "semua"}
            type="button"
            role="radio"
            aria-checked={state.tone === f}
            data-testid={`filter-${f ?? "semua"}`}
            onClick={() => onChange({ ...state, tone: f, tampil: PER_LAYAR })}
            className={`rounded-full border px-3 py-1 text-xs transition ${state.tone === f ? "border-aspal bg-aspal text-putih" : "border-aspal/30 hover:border-aspal"}`}
          >
            {teks}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 border-b border-garis px-4 py-3 text-sm">
        <label className="flex items-center gap-2">
          <span className="text-abu">Urutkan</span>
          <select
            data-testid="urutan"
            value={state.urut}
            onChange={(e) => onChange({ ...state, urut: e.target.value as SortKey })}
            className="rounded-sm border border-aspal/40 bg-white px-2 py-1"
          >
            <option value="terbaru">Terbaru</option>
            <option value="disukai">Paling banyak disukai</option>
            <option value="keyakinan">Keyakinan tertinggi</option>
          </select>
        </label>
        <label className="flex min-w-[12rem] flex-1 items-center gap-2">
          <span className="text-abu">Cari kata</span>
          <input
            data-testid="cari"
            value={state.cari}
            onChange={(e) => onChange({ ...state, cari: e.target.value, tampil: PER_LAYAR })}
            placeholder="misalnya: login, otp, saldo"
            className="w-full rounded-sm border border-aspal/40 bg-white px-2 py-1"
          />
        </label>
        <span className="font-mono text-xs text-abu" data-testid="jumlah-daftar">
          {nf.format(daftar.length)} ulasan
        </span>
      </div>
      <ul data-testid="daftar">
        {daftar.slice(0, state.tampil).map((r) => (
          <li key={r.id} data-testid="ulasan" className="border-b border-garis px-4 py-3 last:border-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-abu">
              <span className="font-mono">{wibDateTime(Date.parse(r.at))}</span>
              <span aria-label={`${r.score} bintang`} className="tracking-tight text-kardus">
                {"★".repeat(r.score)}
                <span className="text-garis">{"★".repeat(5 - r.score)}</span>
              </span>
              {r.label ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-aspal">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: CLASS_HEX[r.label] }} aria-hidden />
                  {LABEL_ID[r.label]}
                  <span className="font-mono font-normal text-abu">{pct(r.confidence ?? 0, 0)}</span>
                </span>
              ) : (
                <span>tidak terbaca</span>
              )}
              {r.thumbsUp > 0 && <span>{nf.format(r.thumbsUp)} orang setuju</span>}
              <span>{r.replied ? "sudah dibalas" : "belum dibalas"}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed">{r.content || <span className="text-abu">(tanpa teks)</span>}</p>
          </li>
        ))}
      </ul>
      {daftar.length === 0 && <p className="p-4 text-sm text-abu">Tidak ada ulasan yang cocok.</p>}
      {daftar.length > state.tampil && (
        <div className="border-t border-garis p-4">
          <button
            type="button"
            data-testid="tombol-lagi"
            onClick={() => onChange({ ...state, tampil: state.tampil + PER_LAYAR })}
            className="rounded-full border-2 border-aspal/40 bg-white px-4 py-2 text-sm hover:border-aspal"
          >
            Tampilkan {nf.format(Math.min(PER_LAYAR, daftar.length - state.tampil))} lagi
          </button>
        </div>
      )}
    </div>
  );
}
