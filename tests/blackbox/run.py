"""Pengujian black box Suara Rakyat v2 lewat browser sungguhan (Playwright).

Skenario dikelompokkan sama dengan Tabel 4.2 laporan: fungsionalitas inti, usabilitas, serta performa
dan batas 1.000 ulasan. Kode kebutuhan merujuk ke docs/requirements.md. Ulasan diambil langsung dari
Google Play, jadi jumlahnya berubah tiap hari. Hasil disimpan apa adanya, lulus atau gagal.

Pakai (dari akar repositori, setelah `npm run build` dan `npm start` di web/):
  pip install -r tests/blackbox/requirements.txt && python -m playwright install chromium
  python tests/blackbox/run.py http://localhost:3000 local
  python tests/blackbox/run.py https://<alamat-vercel> live

Berkas ini sengaja tidak diawali test_ supaya tidak ikut terkumpul oleh pytest.
"""

from __future__ import annotations

import csv
import io
import json
import platform
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

HERE = Path(__file__).resolve().parent
SHOTS = HERE / "screenshots"
URL = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000").rstrip("/")
NAME = sys.argv[2] if len(sys.argv) > 2 else "local"
DESKTOP = {"width": 1366, "height": 900}
WAIT = 180_000  # pengambilan sampai tujuh halaman bisa makan puluhan detik
TODAY = datetime.now(timezone(timedelta(hours=7))).date()

