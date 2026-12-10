# Suara Rakyat

Papan keluhan untuk aplikasi layanan publik. Pengelola memilih aplikasi, lalu mendapat ringkasan
nada, tren keluhan harian dan mingguan, kata yang paling sering dikeluhkan, dan daftar ulasan yang
bisa disaring serta diunduh sebagai CSV.

Aplikasi: https://suara-rakyat-xi.vercel.app

## Isi

| Halaman | Kegunaan |
|---|---|
| `/` | Membaca satu ulasan yang ditempel, lengkap dengan kata penentunya |
| `/massal` | Membaca sampai 1.000 ulasan sekaligus, lalu menyaring dan mengunduh hasilnya |
| `/dashboard` | Ringkasan enam aplikasi layanan publik dari ulasan contoh yang sudah tersimpan |

Versi ini belum mengambil data sendiri: ulasannya berasal dari berkas contoh yang dibawa
repositori, dan dari teks yang ditempel pengguna.

## Menjalankan

```bash
cd web
npm ci
npm run dev          # http://localhost:3000
```

## Pemeriksaan

```bash
python -m pytest -q          # paritas model, tokenisasi, penyamaran
cd web && npm test           # rentang tanggal, batas, penyamaran
cd web && npm run parity     # tiga model atas 3.018 teks
```

## Susunan

```
web/            produk: Next.js, tiga rute API, komponen, dan bobot model
model.py        acuan Python untuk penelitian dan uji paritas
tests/          uji Python dan berkas sampel paritas
notebooks/      notebook penelitian dan bukti jalannya
reports/        angka dan gambar beku untuk laporan
docs/           kebutuhan, audit data, rancangan, aturan teks, protokol evaluasi, diagram
annotation/     lembar anotasi manusia
test_data/      enam puluh kalimat uji
```

## Model

Linear SVM dengan TF-IDF kata 1-2 gram dan karakter 2-5 gram, dilatih pada 361.287 teks unik dari
dataset IGAR v3. Pada test set 36.227 ulasan, macro-F1 0,6678 dan akurasi 0,8273.
