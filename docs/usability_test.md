# Uji pakai (NFR-06)

Instrumen untuk membuktikan NFR-06: semua tugas utama selesai tanpa bantuan setelah dijelaskan
sekali. Dokumen ini berisi tugas, lembar pengamat, dan lembar penilaian. Hasilnya belum ada dan
diisi setelah sesi dijalankan. Penilaian aturan emas oleh tim pengembang ada di `golden_rules.md`,
dan peserta menilai delapan aturan yang sama di bagian 5 supaya keduanya bisa dibandingkan.

## 1. Siapa pesertanya

- Orang yang berperan sebagai pengelola layanan publik, misalnya staf humas atau layanan pelanggan.
  Mahasiswa boleh asal diminta berperan seperti itu.
- Belum pernah melihat Suara Rakyat. Anggota tim dan orang yang ikut menguji tidak dihitung.
- Paling sedikit tiga orang, supaya kebiasaan satu orang tidak langsung menjadi kesimpulan.
- Minimal satu peserta memakai ponsel, sisanya laptop. Ini sekaligus memeriksa NFR-01.

## 2. Sebelum dan selama sesi

1. Buka tautan aplikasi versi 2 di perangkat peserta. Pastikan sambungan internet jalan karena
   ulasan diambil langsung dari Google Play.
2. Bacakan penjelasan baku di bawah ini satu kali saja. Jangan ditambah contoh atau peragaan.
3. Berikan tugas satu per satu dalam bentuk kartu tertulis. Waktu mulai dihitung setelah peserta
   selesai membaca kartu.
4. Pengamat tidak membantu. Kalau peserta bertanya, jawab "Silakan coba cara yang menurut Anda
   paling masuk akal." Kalau pengamat terpaksa memberi petunjuk, status tugas menjadi **dibantu**.
5. Kalau peserta menyerah atau lewat lima menit tanpa kemajuan, status tugas menjadi **tidak
   selesai** dan sesi lanjut ke tugas berikutnya.
6. Nama peserta tidak dicatat. Pakai kode P1, P2, dan seterusnya. Jangan merekam layar atau wajah
   tanpa izin, dan jangan menyimpan data pribadi apa pun di repositori ini.

Penjelasan baku:

> Suara Rakyat membaca nada ulasan aplikasi layanan publik di Google Play, yaitu negatif, netral,
> atau positif. Ada tiga halaman. Coba untuk satu ulasan, Massal untuk banyak ulasan sekaligus,
> dan Dashboard untuk memantau ulasan terbaru sebuah aplikasi. Hari ini Anda akan mengerjakan
> empat tugas di halaman Dashboard. Tidak ada jawaban benar atau salah, yang diuji aplikasinya,
> bukan Anda.

## 3. Empat tugas

| Tugas | Kartu untuk peserta | Dianggap selesai kalau | Kebutuhan | Skenario terkait |
|---|---|---|---|---|
| T1 | Lihat ulasan Mobile JKN tujuh hari terakhir, lalu sebutkan berapa persen yang bernada negatif. | Peserta memilih Mobile JKN, memakai tombol `7 hari terakhir` atau mengisi kedua tanggal, menekan `Ambil ulasan`, lalu menyebut persen negatif dari kartu ringkasan | FR-01, FR-02, FR-05 | BB-06, BB-17 |
| T2 | Sebutkan dua hal yang paling banyak dikeluhkan, lalu tampilkan ulasan negatif yang paling banyak disukai. | Peserta menyebut dua kata dari bagian `Paling mendorong keluhan` atau dari isi ulasan, lalu menyaring nada negatif dan memilih urutan `Paling banyak disukai` | FR-07, FR-08 | BB-08, BB-09, BB-16 |
| T3 | Pantau satu aplikasi layanan publik yang tidak ada di daftar dengan menempelkan tautan Google Play-nya. | Peserta menempel tautan di kolom `Atau paket atau tautan`, menekan `Ambil ulasan`, dan nama aplikasi muncul di atas hasil | FR-01 | BB-15 |
| T4 | Unduh semua hasil sebagai CSV, lalu buka di Excel. | Berkas terunduh lewat tombol `Unduh CSV` dan terbuka di Excel dengan kolom tanggal, bintang, nada, keyakinan, disukai, dibalas, dan ulasan yang terpisah | FR-08 | BB-11 |

Catatan untuk pengamat:

- **T2.** Kata di bagian `Paling mendorong keluhan` adalah kata yang paling kuat mendorong model ke
  nada negatif, belum tentu kata yang paling sering muncul. Kalau peserta menafsirkannya sebagai
  "yang paling sering", catat di kolom ragu. Itu masukan untuk label di layar, bukan kesalahan
  peserta.
- **T3.** Peserta memilih aplikasinya sendiri. Kalau tidak punya ide, sodorkan tautan cadangan
  `https://play.google.com/store/apps/details?id=com.icon.pln123` (PLN Mobile, dicek ada pada
  10 Desember 2026). Periksa lagi sehari sebelum sesi.
