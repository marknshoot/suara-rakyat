# Kebutuhan produk Suara Rakyat v1

Suara Rakyat adalah papan keluhan untuk pengelola aplikasi layanan publik. Pengelola tidak punya waktu
membaca ribuan ulasan di Google Play satu per satu; yang dibutuhkan adalah jawaban atas tiga
pertanyaan: berapa porsi yang mengeluh, apa yang dikeluhkan, dan kapan keluhan itu memuncak.

Dokumen ini mencatat kebutuhan versi 1, yaitu versi yang membaca ulasan contoh yang sudah tersimpan
dan teks yang ditempel pengguna.

## 1. Siapa yang memakai

| Pemakai | Kebutuhan utama |
|---|---|
| Pengelola layanan (utama) | Tahu kondisi ulasan satu aplikasi tanpa membaca semuanya |
| Peneliti dan mahasiswa | Angka yang bisa dipertanggungjawabkan, metode yang bisa diulang |
| Masyarakat umum | Membaca satu ulasan yang mereka tulis sendiri dan melihat nadanya |

## 2. Kebutuhan fungsional

| Kode | Kebutuhan | Bukti |
|---|---|---|
| FR-01 | Pengguna memilih aplikasi dari daftar enam aplikasi layanan publik | halaman dashboard |
| FR-02 | Pengguna menempelkan satu ulasan dan melihat nadanya | halaman depan, rute `/api/predict` |
| FR-03 | Pengguna menempelkan sampai 1.000 ulasan sekaligus | halaman massal, rute `/api/predict-batch` |
| FR-04 | Setiap ulasan dibaca nadanya oleh model yang sama dengan penelitian | `lib/model.ts`, uji paritas |
| FR-05 | Aplikasi menampilkan porsi nada dan kesepakatan bintang | kartu ringkasan dashboard |
| FR-06 | Aplikasi menampilkan tren nada harian dan mingguan | `TrendChart` |
| FR-07 | Aplikasi menampilkan kata yang paling mendorong tiap nada | daftar kata penentu |
| FR-08 | Pengguna menyaring dan mengurutkan daftar ulasan, lalu mengunduhnya sebagai CSV | tabel ulasan, tombol unduh |
| FR-09 | Data pribadi disamarkan dan ulasan yang tidak terbaca ditandai, bukan ditebak | `lib/mask.ts`, label kosong |

## 3. Kebutuhan nonfungsional

| Kode | Kebutuhan | Cara diperiksa |
|---|---|---|
| NFR-01 | Tetap terbaca di lebar 390 px dan bisa dipakai tanpa mouse | uji tampilan pada lebar ponsel |
| NFR-02 | Hasil di layar harus sama dengan hasil penelitian | uji paritas 3.018 teks, selisih peluang di bawah 1e-6 |
| NFR-03 | Berjalan tanpa biaya: hosting statis, tanpa basis data | Vercel paket gratis |
| NFR-04 | Tidak menyimpan ulasan siapa pun | tidak ada basis data, tidak ada berkas catatan |
| NFR-05 | Semua tugas utama selesai tanpa bantuan setelah dijelaskan sekali | uji pakai, empat tugas T1-T4, setelah rilis |

## 4. Dari mana kebutuhan ini berasal

1. Umpan balik dosen pada presentasi 14 Oktober 2026: pengguna utama pemerintah, tampilkan statistik
   dan daftar komentar per nada, cukup dengan halaman web.
2. Pembacaan dataset IGAR v3 dan batas model yang tercatat di `docs/evaluation.md`.

## 5. Batas versi ini

Data berhenti pada ulasan contoh yang dibawa repositori. Pengelola belum bisa memeriksa aplikasinya
sendiri untuk rentang tanggal pilihannya. Batas ini dicatat, bukan disembunyikan.