INTI, USAB, BATAS = "Fungsionalitas inti", "Usabilitas", "Performa dan batas 1.000 ulasan"
SCENARIOS: list[dict] = [
    dict(id="BB-01", group=INTI, req="FR-04", goal="Membaca nada satu ulasan keluhan", input="aplikasinya error terus, tidak bisa login dari kemarin", desc="halaman Coba, tombol Baca nadanya", expect="Stempel Negatif tampil bersama tiga peluang dan kata yang menentukan hasil"),
    dict(id="BB-02", group=INTI, req="FR-04", goal="Membaca nada satu ulasan pujian", input="mantap, sangat membantu daftar antrean di faskes", desc="halaman Coba", expect="Stempel Positif tampil"),
    dict(id="BB-03", group=INTI, req="FR-09", goal="Teks tanpa kata yang dikenali tidak ditebak", input="⭐⭐⭐", desc="halaman Coba", expect="Hasil Tidak terbaca, tanpa stempel nada"),
    dict(id="BB-04", group=INTI, req="FR-04, FR-05", goal="Analisis massal dari CSV contoh", input="tombol Pakai 200 ulasan contoh", desc="halaman Massal, kolom ulasan dan bintang dari berkas contoh", expect="Empat kartu angka tampil, jumlah tiga nada sama dengan ulasan dibaca, kecocokan dengan bintang ditampilkan"),
    dict(id="BB-05", group=INTI, req="FR-08", goal="Unduh hasil analisis massal", input="tiga ulasan ditempel, satu per baris", desc="halaman Massal, mode Tempel teks", expect="CSV terunduh dengan kolom tambahan nada dan keyakinan, tiga baris data"),
    dict(id="BB-06", group=INTI, req="FR-01, FR-02, FR-03, FR-04, FR-05", goal="Mengambil ulasan terbaru Mobile JKN", input="app.bpjs.mobile, 7 hari terakhir", desc="Dashboard, panel Ulasan terbaru, rentang bawaan", expect="Judul Mobile JKN, empat kartu angka, persen tiga nada berjumlah 100%, kecocokan dengan bintang ditampilkan"),
    dict(id="BB-07", group=INTI, req="FR-06, FR-07", goal="Tren dan kata penentu untuk ulasan terbaru", input="hasil BB-06", desc="Dashboard, panel Ulasan terbaru", expect="Grafik tren per hari dan dua daftar kata penentu tampil"),
    dict(id="BB-08", group=INTI, req="FR-08", goal="Menyaring daftar per nada", input="filter Negatif lalu Positif", desc="hasil BB-06", expect="Jumlah baris daftar sama dengan jumlah ulasan nada itu di kartu ringkasan"),
    dict(id="BB-09", group=INTI, req="FR-08", goal="Mengurutkan daftar", input="urutan Paling banyak disukai", desc="hasil BB-06", expect="Daftar terurut menurun menurut jumlah disukai dan jumlah baris tidak berubah"),
    dict(id="BB-10", group=INTI, req="FR-08", goal="Mencari kata di daftar", input="login", desc="hasil BB-06, kolom Cari kata", expect="Semua ulasan yang tampil memuat kata login"),
    dict(id="BB-11", group=INTI, req="FR-08, FR-09", goal="Unduh CSV ulasan terbaru", input="tombol Unduh CSV", desc="hasil BB-06", expect="Kolom tanggal, bintang, nada, keyakinan, disukai, dibalas, ulasan, jumlah baris sama dengan ulasan diambil, tanpa nama pengulas"),
    dict(id="BB-12", group=USAB, req="FR-02", goal="Menolak tanggal mulai setelah tanggal akhir", input="mulai hari ini, akhir 3 hari lalu", desc="Dashboard, panel Ulasan terbaru", expect="Pesan galat tentang tanggal muncul dan tidak ada ulasan yang diambil"),
    dict(id="BB-13", group=USAB, req="FR-01", goal="Menolak application ID yang tidak valid", input="bukan id", desc="kolom paket atau tautan", expect="Pesan meminta application ID yang valid"),
    dict(id="BB-14", group=USAB, req="FR-01", goal="Memberi tahu aplikasi yang tidak ada", input="com.suararakyat.tidakada", desc="kolom paket atau tautan", expect="Pesan application ID tidak ditemukan di Google Play Indonesia"),
    dict(id="BB-15", group=USAB, req="FR-01", goal="Menerima tautan Play Store utuh", input="https://play.google.com/store/apps/details?id=com.kai.kaiticketing&hl=id", desc="kolom paket atau tautan", expect="Hasil untuk Access by KAI tampil"),
    dict(id="BB-16", group=USAB, req="FR-07, FR-08", goal="Klik kata penentu untuk membaca keluhannya", input="kata pertama daftar keluhan", desc="hasil BB-06", expect="Filter Negatif aktif, kolom cari berisi kata itu, semua baris negatif dan memuat kata itu"),
    dict(id="BB-17", group=USAB, req="FR-02", goal="Rentang cepat", input="tombol 30 hari terakhir", desc="Dashboard, panel Ulasan terbaru", expect="Tanggal mulai 29 hari sebelum hari ini dan tanggal akhir hari ini (WIB)"),
    dict(id="BB-18", group=USAB, req="FR-03", goal="Membatalkan pengambilan yang lama", input="com.bpjstku, 90 hari terakhir, batal sesudah halaman pertama", desc="tombol Batalkan, koneksi diperlambat 1,5 detik per permintaan lewat emulasi jaringan Chromium supaya ada waktu untuk membatalkan", expect="Pesan dibatalkan muncul, ulasan yang sudah terkumpul tetap tampil, tombol Ambil bisa dipakai lagi"),
    dict(id="BB-19", group=USAB, req="NFR-01", goal="Dipakai di layar ponsel", input="lebar 390 px, Mobile JKN 7 hari", desc="Dashboard di viewport ponsel", expect="Hasil tampil dan tidak ada bagian yang perlu digeser ke samping"),
    dict(id="BB-20", group=USAB, req="NFR-01", goal="Dipakai tanpa mouse", input="Tab sampai kolom ulasan, ketik, Ctrl + Enter", desc="halaman Coba, hanya papan ketik", expect="Hasil baca tampil"),
    dict(id="BB-21", group=BATAS, req="NFR-02", goal="Waktu tiap permintaan ulasan", input="hasil BB-06", desc="waktu tiap panggilan /api/reviews dicatat browser", expect="Setiap permintaan selesai di bawah batas fungsi 30 detik dan satu pemantauan 7 hari selesai di bawah 30 detik"),
    dict(id="BB-22", group=BATAS, req="FR-03", goal="Berhenti tepat di 1.000 ulasan", input="com.bpjstku, 90 hari terakhir", desc="aplikasi dengan ratusan ulasan per hari", expect="Pengambilan berhenti di 1.000 ulasan dan peringatan batas tampil"),
    dict(id="BB-23", group=BATAS, req="FR-06", goal="Rentang panjang memakai tren mingguan", input="com.Info_BMKG, 1 Januari 2026 sampai hari ini", desc="aplikasi yang ulasannya jarang", expect="Grafik tren per minggu"),
    dict(id="BB-24", group=BATAS, req="FR-03", goal="Analisis massal lebih dari 1.000 baris", input="1.001 ulasan ditempel", desc="halaman Massal", expect="Pesan bahwa hanya 1.000 pertama yang dibaca, hasil untuk 1.000 ulasan tampil"),
    dict(id="BB-25", group=BATAS, req="NFR-04 (tambahan)", goal="Rute ulasan dibatasi per alamat IP", input="41 permintaan dalam satu menit", desc="POST /api/reviews langsung, setelah jeda 61 detik supaya jendela satu menit dimulai dari nol", expect="Permintaan 1 sampai 40 dijawab biasa, permintaan ke-41 dijawab 429"),
]


