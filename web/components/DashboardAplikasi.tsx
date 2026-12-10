"use client";

import { useState } from "react";
import { CLASS_HEX, LABEL_ID, LABELS, nf, pct, type Label } from "@/lib/fmt";

export type Istilah = { teks: string; ulasan: number; porsi: number };
export type Aplikasi = {
  id: string;
  nama: string;
  pengelola: string;
  ulasan: number;
  mulai: string;
  akhir: string;
  rata_bintang: number;
  paket: string;
  porsi: Record<Label, number>;
  keluhan: Istilah[];
  pujian: Istilah[];
  contoh: { teks: string; label: Label; bintang: number }[];
};
export type DataAplikasi = { ulasan: number; mulai: string; akhir: string; porsi: Record<Label, number>; apps: Aplikasi[] };

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const koma = (x: number, d = 2) => x.toFixed(d).replace(".", ",");

export default function DashboardAplikasi({ data }: { data: DataAplikasi }) {
  const urut = [...data.apps].sort((a, b) => b.porsi.negative - a.porsi.negative);
  const [pilih, setPilih] = useState(urut[0].id);

  return (
    <div className="space-y-14">
      <section aria-labelledby="ringkas">
        <h2 id="ringkas" className="display text-4xl sm:text-5xl">
          Mana yang paling banyak dikeluhkan?
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-aspal-2">
          Diurutkan dari porsi ulasan negatif terbesar. Klik salah satu aplikasi untuk melihat apa yang paling sering dikeluhkan dan dipuji.
        </p>
        <div className="poster mt-5 rounded-xl border-2 border-aspal bg-white p-4 sm:p-6">
          <ul className="space-y-4">
            {urut.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => setPilih(a.id)}
                  aria-pressed={a.id === pilih}
                  className={`group block w-full rounded-lg p-2 text-left transition hover:bg-kertas ${a.id === pilih ? "bg-kertas" : ""}`}
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className="font-semibold text-aspal">{a.nama}</span>
                    <span className="text-xs text-abu">
                      {nf.format(a.ulasan)} ulasan · rata-rata {koma(a.rata_bintang, 1)} bintang
                    </span>
                  </span>
                  <span className="mt-2 flex h-6 w-full overflow-hidden rounded-md" aria-label={LABELS.map((l) => `${LABEL_ID[l]} ${pct(a.porsi[l])}`).join(", ")}>
                    {LABELS.map((l) => (
                      <span
                        key={l}
                        className="flex items-center justify-center text-[11px] font-semibold"
                        style={{ width: `${a.porsi[l] * 100}%`, background: CLASS_HEX[l], color: l === "neutral" ? "#141210" : "#fff" }}
                      >
                        {a.porsi[l] >= 0.09 ? pct(a.porsi[l], 0) : ""}
                      </span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-garis pt-3 text-xs text-aspal-2">
            {LABELS.map((l) => (
              <span key={l} className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm" style={{ background: CLASS_HEX[l] }} aria-hidden />
                {LABEL_ID[l]} {l === "negative" ? "(bintang 1-2)" : l === "neutral" ? "(bintang 3)" : "(bintang 4-5)"}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
