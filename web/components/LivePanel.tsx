"use client";

import { useRef, useState } from "react";
import LiveList, { PER_LAYAR, type ListState } from "@/components/LiveList";
import LiveSummary from "@/components/LiveSummary";
import LiveTrend from "@/components/LiveTrend";
import LiveWords from "@/components/LiveWords";
import { parseAppId } from "@/lib/appid";
import { CAP_REVIEWS, PAGE_REVIEWS } from "@/lib/cap";
import { downloadCsv } from "@/lib/download";
import { nf } from "@/lib/fmt";
import { addPage, csvRows, isWeekly, trend, type LiveReview } from "@/lib/live";
import { addDays, fmtDate, todayWib, wibDateTime } from "@/lib/wib";

type Pilihan = { id: string; nama: string; paket: string };
type AppInfo = { id: string; title: string; developer: string };
type Balasan = { app?: AppInfo; reviews?: LiveReview[]; nextToken?: string | null; error?: string };

/** Baca balasan server. Halaman galat HTML (misalnya batas waktu Vercel) menjadi pesan biasa, bukan pengecualian. */
async function bacaBalasan(res: Response): Promise<Balasan> {
  try {
    return (await res.json()) as Balasan;
  } catch {
    return { error: `Server membalas ${res.status} tanpa isi yang terbaca. Coba lagi sebentar lagi.` };
  }
}

