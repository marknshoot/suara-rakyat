# Kebutuhan produk Suara Rakyat v2

Suara Rakyat adalah papan keluhan untuk pengelola aplikasi layanan publik. Pengelola tidak punya
waktu membaca ribuan ulasan di Google Play satu per satu; yang dibutuhkan adalah jawaban atas tiga
pertanyaan: berapa porsi yang mengeluh, apa yang dikeluhkan, dan kapan keluhan itu memuncak.

Dokumen ini mencatat kebutuhan versi 2. Versi 1 sudah dibangun lebih dulu dan sudah dipakai; versi 2
menambahkan pengambilan ulasan langsung dari Google Play. Wawancara pakar dan evaluasi delapan
aturan emas dilakukan **setelah** rilis ini, jadi dokumen ini memuat rencana validasinya, bukan
hasilnya.

## 1. Siapa yang memakai

| Pemakai | Kebutuhan utama |
|---|---|
| Pengelola layanan (utama) | Tahu kondisi ulasan satu aplikasi pada rentang tanggal tertentu, tanpa membaca semuanya |
| Peneliti dan mahasiswa | Angka yang bisa dipertanggungjawabkan, metode yang bisa diulang |
| Masyarakat umum | Membaca satu ulasan yang mereka tulis sendiri dan melihat nadanya |

## 2. Riwayat versi

### Versi 1: papan tanpa pengambilan data

Versi pertama membaca ulasan contoh yang sudah tersimpan dan satu teks yang ditempel pengguna. Isinya
sudah lengkap untuk menunjukkan kemampuan model: ringkasan nada, tren, kata penentu, saring, dan
unduh CSV. Batasnya jelas: datanya berhenti pada contoh yang dibawa, sehingga pengelola tidak bisa
memeriksa aplikasinya sendiri.

### Versi 2: pengambilan langsung

Umpan balik pada presentasi kelas 14 Oktober 2026 menyebut satu hal yang sama dari dua arah: dosen
meminta masukan berupa application ID dan rentang tanggal, dan seorang teman sekelas menambahkan
bahwa pemerintah tidak akan memasukkan ulasan satu per satu. Karena itu versi 2 menambahkan
pengambilan ulasan dari Google Play, dan hanya itu yang berubah pada alur kerja pengguna.

## 3. Kebutuhan fungsional

| Kode | Kebutuhan | Bukti |
|---|---|---|
| FR-01 | Pengguna memilih aplikasi dari daftar nama, atau menempelkan paket aplikasi maupun tautan Play Store | halaman dashboard, panel ulasan terbaru |
| FR-02 | Pengguna menentukan rentang tanggal mulai dan akhir | dua pemilih tanggal |
| FR-03 | Aplikasi mengambil ulasan halaman per halaman dan berhenti pada 1.000 ulasan | rute `/api/reviews`, batas di `lib/cap.ts` |
| FR-04 | Setiap ulasan dibaca nadanya oleh model yang sama dengan penelitian | `lib/model.ts`, uji paritas |
| FR-05 | Aplikasi menampilkan porsi nada dan kesepakatan bintang | kartu ringkasan dashboard, `LiveSummary` untuk ulasan terbaru |
| FR-06 | Aplikasi menampilkan tren nada harian dan mingguan | `TrendChart` untuk data bawaan, `LiveTrend` untuk ulasan terbaru (WIB) |
| FR-07 | Aplikasi menampilkan kata yang paling mendorong tiap nada | daftar kata penentu, `LiveWords` (klik kata untuk menyaring) |
| FR-08 | Pengguna menyaring dan mengurutkan daftar ulasan, lalu mengunduhnya sebagai CSV | `LiveList` (saring nada, cari kata, urutkan), tombol unduh |
| FR-09 | Data pribadi disamarkan dan ulasan yang tidak terbaca ditandai, bukan ditebak | `lib/mask.ts`, label kosong |

## 4. Kebutuhan nonfungsional

| Kode | Kebutuhan | Cara diperiksa |
|---|---|---|
| NFR-01 | Tetap terbaca di lebar 390 px dan bisa dipakai tanpa mouse | uji tampilan pada lebar ponsel |
| NFR-02 | Setiap permintaan ke server selesai di dalam batas fungsi serverless | satu halaman 150 ulasan per permintaan, diukur pada uji rute |
| NFR-03 | Nada yang tampil identik dengan model penelitian | uji paritas 3.018 teks, selisih peluang di bawah 1e-6 |
| NFR-04 | Berjalan tanpa biaya: hosting statis dan API publik | Vercel paket gratis, Google Play tanpa kunci API |
| NFR-05 | Tidak menyimpan ulasan siapa pun di server | tidak ada basis data, tidak ada berkas catatan |
| NFR-06 | Antarmuka mudah dipahami, konsisten, dan nyaman dipakai sesuai prinsip desain antarmuka | evaluasi 8 Golden Rules (`golden_rules.md`) dan wawancara pakar (`expert_interview_guide.md`) setelah rilis |

NFR-06 menggantikan ukuran kuesioner yang sebelumnya direncanakan. Alasannya sederhana: evaluasi
kualitas antarmuka dilakukan lewat 8 Golden Rules (disertai bukti 25 skenario black-box) dan
wawancara pakar langsung setelah mencoba aplikasi, bukan kuesioner terpisah, sehingga ukurannya
dapat dijawab langsung oleh evaluasi yang benar-benar dijalankan.

## 5. Dari mana kebutuhan ini berasal

1. Umpan balik dosen pada presentasi 14 Oktober 2026: pengguna utama pemerintah, masukan berupa
   application ID dan rentang tanggal, data diambil lewat google-play-scraper, tampilkan statistik
   dan daftar komentar per nada.
2. Pertanyaan teman sekelas pada presentasi yang sama: pemerintah tidak akan memasukkan ulasan satu
   per satu. Inilah yang memicu versi 2.
3. Pembacaan dataset IGAR v3 dan batas model yang tercatat di `docs/evaluation.md`.

## 6. Yang tidak dilakukan

- Tidak menyimpan riwayat pencarian atau membuat akun.
- Tidak menebak nada ulasan yang tidak punya satu kata pun dikenali model.
- Tidak menampilkan nama pengulas; hanya isi ulasan yang sudah disamarkan.
- Tidak menjanjikan cakupan seluruh ulasan: batas 1.000 ulasan per pencarian disebut di antarmuka.
