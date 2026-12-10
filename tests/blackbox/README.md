# Pengujian black box

`run.py` menjalankan 25 skenario di Chromium sungguhan terhadap aplikasi yang sedang berjalan. Skenario
dikelompokkan sama dengan Tabel 4.2 laporan: fungsionalitas inti (BB-01 sampai BB-11), usabilitas
(BB-12 sampai BB-20), serta performa dan batas 1.000 ulasan (BB-21 sampai BB-25). Setiap skenario
menyebut kode kebutuhan dari `docs/requirements.md`.

## Menjalankan

```bash
pip install -r tests/blackbox/requirements.txt
python -m playwright install chromium

cd web && npm run build && npm start      # terminal pertama, port 3000
python tests/blackbox/run.py http://localhost:3000 local      # terminal kedua, dari akar repo
python tests/blackbox/run.py https://<alamat-vercel> live     # setelah tautan v2 jadi
```

Satu run makan sekitar tiga menit, termasuk jeda 61 detik sebelum BB-25 (uji pembatas laju).

## Keluaran

| Berkas | Isi |
|---|---|
| `RESULTS-<nama>.md` | tabel siap salin ke laporan: kode, kelompok, kebutuhan, tujuan, input, deskripsi input, output yang diharapkan, output sebenarnya, status |
| `results-<nama>.json` | data yang sama untuk diolah lagi |
| `screenshots/` | tujuh tangkapan layar: Coba, Massal, Dashboard, ulasan terbaru, kata dan daftar, tren mingguan, ponsel |

## Yang perlu diingat

- Ulasan diambil langsung dari Google Play, jadi angka berubah setiap hari. Yang diuji adalah perilakunya,
  bukan angkanya.
- BB-18 memperlambat jaringan Chromium 1,5 detik per permintaan supaya tombol Batalkan sempat ditekan.
  Tanpa itu pengambilan tujuh halaman selesai sekitar dua detik.
- Hasil `local` diambil dari build produksi (`npm run build` lalu `npm start`) di laptop, bukan dari Vercel.
  Setelah tautan v2 aktif, jalankan ulang dengan nama `live` dan pakai hasil itu di laporan.
