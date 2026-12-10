# Rancangan modul Suara Rakyat v2

Aplikasi ini berjalan di dua tempat sekaligus: penelitian di Python dan produk di TypeScript. Yang
dijual ke pengguna adalah yang TypeScript, sedangkan Python menjadi acuan yang membuktikan angkanya
benar. Rancangan di bawah menjelaskan bagian produk, lalu bagian yang menghubungkan keduanya.

## 1. Peta modul

| Modul | Isi | Bergantung pada |
|---|---|---|
| `web/app` | Halaman `/`, `/massal`, `/dashboard` dan tiga rute API | `web/lib`, `web/components` |
| `web/components` | Analyser satu teks, analiser massal, dashboard, panel ulasan terbaru, grafik | `web/lib` |
| `web/lib/model.ts` | Membaca `web/model/`, menormalkan teks, menghitung peluang tiga model | berkas `web/model/` |
| `web/lib/gplay.ts` | Satu halaman ulasan dari Google Play, 150 per panggilan | pustaka `google-play-scraper` |
| `web/lib/cap.ts` | Batas 1.000 ulasan dan ukuran halaman | - |
| `web/lib/reviews.ts` | Saring rentang tanggal WIB, tandai halaman yang sudah melewati batas | `web/lib/wib.ts` |
| `web/lib/wib.ts` | Tanggal dan jam WIB (UTC+7), validasi `YYYY-MM-DD`, awal minggu | - |
| `web/lib/appid.ts` | Ambil application ID dari tautan Play Store, tolak yang bukan nama paket | - |
| `web/lib/words.ts` | Kata penentu satu ulasan, tanpa kata umum, paling banyak 12 | `web/lib/model.ts` |
| `web/lib/live.ts` | Ringkasan ulasan live di peramban: porsi nada, kecocokan bintang, tren, kata, daftar, CSV | `web/lib/wib.ts` |
| `web/lib/mask.ts` | Samarkan surel dan angka panjang | - |
| `web/lib/download.ts` | Susun CSV dan picu unduhan di peramban | - |
| `web/model/` | Tujuh berkas bobot dan kosakata, dipakai bersama Python dan TypeScript | - |

## 2. Tiga rute API

| Rute | Masukan | Keluaran |
|---|---|---|
| `POST /api/predict` | `{"text": "..."}` | label, peluang, kata penentu |
| `POST /api/predict-batch` | `{"texts": ["...", ...]}` sampai 1.000 teks | hitungan nada, kata penentu, daftar hasil |
| `POST /api/reviews` | `{"appId", "start", "end", "token"}` | satu halaman ulasan yang sudah dinilai (nada, keyakinan, kata penentu, jumlah disukai, sudah dibalas), `nextToken`, `cap`, dan `app` (nama dan pengembang) di halaman pertama |

Rute `predict-batch` membatasi badan permintaan 2,5 MB, 1.000 teks, dan 2.000 karakter per teks.
Rute `reviews` selalu mengembalikan paling banyak 150 ulasan, apa pun rentang tanggalnya. Rute ini
dibatasi 40 permintaan per menit per alamat IP (cukup untuk lima pencarian penuh), sama seperti dua
rute lain yang sudah memakai `lib/ratelimit.ts`.

## 3. Mengapa batasnya 1.000 ulasan

Aplikasi ini berjalan sebagai fungsi serverless di Vercel, dan fungsi seperti itu punya batas waktu.
Mengambil sepuluh ribu ulasan sekaligus akan melewatinya. Karena itu pengambilan dipecah:

1. Peramban meminta satu halaman: 150 ulasan.
2. Server mengambil satu halaman, menyaring rentang tanggal, menilai nadanya, dan membalas
   `nextToken`.
3. Peramban mengulang selama `nextToken` ada dan jumlah belum mencapai 1.000.
4. Angka yang sudah terkumpul menjadi bilah kemajuan, karena kemajuannya memang jumlah halaman.

Batas 1.000 bukan angka bulat yang dipilih tanpa alasan: ia tercapai dalam tujuh halaman 150 ulasan, dan
tujuh permintaan masih nyaman di dalam batas waktu. Angka 150 ditentukan Google Play, bukan dipilih.
Versi awal meminta 200 per panggilan dan tanpa sadar melewatkan ulasan ke-201 sampai 300 di tiap
putaran. Penjelasannya ada di komentar `web/lib/gplay.ts`. Kalau rentang tanggal yang diminta lebih ramai
daripada itu, antarmuka menyatakan bahwa pengambilan berhenti di batas dan menyarankan mempersempit
rentang. Itulah asal fitur peringatan batas, bukan hiasan.

Pengambilan juga berhenti lebih awal kalau satu halaman sudah memuat ulasan yang lebih tua daripada
tanggal mulai; tidak ada gunanya meminta halaman berikutnya.

## 4. Kontrak direktori `web/model/`