TONE = {"negative": "negatif", "neutral": "netral", "positive": "positif"}


def yn(flag: bool) -> str:
    return "ya" if flag else "tidak"


def ms(seconds: float) -> str:
    return f"{seconds:.1f}".replace(".", ",")


def number(text: str) -> float:
    return float(text.replace(".", "").replace(",", ".").replace("%", ""))


def scroll_to(page: Page, testid: str) -> None:
    page.evaluate(
        "id => { const e = document.querySelector(`[data-testid=\"${id}\"]`); if (e) window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 70, behavior: 'instant' }); }",
        testid,
    )
    page.wait_for_timeout(400)


def open_live(page: Page) -> None:
    page.goto(URL + "/dashboard", wait_until="domcontentloaded")
    page.get_by_test_id("tombol-ambil").wait_for(timeout=WAIT)


def fetch_live(page: Page) -> float:
    t0 = time.perf_counter()
    page.get_by_test_id("tombol-ambil").click()
    page.wait_for_timeout(300)
    page.wait_for_function(
        "() => !document.querySelector('[data-testid=tombol-ambil]').disabled",
        timeout=WAIT,
    )
    page.wait_for_timeout(400)
    return time.perf_counter() - t0


def alert(page: Page) -> str:
    loc = page.get_by_test_id("pesan-galat")
    return loc.inner_text() if loc.count() else ""


def cards(page: Page) -> dict[str, str]:
    out = {}
    for key in ("total", "negative", "neutral", "positive"):
        loc = page.get_by_test_id(f"stat-{key}")
        if loc.count():
            parts = [p.strip() for p in loc.inner_text().split("\n") if p.strip()]
            out[key] = parts[1]
            out[key + "_n"] = parts[2]
    return out


def list_count(page: Page) -> int:
    return int(page.get_by_test_id("jumlah-daftar").inner_text().split()[0].replace(".", ""))


def filter_count(page: Page, key: str) -> int:
    text = page.get_by_test_id(f"filter-{key}").inner_text()
    return int(text.split("(")[1].rstrip(")").replace(".", ""))


def set_manual(page: Page, value: str) -> None:
    page.get_by_test_id("input-app-id").fill(value)


def wait_for_rate_limit() -> None:
    """BB-25 membuat alamat IP ini tertahan satu menit. Kalau run sebelumnya baru selesai, tunggu dulu."""
    req = urllib.request.Request(URL + "/api/reviews", data=b'{"appId": "bukan id"}', headers={"content-type": "application/json"}, method="POST")
    try:
        urllib.request.urlopen(req, timeout=30)
    except urllib.error.HTTPError as e:
        if e.code == 429:
            print("Rute ulasan masih menahan alamat ini dari run sebelumnya, tunggu 61 detik.")
            time.sleep(61)