- **T4.** CSV memakai pemisah koma. Di Windows berbahasa Indonesia, pemisah daftar bawaan adalah
  titik koma, jadi berkas yang dibuka dengan klik ganda kemungkinan tampil dalam satu kolom. Kalau
  itu terjadi, status tugas tetap dicatat apa adanya dan bahasa Windows peserta ditulis di kolom
  catatan. Temuan ini penting untuk perbaikan berikutnya.
- Halaman Coba dan Massal tidak masuk empat tugas ini. Keduanya sudah diuji lewat BB-01 sampai
  BB-05 di `tests/blackbox/`.

## 4. Lembar pengamat

Satu lembar untuk tiap peserta.

Kode peserta: P__ &nbsp; Tanggal: ________ &nbsp; Perangkat: laptop / ponsel &nbsp; Peramban: ________
&nbsp; Bahasa Windows: ________ &nbsp; Pengamat: ________

| Tugas | Status (selesai / dibantu / tidak selesai) | Waktu (menit:detik) | Bagian yang membuat ragu | Ucapan peserta yang penting |
|---|---|---|---|---|
| T1 |  |  |  |  |
| T2 |  |  |  |  |
| T3 |  |  |  |  |
| T4 |  |  |  |  |

## 5. Penilaian aturan emas oleh peserta

Diisi peserta setelah keempat tugas selesai. Nilai 1 berarti sangat tidak setuju, 5 berarti sangat
setuju. Minta alasan singkat untuk setiap nilai, terutama nilai 1 dan 2.

| No | Aturan emas | Pernyataan | Nilai (1 sampai 5) | Alasan |
|---|---|---|---|---|
| 1 | Konsistensi | Warna, istilah, dan tombol terasa sama di semua bagian halaman. |  |  |
| 2 | Kegunaan universal | Aplikasi nyaman dipakai, baik di laptop maupun di ponsel. |  |  |
| 3 | Umpan balik informatif | Saya selalu tahu apa yang sedang dikerjakan aplikasi, termasuk saat menunggu atau saat ada kesalahan. |  |  |
| 4 | Dialog yang menuntaskan | Setelah mengambil ulasan, saya tahu hasilnya sudah lengkap dan apa yang bisa saya lakukan berikutnya. |  |  |
| 5 | Mencegah kesalahan | Aplikasi mencegah saya memasukkan tanggal atau aplikasi yang salah. |  |  |
| 6 | Mudah membatalkan | Saya bisa membatalkan atau mengulang langkah tanpa takut merusak sesuatu. |  |  |
| 7 | Pengguna memegang kendali | Saya bisa mengatur sendiri apa yang ingin dilihat, misalnya nada, urutan, dan kata yang dicari. |  |  |
| 8 | Mengurangi beban ingatan | Saya tidak perlu mengingat isian sebelumnya karena informasi penting selalu terlihat di layar. |  |  |

Delapan aturan ini berasal dari Shneiderman dkk. (2016), *Designing the User Interface*, edisi 6.

## 6. Rekap

### 6.1 Status tugas

| Tugas | P1 | P2 | P3 | P4 | P5 | Selesai tanpa bantuan | Median waktu |
|---|---|---|---|---|---|---|---|
| T1 |  |  |  |  |  |  dari  |  |
| T2 |  |  |  |  |  |  dari  |  |
| T3 |  |  |  |  |  |  dari  |  |
| T4 |  |  |  |  |  |  dari  |  |

NFR-06 dinyatakan terpenuhi untuk sebuah tugas kalau semua peserta menyelesaikannya tanpa bantuan.
Tugas yang dibantu atau tidak selesai dicatat bersama penyebabnya dan masuk daftar perbaikan.
Jangan membulatkan "hampir semua" menjadi terpenuhi.

### 6.2 Nilai aturan emas

| No | Aturan emas | Rata-rata peserta | Nilai tim (`golden_rules.md`) | Selisih | Masalah yang paling sering disebut |
|---|---|---|---|---|---|
| 1 | Konsistensi |  |  |  |  |
| 2 | Kegunaan universal |  |  |  |  |
| 3 | Umpan balik informatif |  |  |  |  |
| 4 | Dialog yang menuntaskan |  |  |  |  |
| 5 | Mencegah kesalahan |  |  |  |  |
| 6 | Mudah membatalkan |  |  |  |  |
| 7 | Pengguna memegang kendali |  |  |  |  |
| 8 | Mengurangi beban ingatan |  |  |  |  |

Selisih yang besar, misalnya tim memberi 5 dan peserta rata-rata 3, lebih penting dilaporkan
daripada nilai yang tinggi. Selisih itu menunjukkan bagian yang terasa jelas bagi pembuat tetapi
tidak bagi orang baru.

## 7. Masuk ke laporan

1. Tabel 6.1 dan 6.2 masuk ke subbab evaluasi subjektif di Bab 4.
2. Masalah diurutkan menurut berapa banyak peserta yang mengalaminya, lengkap dengan satu ucapan
   peserta sebagai bukti.
3. Jumlah peserta, perangkat, dan tanggal sesi ditulis apa adanya. Kalau sesi belum dijalankan,
   tulis `[?]`, jangan diisi perkiraan.
