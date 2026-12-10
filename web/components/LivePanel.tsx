"use client";

import { useState } from "react";
import { parseAppId } from "@/lib/appid";
import { CAP_REVIEWS, PAGE_REVIEWS } from "@/lib/cap";
import { downloadCsv } from "@/lib/download";
import { LABEL_ID, LABELS, nf, pct, type Label } from "@/lib/fmt";

type Ulasan = {
  id: string;
  at: string;
  score: number;
  content: string;
  label: Label | null;
  confidence: number | null;
};

type Pilihan = { id: string; nama: string; paket: string };

const hari = (mundur: number) => {
  const d = new Date();
  d.setDate(d.getDate() - mundur);
  return d.toISOString().slice(0, 10);
};

export default function LivePanel({ apps }: { apps: Pilihan[] }) {
  const [paket, setPaket] = useState(apps[0]?.paket ?? "");
  const [manual, setManual] = useState("");
  const [start, setStart] = useState(hari(7));
  const [end, setEnd] = useState(hari(0));
  const [jalan, setJalan] = useState(false);
  const [ulasan, setUlasan] = useState<Ulasan[]>([]);
  const [pesan, setPesan] = useState("");
  const [mentok, setMentok] = useState(false);
  const [halaman, setHalaman] = useState(0);

  const dipakai = manual.trim() ? parseAppId(manual) : paket;
  const jumlah = ulasan.length;
  const hitung: Record<Label, number> = { negative: 0, neutral: 0, positive: 0 };
  for (const u of ulasan) if (u.label) hitung[u.label] += 1;

  async function ambil() {
    if (jalan) return;
    setJalan(true);
    setUlasan([]);
    setPesan("");
    setMentok(false);
    setHalaman(0);

    let token: string | null = null;
    let kumpulan: Ulasan[] = [];
    let langkah = 0;

    while (true) {
      let jawab;
      try {
        jawab = await fetch("/api/reviews", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ appId: dipakai, start, end, token }),
        });
      } catch {
        setPesan("Sambungan terputus. Coba lagi.");
        break;
      }

      const isi = (await jawab.json()) as { reviews?: Ulasan[]; nextToken?: string | null; error?: string };
      if (!jawab.ok) {
        setPesan(isi.error ?? "Gagal mengambil ulasan.");
        break;
      }

      langkah += 1;
      kumpulan = [...kumpulan, ...(isi.reviews ?? [])];
      token = isi.nextToken ?? null;
      setUlasan(kumpulan);
      setHalaman(langkah);

      if (kumpulan.length >= CAP_REVIEWS) {
        setMentok(true);
        break;
      }
      if (!token) break;
    }

    setJalan(false);
  }

  function unduh() {
    const baris: (string | number)[][] = [["tanggal", "bintang", "nada", "keyakinan", "ulasan"]];
    for (const u of ulasan) baris.push([u.at.slice(0, 10), u.score, u.label ? LABEL_ID[u.label] : "-", u.confidence ? u.confidence.toFixed(3) : "-", u.content]);
    downloadCsv(baris, `suara-rakyat_${dipakai}_${start}_${end}.csv`);
  }

  return (
    <section aria-labelledby="live" className="karton rounded-sm p-5 sm:p-8">
      <p className="kicker text-merah">Ulasan terbaru</p>
      <h2 id="live" className="display mt-2 text-3xl sm:text-4xl">
        Ambil ulasan langsung dari Google Play.
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-aspal-2">
        Pilih aplikasi dan rentang tanggal. Setiap pengambilan berhenti di {nf.format(CAP_REVIEWS)} ulasan, diambil {PAGE_REVIEWS} per permintaan supaya
        tetap ringan. Teks yang memuat surel atau angka panjang disamarkan sebelum ditampilkan.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        <label className="text-sm">
          <span className="block font-semibold">Aplikasi</span>
          <select className="mt-1 w-full rounded-sm border border-garis bg-white px-2 py-2" value={paket} onChange={(e) => setPaket(e.target.value)}>
            {apps.map((a) => (
              <option key={a.id} value={a.paket}>
                {a.nama}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="block font-semibold">Atau paket atau tautan</span>
          <input
            className="mt-1 w-full rounded-sm border border-garis bg-white px-2 py-2"
            placeholder="com.bpjstku atau tautan Play Store"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
          />
        </label>
        <label className="text-sm">
          <span className="block font-semibold">Dari tanggal</span>
          <input type="date" className="mt-1 w-full rounded-sm border border-garis bg-white px-2 py-2" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="text-sm">
          <span className="block font-semibold">Sampai tanggal</span>
          <input type="date" className="mt-1 w-full rounded-sm border border-garis bg-white px-2 py-2" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={ambil}
          disabled={jalan}
          className="rounded-sm bg-merah px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {jalan ? "Mengambil..." : "Ambil ulasan"}
        </button>
        <button type="button" onClick={unduh} disabled={!ulasan.length} className="rounded-sm border border-garis px-4 py-2 text-sm font-semibold disabled:opacity-40">
          Unduh CSV
        </button>
        {jalan && <span className="text-sm text-aspal-2">halaman {halaman}, {nf.format(jumlah)} ulasan</span>}
        {!jalan && jumlah > 0 && <span className="text-sm text-aspal-2">{nf.format(jumlah)} ulasan pada rentang ini</span>}
      </div>

      {mentok && (
        <p className="mt-4 rounded-sm border border-merah px-3 py-2 text-sm text-merah">
          Berhenti di batas {nf.format(CAP_REVIEWS)} ulasan. Persempit rentang tanggal untuk melihat semuanya.
        </p>
      )}
      {pesan && <p className="mt-4 rounded-sm border border-garis px-3 py-2 text-sm">{pesan}</p>}

      {jumlah > 0 && (
        <>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            {LABELS.map((l) => (
              <span key={l}>
                <strong>{LABEL_ID[l]}</strong> {hitung[l]} ({pct(jumlah ? hitung[l] / jumlah : 0)})
              </span>
            ))}
          </div>
          <div className="mt-4 max-h-96 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-white">
                <tr>
                  <th className="py-2">Tanggal</th>
                  <th>Bintang</th>
                  <th>Nada</th>
                  <th>Ulasan</th>
                </tr>
              </thead>
              <tbody>
                {ulasan.slice(0, 200).map((u) => (
                  <tr key={u.id} className="border-t border-garis align-top">
                    <td className="py-2 pr-2 whitespace-nowrap">{u.at.slice(0, 10)}</td>
                    <td className="pr-2">{u.score}</td>
                    <td className="pr-2">{u.label ? LABEL_ID[u.label] : "tidak terbaca"}</td>
                    <td className="py-2">{u.content.slice(0, 180)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {jumlah > 200 && <p className="mt-2 text-xs text-abu">Menampilkan 200 ulasan pertama; seluruhnya ada di CSV.</p>}
        </>
      )}
    </section>
  );
}