def run() -> list[dict]:
    results = {s["id"]: dict(s, actual="", status="") for s in SCENARIOS}
    wait_for_rate_limit()

    def note(code: str, ok: bool, text: str) -> None:
        results[code].update(status="LULUS" if ok else "GAGAL", actual=text)
        print(f"{code} {'LULUS' if ok else 'GAGAL'}: {text}")

    SHOTS.mkdir(exist_ok=True)
    timings: list[float] = []

    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(viewport=DESKTOP, accept_downloads=True)
        page = ctx.new_page()

        def on_finished(req) -> None:
            if req.url.endswith("/api/reviews"):
                t = req.timing
                timings.append((t["responseEnd"] - t["requestStart"]) / 1000 if t["responseEnd"] > 0 else -1)

        page.on("requestfinished", on_finished)

        # halaman Coba
        page.goto(URL + "/#coba", wait_until="domcontentloaded")
        area = page.locator("#review")
        for code, text, label in (("BB-01", SCENARIOS[0]["input"], "negative"), ("BB-02", SCENARIOS[1]["input"], "positive")):
            area.fill(text)
            page.get_by_role("button", name="Baca nadanya").click()
            stamp = page.locator(f'[data-hasil="{label}"]')
            try:
                stamp.wait_for(timeout=20_000)
                probs = page.locator('section[aria-label="Hasil baca"] .font-mono.text-xs').all_inner_texts()
                words = page.locator("[data-kata] span").count()
                note(code, len(probs) == 3 and words > 0, f"stempel {stamp.inner_text()}, peluang {' / '.join(probs)}, {words} kata ditandai")
            except Exception:
                shown = page.locator("[data-hasil]").first.get_attribute("data-hasil") if page.locator("[data-hasil]").count() else "tidak ada"
                note(code, False, f"stempel yang tampil: {TONE.get(shown, shown)}")
            if code == "BB-01":
                area.scroll_into_view_if_needed()
                page.wait_for_timeout(600)
                page.screenshot(path=str(SHOTS / "01-coba.png"))

        area.fill(SCENARIOS[2]["input"])
        page.get_by_role("button", name="Baca nadanya").click()
        empty = page.locator('[data-hasil="kosong"]')
        try:
            empty.wait_for(timeout=20_000)
            note("BB-03", page.locator('[data-hasil="negative"], [data-hasil="neutral"], [data-hasil="positive"]').count() == 0, "Tidak terbaca tampil, tidak ada stempel nada")
        except Exception:
            note("BB-03", False, "hasil Tidak terbaca tidak muncul")

        page.goto(URL + "/#coba", wait_until="domcontentloaded")
        page.wait_for_timeout(800)
        reached = False
        for _ in range(60):
            page.keyboard.press("Tab")
            if page.evaluate("document.activeElement && document.activeElement.id") == "review":
                reached = True
                break
        if reached:
            page.keyboard.type("otp tidak masuk dari kemarin")
            page.keyboard.press("Control+Enter")
        try:
            page.locator('section[aria-label="Hasil baca"]').wait_for(timeout=20_000)
            label = page.locator("[data-hasil]").first.get_attribute("data-hasil")
            note("BB-20", reached, f"kolom ulasan tercapai dengan Tab: {yn(reached)}, hasil tampil dengan nada {TONE.get(label, label)}")
        except Exception:
            note("BB-20", False, f"kolom ulasan tercapai dengan Tab: {yn(reached)}, hasil tidak tampil")

        # halaman Massal
        page.goto(URL + "/massal", wait_until="domcontentloaded")
        page.get_by_role("button", name="Pakai 200 ulasan contoh").click()
        page.get_by_role("button", name="Baca semua").wait_for()
        page.wait_for_function("() => [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Baca semua' && !b.disabled)")
        page.get_by_role("button", name="Baca semua").click()
        page.get_by_role("button", name="Unduh hasil CSV").wait_for(timeout=60_000)
        stats = page.locator(".poster").filter(has=page.locator(".angka"))
        texts = [[p.strip() for p in t.split("\n") if p.strip()] for t in stats.all_inner_texts()[:4]]
        read = int(number(texts[0][1])) if texts else 0
        per_tone = [int(t[2].split()[0].replace(".", "")) for t in texts[1:4]] if len(texts) == 4 else []
        agree = page.get_by_text(re.compile(r"Cocok dengan label dari bintang")).count() > 0
        note("BB-04", len(texts) == 4 and sum(per_tone) == read and agree, f"ulasan dibaca {read}, negatif {per_tone[0] if per_tone else '?'}, netral {per_tone[1] if per_tone else '?'}, positif {per_tone[2] if per_tone else '?'}, kecocokan bintang tampil: {yn(agree)}")
        page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
        stats.first.scroll_into_view_if_needed()
        page.wait_for_timeout(500)
        page.screenshot(path=str(SHOTS / "02-massal.png"))

        page.goto(URL + "/massal", wait_until="domcontentloaded")
        page.get_by_role("tab", name="Tempel teks").click()
        page.locator("#massal").fill("otp tidak masuk dari kemarin\ntampilan baru lebih rapi, mantap\nlumayan tapi sering logout sendiri")
        page.get_by_role("button", name="Baca semua").click()
        page.get_by_role("button", name="Unduh hasil CSV").wait_for(timeout=60_000)
        with page.expect_download() as dl:
            page.get_by_role("button", name="Unduh hasil CSV").click()
        rows = list(csv.reader(io.StringIO(Path(dl.value.path()).read_text(encoding="utf-8-sig"))))
        note("BB-05", rows[0][-2:] == ["nada", "keyakinan"] and len(rows) - 1 == 3, f"{dl.value.suggested_filename}, kolom {rows[0]}, {len(rows) - 1} baris data")

        page.goto(URL + "/massal", wait_until="domcontentloaded")
        page.get_by_role("tab", name="Tempel teks").click()
        page.locator("#massal").fill("\n".join(f"ulasan nomor {i} aplikasinya lambat sekali" for i in range(1, 1002)))
        page.get_by_role("button", name="Baca semua").click()
        page.get_by_role("button", name="Unduh hasil CSV").wait_for(timeout=60_000)
        warn = page.get_by_text(re.compile(r"Maksimal 1\.000 per kiriman")).first
        warn_text = warn.inner_text() if warn.count() else ""
        first = [p.strip() for p in stats.first.inner_text().split("\n") if p.strip()]
        note("BB-24", bool(warn_text) and first[1] == "1.000", f"pesan: {warn_text or '(tidak ada)'} Kartu ulasan dibaca: {first[1]}")

        # panel ulasan terbaru
        open_live(page)
        page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
        page.wait_for_timeout(500)
        page.screenshot(path=str(SHOTS / "03-dashboard.png"))

        page.get_by_test_id("input-start").fill(TODAY.isoformat())
        page.get_by_test_id("input-end").fill((TODAY - timedelta(days=3)).isoformat())
        page.get_by_test_id("tombol-ambil").click()
        page.wait_for_timeout(500)
        msg = alert(page)
        note("BB-12", "Tanggal mulai" in msg and page.get_by_test_id("hasil").count() == 0, f"pesan: {msg or '(tidak ada)'}")

        page.get_by_test_id("rentang-30").click()
        dates = [page.get_by_test_id("input-start").input_value(), page.get_by_test_id("input-end").input_value()]
        want = [(TODAY - timedelta(days=29)).isoformat(), TODAY.isoformat()]
        note("BB-17", dates == want, f"rentang {dates[0]} sampai {dates[1]}, harapan {want[0]} sampai {want[1]}")
        page.get_by_test_id("rentang-7").click()

        for code, value, key in (("BB-13", "bukan id", "application ID yang valid"), ("BB-14", "com.suararakyat.tidakada", "tidak ditemukan")):
            set_manual(page, value)
            fetch_live(page)
            msg = alert(page)
            note(code, key in msg, f"pesan: {msg or '(tidak ada)'}")

        set_manual(page, SCENARIOS[14]["input"])
        fetch_live(page)
        title = page.get_by_test_id("judul-aplikasi").inner_text() if page.get_by_test_id("judul-aplikasi").count() else ""
        note("BB-15", "KAI" in title and not alert(page), f"judul hasil: {title or '(tidak tampil)'}, {page.get_by_test_id('progres').inner_text()}")

        set_manual(page, "")
        page.get_by_test_id("pilih-aplikasi").select_option("app.bpjs.mobile")
        timings.clear()
        seconds = fetch_live(page)
        m = cards(page)
        share = sum(number(m.get(k, "0")) for k in ("negative", "neutral", "positive"))
        agree = page.get_by_test_id("kecocokan-bintang").inner_text() if page.get_by_test_id("kecocokan-bintang").count() else ""
        title = page.get_by_test_id("judul-aplikasi").inner_text() if page.get_by_test_id("judul-aplikasi").count() else ""
        note(
            "BB-06",
            title.lower() == "mobile jkn" and all(k in m for k in ("total", "negative", "neutral", "positive")) and abs(share - 100) < 0.5 and bool(agree),
            f"{title}: {m.get('total', '?')} ulasan dibaca, negatif {m.get('negative', '?')}, netral {m.get('neutral', '?')}, positif {m.get('positive', '?')} "
            f"(jumlah {ms(share)}%). {agree.split('. ')[0]}.",
        )
        slow = max(timings) if timings else -1
        note("BB-21", bool(timings) and 0 <= slow < 30 and seconds < 30, f"{len(timings)} permintaan, terlama {ms(slow)} detik, total {ms(seconds)} detik untuk {m.get('total', '?')} ulasan")
        scroll_to(page, "hasil")
        page.screenshot(path=str(SHOTS / "04-ulasan-terbaru.png"))

        trend = page.get_by_test_id("tren-ulasan")
        period = trend.get_attribute("data-periode") if trend.count() else None
        words = [page.get_by_test_id(f"kata-{t}").locator("li").count() for t in ("negative", "positive")]
        note("BB-07", period == "hari" and all(w > 0 for w in words), f"grafik tren per {period or '(tidak tampil)'}, kata penentu keluhan {words[0]} baris, pujian {words[1]} baris")
        scroll_to(page, "kata-negative")
        page.screenshot(path=str(SHOTS / "05-kata-dan-daftar.png"))

        checks = []
        for key in ("negative", "positive"):
            page.get_by_test_id(f"filter-{key}").click()
            page.wait_for_timeout(300)
            checks.append((key, list_count(page), int(m[key + "_n"].split()[0].replace(".", ""))))
        note("BB-08", all(a == b for _, a, b in checks), ", ".join(f"{TONE[k]}: daftar {a}, kartu {b}" for k, a, b in checks))

        page.get_by_test_id("filter-semua").click()
        before = list_count(page)
        page.get_by_test_id("urutan").select_option("disukai")
        page.wait_for_timeout(300)
        likes = []
        for text in page.get_by_test_id("ulasan").all_inner_texts():
            hit = re.search(r"([\d.]+) orang setuju", text)
            likes.append(int(hit.group(1).replace(".", "")) if hit else 0)
        ordered = likes == sorted(likes, reverse=True)
        note("BB-09", list_count(page) == before and ordered, f"baris sebelum {before}, sesudah {list_count(page)}, {len(likes)} baris yang tampil terurut menurun: {yn(ordered)}")

        total = filter_count(page, "semua")
        with page.expect_download() as dl:
            page.get_by_test_id("tombol-unduh").click()
        body = Path(dl.value.path()).read_text(encoding="utf-8-sig")
        rows = list(csv.reader(io.StringIO(body)))
        ok = rows[0] == ["tanggal", "bintang", "nada", "keyakinan", "disukai", "dibalas", "ulasan"] and len(rows) - 1 == total and "userName" not in body and not re.search(r"\d{10,}", body)
        note("BB-11", ok, f"{dl.value.suggested_filename}, kolom {rows[0]}, {len(rows) - 1} baris data, ulasan diambil {total}")

        page.get_by_test_id("cari").fill("login")
        page.wait_for_timeout(300)
        shown = page.get_by_test_id("ulasan").all_inner_texts()
        all_match = all("login" in t.lower() for t in shown)
        note("BB-10", all_match and list_count(page) <= total, f"{list_count(page)} dari {total} ulasan memuat kata login, semua yang tampil cocok: {yn(all_match)}")
        page.get_by_test_id("cari").fill("")

        first_word = page.get_by_test_id("kata-negative").locator("li button").first
        word = first_word.inner_text().strip()
        first_word.click()
        page.wait_for_timeout(500)
        rows_shown = page.get_by_test_id("ulasan").all_inner_texts()
        ok = (
            page.get_by_test_id("filter-negative").get_attribute("aria-checked") == "true"
            and page.get_by_test_id("cari").input_value() == word
            and all("Negatif" in t and word in t.lower() for t in rows_shown)
        )
        note("BB-16", ok, f"kata {word}: filter Negatif aktif, {list_count(page)} ulasan negatif memuat kata itu")

        page.get_by_test_id("pilih-aplikasi").select_option("com.bpjstku")
        page.get_by_test_id("rentang-90").click()
        seconds = fetch_live(page)
        warning = page.get_by_test_id("peringatan-batas").inner_text() if page.get_by_test_id("peringatan-batas").count() else ""
        fetched = filter_count(page, "semua")
        m = cards(page)
        note(
            "BB-22",
            fetched == 1000 and "1.000" in warning,
            f"{fetched:,} ulasan diambil dalam".replace(",", ".") + f" {ms(seconds)} detik ({m.get('total', '?')} terbaca, {m.get('total_n', '')}). Peringatan: {warning or '(tidak ada)'}",
        )

        cdp = ctx.new_cdp_session(page)
        cdp.send("Network.enable")
        cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 1500, "downloadThroughput": -1, "uploadThroughput": -1})
        page.get_by_test_id("tombol-ambil").click()
        had_cancel = True
        try:
            page.wait_for_function("() => /halaman 1,/.test(document.querySelector('[data-testid=progres]').textContent)", timeout=60_000)
            page.get_by_test_id("tombol-batal").click()
        except Exception:
            had_cancel = False
        page.wait_for_function("() => !document.querySelector('[data-testid=tombol-ambil]').disabled", timeout=60_000)
        cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 0, "downloadThroughput": -1, "uploadThroughput": -1})
        msg = alert(page)
        kept = page.get_by_test_id("progres").inner_text()
        note("BB-18", had_cancel and "dibatalkan" in msg and page.get_by_test_id("tombol-ambil").is_enabled(), f"tombol Batalkan muncul: {yn(had_cancel)}, pesan: {msg or '(tidak ada)'}, tersimpan: {kept}")

        page.get_by_test_id("pilih-aplikasi").select_option("com.Info_BMKG")
        page.get_by_test_id("input-start").fill(date(2026, 1, 1).isoformat())
        page.get_by_test_id("input-end").fill(TODAY.isoformat())
        seconds = fetch_live(page)
        m = cards(page)
        trend = page.get_by_test_id("tren-ulasan")
        period = trend.get_attribute("data-periode") if trend.count() else None
        note("BB-23", period == "minggu", f"{m.get('total', '?')} ulasan dalam {ms(seconds)} detik, grafik tren per {period or '(tidak tampil)'}")
        scroll_to(page, "tren-ulasan")
        page.screenshot(path=str(SHOTS / "06-tren-mingguan.png"))

        phone = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True)
        ph = phone.new_page()
        open_live(ph)
        ph.get_by_test_id("pilih-aplikasi").select_option("app.bpjs.mobile")
        fetch_live(ph)
        width = ph.evaluate("[document.documentElement.scrollWidth, window.innerWidth]")
        shown = ph.get_by_test_id("hasil").count() > 0
        note("BB-19", shown and width[0] <= width[1], f"hasil tampil: {yn(shown)}, lebar isi {width[0]} px, lebar layar {width[1]} px")
        scroll_to(ph, "hasil")
        ph.screenshot(path=str(SHOTS / "07-ponsel.png"))
        phone.close()

        # dijalankan paling akhir karena membuat alamat IP ini tertahan satu menit
        page.wait_for_timeout(61_000)
        codes = page.evaluate(
            """async () => {
                const out = [];
                for (let i = 0; i < 41; i++) {
                    const r = await fetch('/api/reviews', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ appId: 'bukan id' }) });
                    out.push(r.status);
                }
                return out;
            }"""
        )
        first_429 = codes.index(429) + 1 if 429 in codes else None
        note("BB-25", 429 not in codes[:40] and codes[-1] == 429, f"permintaan 1 sampai 40 dijawab {sorted(set(codes[:40]))}, permintaan ke-41 dijawab {codes[-1]}, 429 pertama pada permintaan ke-{first_429}")
        browser.close()
    return list(results.values())


def save(results: list[dict]) -> None:
    passed = sum(r["status"] == "LULUS" for r in results)
    meta = {"url": URL, "time_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"), "python": platform.python_version(), "passed": passed, "total": len(results)}
    (HERE / f"results-{NAME}.json").write_text(json.dumps({"meta": meta, "scenarios": results}, ensure_ascii=False, indent=2), encoding="utf-8")
    md = [
        f"# Hasil pengujian black box ({NAME})",
        "",
        f"URL: {URL}. Waktu: {meta['time_utc']} UTC. Lulus {passed} dari {len(results)}.",
        "",
        "| Kode | Kelompok | Kebutuhan | Tujuan | Input | Deskripsi input | Output yang diharapkan | Output sebenarnya | Status |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    for r in results:
        cells = [r["id"], r["group"], r["req"], r["goal"], r["input"], r["desc"], r["expect"], r["actual"], r["status"]]
        md.append("| " + " | ".join(str(c).replace("|", "/").replace("\n", " ") for c in cells) + " |")
    (HERE / f"RESULTS-{NAME}.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print(f"\n{passed} dari {len(results)} lulus, disimpan ke {HERE}")


if __name__ == "__main__":
    save(run())
