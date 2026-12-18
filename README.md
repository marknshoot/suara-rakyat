# Suara Rakyat

Papan keluhan untuk aplikasi layanan publik. Pengelola memilih aplikasi dan rentang tanggal, lalu
mendapat ringkasan nada, tren keluhan harian dan mingguan, kata yang paling sering dikeluhkan, dan
daftar ulasan yang bisa disaring serta diunduh sebagai CSV.

Aplikasi versi 2: `[?]`, tautan Vercel baru dari repositori ini (cara menyambungkannya di `docs/deploy.md`).

Prototipe sebelum projek ini dimulai ulang masih hidup di https://suara-rakyat-xi.vercel.app. Kodenya ada di
repositori `ne-he/suara-rakyat-v5`, bukan di sini, jadi tautan itu tidak menunjukkan versi 1 maupun versi 2.

## Dua versi

| Versi | Isi | Batas |
|---|---|---|
| v1 | Dashboard atas ulasan contoh, pembaca satu teks, cek massal sampai 1.000 teks | Data berhenti pada contoh yang dibawa |
| v2 | Semua di v1 ditambah pengambilan ulasan langsung dari Google Play untuk aplikasi dan rentang tanggal pilihan pengguna | Berhenti di 1.000 ulasan per pencarian karena batas fungsi serverless |

Versi 2 lahir dari presentasi kelas: dosen meminta masukan berupa application ID dan rentang tanggal,
dan seorang teman sekelas menunjukkan bahwa pemerintah tidak akan memasukkan ulasan satu per satu.

## Menjalankan

```bash
cd web
npm ci
npm run dev          # http://localhost:3000
```

Untuk versi produksi:

```bash
cd web
npm run build
npm start
```

## Pemeriksaan

```bash
# sisi Python: paritas model, tokenisasi, penyamaran
python -m pytest -q          # 10 tes

# sisi TypeScript: tanggal WIB, application ID, batas, penyamaran, kata penentu, ringkasan live
cd web && npm test           # 25 tes

# paritas penuh tiga model atas 3.018 teks
cd web && npm run parity

# 25 skenario black box di browser, aplikasi harus sudah berjalan (lihat tests/blackbox/README.md)
python tests/blackbox/run.py http://localhost:3000 local
```

Hasil paritas yang diharapkan: tidak ada label yang berbeda, selisih peluang terbesar di bawah
`1e-6` untuk `svm`, `logreg`, dan `nb`.

## Susunan

```
web/            produk: Next.js, tiga rute API, komponen, dan bobot model
model.py        acuan Python untuk penelitian dan uji paritas
tests/          uji Python, berkas sampel paritas, dan skenario black box (tests/blackbox/)
notebooks/      notebook penelitian dan bukti jalannya
reports/        angka dan gambar beku untuk laporan
docs/           kebutuhan, audit data, rancangan, aturan teks, protokol evaluasi, diagram
dataset/        berkas mentah IGAR v3 (diunduh terpisah dari DOI publikasi)
annotation/     lembar anotasi manusia atas 300 ulasan split test dari IGAR v3
test_data/      enam puluh kalimat uji
```

## Model

Model bawaan adalah Linear SVM dengan TF-IDF kata 1-2 gram dan karakter 2-5 gram, dilatih pada
361.287 teks unik dari dataset IGAR v3. Pada test set 36.227 ulasan, macro-F1 0,6678 dan akurasi
0,8273. Logistic Regression dan Naive Bayes ikut diekspor sebagai pembanding dan diuji dengan berkas
sampel yang sama.

Bobot disimpan di `web/model/` dan dibaca oleh produk maupun oleh `model.py`, sehingga tidak ada dua
salinan yang bisa berbeda. Rincian berkasnya ada di `docs/design.md` bagian 4.

## Mengambil ulasan

Google Play membalas 150 ulasan per permintaan. Peramban meminta halaman demi halaman, dan berhenti
saat tanggal mulai terlewati atau saat 1.000 ulasan terkumpul. Tidak ada ulasan yang disimpan di
server; setelah balasan dikirim, tidak ada catatan yang tertinggal.

Surel dan deretan angka enam ke atas disamarkan sebelum ditampilkan. Ulasan yang tidak memuat satu
kata pun dikenali model ditandai "tidak terbaca" dan tidak dipaksa mendapat nada.

## Sumber data dan lisensi

Baik data di `dataset/` maupun 300 ulasan di `annotation/` bersumber dari dataset yang sama:
**IGAR v3: Indonesian Government App Review Dataset** (Isnan dan Pardamean, 2025,
https://doi.org/10.17632/7zryc6k76z.3), ulasan Google Play, lisensi CC BY 4.0.

- `dataset/`: tempat berkas CSV mentah langsung dari publikasi IGAR v3 (`Rating_labeled.csv` dan
  `VADER_labeled.csv`, tidak ikut repositori; lihat `dataset/README.md` dan `docs/data_audit.md`).
- `annotation/`: 300 ulasan yang disampel langsung dari split `test` `dataset/Rating_labeled.csv`
  IGAR v3 (dengan kolom bintang disembunyikan di `sheets/` dan kunci aslinya di `key/key.csv`)
  untuk anotasi ulang oleh manusia; lihat `annotation/README.md`.