| Berkas | Ukuran | Isi |
|---|---|---|
| `meta.json` | 6.141 B | versi, daftar label, konfigurasi fitur, `n_word` 254.358, `n_char` 89.612, model bawaan `svm` |
| `vocab_word.txt` | 3.108.381 B | 254.358 kata, satu per baris, urutan kolom fitur kata |
| `vocab_char.txt` | 484.883 B | 89.612 potongan karakter 2-5 huruf |
| `idf.f32` | 1.375.880 B | 343.970 nilai `float32` little-endian, kolom kata lalu karakter |
| `coef_svm.f32` | 4.127.640 B | tiga kelas kali `n_cols` bobot |
| `coef_logreg.f32` | 4.127.640 B | idem untuk Logistic Regression |
| `coef_nb.f32` | 3.052.296 B | idem untuk Naive Bayes, hanya kolom kata |

Berkas `.f32` dibaca apa adanya: tidak ada header, tidak ada kompresi, urutan byte little-endian.
Bilangan yang sama dibaca Python dan TypeScript, sehingga satu-satunya sumber perbedaan adalah
pembulatan, dan itu diukur oleh uji paritas.

### Aturan `n_cols`

Model yang hanya memakai fitur kata punya lebar koefisien lebih kecil daripada jumlah kolom fitur
gabungan. Lebarnya disimpan sebagai `n_cols`, dan kolom yang nomornya sama atau lebih besar dibuang
sebelum skor dihitung. Tanpa aturan ini, Naive Bayes akan membaca bobot untuk kolom yang tidak
pernah ia lihat saat dilatih, dan hasilnya salah tanpa memunculkan galat. Aturan ini diuji di
`tests/test_model.py`.

## 5. Pesan galat

| Keadaan | Pesan |
|---|---|
| Paket aplikasi kosong | Paket aplikasi belum dipilih. |
| Application ID bukan nama paket | Isi application ID yang valid, misalnya com.bpjstku, atau tempel tautan Play Store-nya. |
| Application ID tidak ada di Google Play | Application ID ... tidak ditemukan di Google Play Indonesia. Cek lagi ejaannya. |
| Tanggal bukan `YYYY-MM-DD` | Tanggal harus berformat YYYY-MM-DD. |
| Tanggal mulai setelah tanggal akhir | Tanggal mulai tidak boleh setelah tanggal akhir. |
| Google Play tidak menjawab | Google Play tidak menjawab. Coba lagi sebentar lagi. |
| Badan permintaan bukan JSON | Format permintaan tidak terbaca. |
| Server membalas halaman galat, bukan JSON | Server membalas ... tanpa isi yang terbaca. Coba lagi sebentar lagi. |
| Pengguna menekan Batalkan | Pengambilan dibatalkan. Ulasan yang sudah terkumpul tetap ditampilkan. |
| Teks kosong pada satu ulasan | label kosong, bukan tebakan |

Ulasan yang tidak memuat satu kata pun dikenali model mendapat label kosong dan ditampilkan sebagai
"tidak terbaca". Model tidak dipaksa memilih hanya karena ada tiga kelas.

## 6. Satu kali pemantauan, dari awal sampai akhir

1. Pengelola membuka dashboard dan memilih aplikasi, atau menempelkan tautan Play Store.
2. Pengelola menentukan dua tanggal, atau menekan salah satu rentang cepat 7, 30, atau 90 hari.
3. Peramban meminta halaman pertama ke `/api/reviews`.
4. Pada halaman pertama server memastikan aplikasinya ada (`fetchAppInfo`), lalu memanggil `fetchPage`
   dan menerima 150 ulasan terbaru.
5. Server menyaring ulasan yang di luar rentang, menilai nadanya dengan `predict`, menyamarkan teks,
   lalu membalas.
6. Peramban menambahkan hasil ke daftar, memperbarui bilah kemajuan, dan meminta halaman berikutnya.
7. Pengulangan berhenti karena `nextToken` habis, tanggal mulai terlewati, tepat 1.000 ulasan tercapai,
   atau pengelola menekan Batalkan.
8. Halaman menghitung porsi nada, kecocokan dengan bintang, tren harian atau mingguan WIB, dan kata
   penentu tiap nada dari data yang terkumpul (`lib/live.ts`).
9. Pengelola mengklik kata penentu, menyaring per nada, mencari kata, mengurutkan, atau mengunduh CSV.
10. Tidak ada yang disimpan di server: setelah balasan dikirim, ulasan itu tidak ada lagi di sana.

## 7. Hubungan dengan penelitian

`model.py` membaca direktori yang sama, `web/model/`, sehingga tidak ada dua salinan bobot yang bisa
berbeda. `tests/test_model.py` membuktikan sisi Python, `web/scripts/parity.ts` membuktikan sisi
TypeScript, dan keduanya memakai `tests/parity_samples.json`.