export default function LivePanel({ apps }: { apps: Pilihan[] }) {
  const hariIni = todayWib();
  const [paket, setPaket] = useState(apps[0]?.paket ?? "");
  const [manual, setManual] = useState("");
  const [start, setStart] = useState(addDays(hariIni, -6));
  const [end, setEnd] = useState(hariIni);
  const [jalan, setJalan] = useState(false);
  const [ulasan, setUlasan] = useState<LiveReview[]>([]);
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [rentang, setRentang] = useState({ start, end });
  const [pesan, setPesan] = useState("");
  const [mentok, setMentok] = useState(false);
  const [halaman, setHalaman] = useState(0);
  const kendali = useRef<AbortController | null>(null);
  const [daftar, setDaftar] = useState<ListState>({ tone: null, urut: "terbaru", cari: "", tampil: PER_LAYAR });

  const dipakai = manual.trim() ? parseAppId(manual) : paket;
  const jumlah = ulasan.length;
  const berkas = `suara-rakyat_${info?.id ?? dipakai}_${rentang.start}_${rentang.end}`;

  async function ambil() {
    if (jalan) return;
    if (start && end && start > end) {
      setPesan("Tanggal mulai tidak boleh setelah tanggal akhir.");
      return;
    }
    setJalan(true);
    setUlasan([]);
    setInfo(null);
    setPesan("");
    setMentok(false);
    setHalaman(0);
    setDaftar({ tone: null, urut: "terbaru", cari: "", tampil: PER_LAYAR });
    setRentang({ start, end });
    const ctrl = new AbortController();
    kendali.current = ctrl;

    let token: string | null = null;
    let kumpulan: LiveReview[] = [];
    try {
      for (let langkah = 1; ; langkah++) {
        const res = await fetch("/api/reviews", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ appId: dipakai, start, end, token }),
          signal: ctrl.signal,
        });
        const isi = await bacaBalasan(res);
        if (!res.ok) {
          setPesan(isi.error ?? "Gagal mengambil ulasan.");
          break;
        }
        if (isi.app) setInfo(isi.app);
        const gabung = addPage(kumpulan, isi.reviews ?? []);
        kumpulan = gabung.items;
        token = isi.nextToken ?? null;
        setUlasan(kumpulan);
        setHalaman(langkah);
        if (gabung.capped) {
          setMentok(true);
          break;
        }
        if (!token) break;
      }
    } catch {
      setPesan(ctrl.signal.aborted ? "Pengambilan dibatalkan. Ulasan yang sudah terkumpul tetap ditampilkan." : "Sambungan terputus. Coba lagi.");
    } finally {
      // apa pun yang terjadi di atas, tombol harus bisa dipakai lagi
      setJalan(false);
    }
  }

  return (
    <section aria-labelledby="live" className="karton rounded-sm p-5 sm:p-8">
      <p className="kicker text-merah">Ulasan terbaru</p>
      <h2 id="live" className="display mt-2 text-3xl sm:text-4xl">
        Ambil ulasan langsung dari Google Play.
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-aspal-2">
        Pilih aplikasi dan rentang tanggal (WIB). Setiap pengambilan berhenti di {nf.format(CAP_REVIEWS)} ulasan, diambil {PAGE_REVIEWS} per permintaan
        supaya tetap ringan. Teks yang memuat surel atau angka panjang disamarkan sebelum ditampilkan.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        <label className="text-sm">
          <span className="block font-semibold">Aplikasi</span>
          <select
            data-testid="pilih-aplikasi"
            className="mt-1 w-full rounded-sm border border-garis bg-white px-2 py-2"
            value={paket}
            onChange={(e) => setPaket(e.target.value)}
          >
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
            data-testid="input-app-id"
            className="mt-1 w-full rounded-sm border border-garis bg-white px-2 py-2"
            placeholder="com.bpjstku atau tautan Play Store"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
          />
        </label>
        <label className="text-sm">
          <span className="block font-semibold">Dari tanggal</span>
          <input
            type="date"
            data-testid="input-start"
            className="mt-1 w-full rounded-sm border border-garis bg-white px-2 py-2"
            value={start}
            max={hariIni}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label className="text-sm">
          <span className="block font-semibold">Sampai tanggal</span>
          <input
            type="date"
            data-testid="input-end"
            className="mt-1 w-full rounded-sm border border-garis bg-white px-2 py-2"
            value={end}
            max={hariIni}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-abu">Rentang cepat</span>
        {[7, 30, 90].map((n) => {
          const aktif = end === hariIni && start === addDays(hariIni, -(n - 1));
          return (
            <button
              key={n}
              type="button"
              data-testid={`rentang-${n}`}
              aria-pressed={aktif}
              disabled={jalan}
              onClick={() => {
                setStart(addDays(hariIni, -(n - 1)));
                setEnd(hariIni);
              }}
              className={`rounded-full border px-3 py-1 transition ${aktif ? "border-aspal bg-aspal text-putih" : "border-aspal/30 hover:border-aspal"}`}
            >
              {n} hari terakhir
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-testid="tombol-ambil"
          onClick={ambil}
          disabled={jalan}
          className="rounded-sm bg-merah px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {jalan ? "Mengambil..." : "Ambil ulasan"}
        </button>
        {jalan && (
          <button
            type="button"
            data-testid="tombol-batal"
            onClick={() => kendali.current?.abort()}
            className="rounded-sm border border-merah px-4 py-2 text-sm font-semibold text-merah"
          >
            Batalkan
          </button>
        )}
        <button
          type="button"
          data-testid="tombol-unduh"
          onClick={() => downloadCsv(csvRows(ulasan), `${berkas}.csv`)}
          disabled={!ulasan.length || jalan}
          className="rounded-sm border border-garis px-4 py-2 text-sm font-semibold disabled:opacity-40"
        >
          Unduh CSV
        </button>
        <span className="text-sm text-aspal-2" data-testid="progres" aria-live="polite">
          {jalan ? `halaman ${halaman}, ${nf.format(jumlah)} ulasan` : jumlah > 0 ? `${nf.format(jumlah)} ulasan pada rentang ini` : ""}
        </span>
      </div>

      {mentok && (
        <p data-testid="peringatan-batas" className="mt-4 rounded-sm border border-merah px-3 py-2 text-sm text-merah">
          Berhenti di batas {nf.format(CAP_REVIEWS)} ulasan. Ulasan tertua yang terambil bertanggal {wibDateTime(Date.parse(ulasan[ulasan.length - 1].at)).slice(0, 10)}.
          Persempit rentang tanggal untuk melihat semuanya.
        </p>
      )}
      {pesan && (
        <p role="alert" data-testid="pesan-galat" className="mt-4 rounded-sm border border-garis px-3 py-2 text-sm">
          {pesan}
        </p>
      )}

      {info && !jalan && (jumlah > 0 || !pesan) && (
        <div className="mt-8" data-testid="hasil">
          <p className="kicker text-abu">Hasil</p>
          <h3 className="display mt-1 text-3xl sm:text-4xl" data-testid="judul-aplikasi">
            {info.title}
          </h3>
          <p className="mt-1 text-sm text-aspal-2">
            {info.developer} · <span className="font-mono">{info.id}</span> · {fmtDate(rentang.start)} sampai {fmtDate(rentang.end)} WIB
          </p>
          {jumlah === 0 && (
            <p data-testid="info-kosong" className="mt-4 text-sm text-aspal-2">
              Tidak ada ulasan pada rentang ini. Coba rentang yang lebih panjang.
            </p>
          )}
        </div>
      )}

      {jumlah > 0 && (
        <>
          <LiveSummary items={ulasan} />
          {!jalan && trend(ulasan).length > 0 && (
            <div className="mt-8" data-testid="grafik-tren" data-periode={isWeekly(ulasan) ? "minggu" : "hari"}>
              <p className="kicker kicker-garis text-abu">Naik turunnya nada {isWeekly(ulasan) ? "per minggu" : "per hari"}</p>
              <div className="poster mt-4 rounded-xl border-2 border-aspal bg-white p-4 sm:p-6">
                <LiveTrend rows={trend(ulasan, rentang.start, rentang.end)} weekly={isWeekly(ulasan)} filename={`${berkas}_tren`} />
              </div>
            </div>
          )}
          {!jalan && (
            <LiveWords
              items={ulasan}
              onPick={(tone, kata) => {
                setDaftar({ tone, urut: "terbaru", cari: kata, tampil: PER_LAYAR });
                document.getElementById("daftar-ulasan")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />
          )}
          {!jalan && <LiveList items={ulasan} state={daftar} onChange={setDaftar} />}
        </>
      )}
    </section>
  );
}
