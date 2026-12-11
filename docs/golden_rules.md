# Evaluasi antarmuka dengan delapan aturan emas

Penilaian antarmuka versi 2 oleh tim pengembang memakai delapan aturan emas desain antarmuka dari
Shneiderman dkk. (2016). Setiap aturan dicocokkan dengan bagian aplikasi yang menerapkannya, bukti
dari skenario black-box di `tests/blackbox/RESULTS-local.md`, dan celah yang masih ada. Penilaian
dari pembuat aplikasi sendiri cenderung terlalu murah hati, jadi hasilnya dibandingkan dengan
penilaian peserta uji pakai di `usability_test.md` bagian 6.2.

## 1. Penerapan dan bukti

| No | Aturan emas | Penerapan di versi 2 | Bukti | Celah yang masih ada |
|---|---|---|---|---|
| 1 | Konsistensi | Merah untuk negatif, kuning untuk netral, dan hijau untuk positif dipakai sama di kartu ringkasan, grafik tren, kata penentu, daftar ulasan, dan halaman Massal. Urutan nada selalu negatif, netral, positif | BB-04, BB-06, BB-07 | Belum ada pemeriksaan kontras warna untuk pengguna buta warna |
| 2 | Kegunaan universal | Tetap terbaca di lebar 390 px, bisa dipakai tanpa mouse, aplikasi bisa dipilih dari nama atau ditempel sebagai paket maupun tautan, dan tombol rentang cepat 7, 30, 90 hari untuk yang tidak ingin mengisi tanggal | BB-15, BB-17, BB-19, BB-20 | Belum diuji dengan pembaca layar. Antarmuka hanya berbahasa Indonesia |
| 3 | Umpan balik informatif | Progres menyebut halaman dan jumlah ulasan yang sudah terambil, dan diumumkan ke pembaca layar lewat `aria-live`. Setiap galat memberi tahu cara memperbaikinya: ID tidak valid, aplikasi tidak ada, urutan tanggal, batas 1.000 ulasan beserta tanggal ulasan tertua, dan permintaan yang terlalu sering | BB-12, BB-13, BB-14, BB-22, BB-25 | Jumlah halaman total tidak diketahui di awal, jadi tidak ada perkiraan sisa waktu |
| 4 | Dialog yang menuntaskan | Setelah pengambilan berhenti, progres berganti menjadi jumlah ulasan pada rentang itu. Nama aplikasi, pengembang, paket, dan rentang tanggal WIB tampil di atas ringkasan, dan tombol `Unduh CSV` aktif. Di halaman Coba, hasil ditutup dengan tombol `Unduh kartu hasil` | BB-06, BB-11 | Belum ditemukan, uji pakai yang akan memastikan |
| 5 | Mencegah kesalahan | Tanggal setelah hari ini tidak bisa dipilih. Tanggal mulai setelah tanggal akhir ditolak sebelum ada permintaan ke server. Tautan Play Store dipotong menjadi paket di peramban, lalu paket diperiksa di server sebelum Google Play dihubungi. Halaman Massal memotong kiriman di 1.000 ulasan dan menolak berkas di atas 5 MB dengan pesan | BB-12, BB-13, BB-24 | Tombol `Ambil ulasan` tetap aktif saat isian salah, kesalahan baru terlihat setelah ditekan |
| 6 | Mudah membatalkan | Pengambilan yang lama bisa dihentikan dengan tombol `Batalkan`, dan ulasan yang sudah terkumpul tetap tampil. Saringan nada bisa kembali ke `Semua`. Pencarian baru mengosongkan saringan lama | BB-08, BB-18 | Halaman Massal belum punya tombol batal |
| 7 | Pengguna memegang kendali | Tanpa akun dan tanpa penyimpanan di server. Pengguna sendiri yang memilih aplikasi, rentang tanggal, nada yang disaring, urutan, dan kata yang dicari | BB-08, BB-09, BB-10 | Saringan dan urutan tidak tersimpan di alamat halaman, jadi tampilan tertentu tidak bisa dibagikan sebagai tautan |
| 8 | Mengurangi beban ingatan | Isian, ringkasan, tren, kata penentu, dan daftar ada di satu halaman. Nama aplikasi dan rentang tanggal selalu tertulis di atas hasil. Klik sebuah kata langsung menyaring daftar dan menggulir ke ulasannya | BB-06, BB-16 | Hasil hilang kalau halaman dimuat ulang. Ini sengaja karena tidak ada yang disimpan, tetapi pengguna perlu diberi tahu |

Kode BB merujuk ke skenario di `tests/blackbox/run.py`. Semuanya lulus pada build produksi lokal
dari `main` setelah PR #31 sampai #34 digabung, 11 Desember 2026. Tangkapan layarnya ada di
`tests/blackbox/screenshots/`.

## 2. Nilai dari tim pengembang

Setiap anggota memberi nilai 1 sampai 5 sendiri-sendiri, tanpa melihat nilai anggota lain lebih
dulu. Nilai 1 berarti aturan itu hampir tidak diterapkan, 5 berarti diterapkan penuh tanpa celah
berarti. Rata-ratanya dipakai di `usability_test.md` bagian 6.2.

| No | Aturan emas | Nehemiah | Marcel | Wilson | Hans | Daniel | Rata-rata |
|---|---|---|---|---|---|---|---|
| 1 | Konsistensi |  |  |  |  |  |  |
| 2 | Kegunaan universal |  |  |  |  |  |  |
| 3 | Umpan balik informatif |  |  |  |  |  |  |
| 4 | Dialog yang menuntaskan |  |  |  |  |  |  |
| 5 | Mencegah kesalahan |  |  |  |  |  |  |
| 6 | Mudah membatalkan |  |  |  |  |  |  |
| 7 | Pengguna memegang kendali |  |  |  |  |  |  |
| 8 | Mengurangi beban ingatan |  |  |  |  |  |  |

## 3. Celah yang paling layak diperbaiki lebih dulu

1. **CSV di Excel berbahasa Indonesia.** Unduhan memakai pemisah koma, sedangkan Windows berbahasa
   Indonesia memakai titik koma sebagai pemisah daftar. Berkas yang dibuka dengan klik ganda bisa
   tampil dalam satu kolom. Tugas T4 di `usability_test.md` dipakai untuk memastikannya sebelum
   kode diubah.
2. **Tombol batal di halaman Massal.** Kiriman paling banyak 1.000 ulasan dan dikirim dalam satu
   permintaan, tetapi aturan 6 belum berlaku di halaman itu.
3. **Validasi sebelum tombol ditekan.** Menonaktifkan `Ambil ulasan` selama isian salah akan
   memindahkan pencegahan kesalahan dari pesan sesudah klik ke sebelum klik.

## 4. Sumber

Shneiderman, B., Plaisant, C., Cohen, M., Jacobs, S., Elmqvist, N., & Diakopoulos, N. (2016).
*Designing the user interface: Strategies for effective human-computer interaction* (6th ed.).
Pearson.
