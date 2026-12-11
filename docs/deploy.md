# Menyebarkan Suara Rakyat v2

Produk ini satu aplikasi Next.js di dalam `web/`. Tidak ada layanan lain yang perlu disiapkan: tidak ada
basis data, tidak ada tempat penyimpanan berkas, dan tidak ada kunci API. Menyebarkannya berarti
menyambungkan repositori ke Vercel, lalu memastikan tiga asumsi di bagian 3 masih berlaku.

## 1. Menyiapkan Vercel

| Langkah | Nilai |
|---|---|
| Repositori | repositori GitHub projek ini |
| Root Directory | `web` |
| Framework Preset | Next.js, terdeteksi sendiri |
| Install Command | bawaan, karena versi paket dikunci `web/package-lock.json` |
| Build Command | `npm run build` |
| Environment Variables | kosong |

Root Directory harus `web`, sebab `package.json` ada di sana. Kalau dibiarkan di akar repositori,
Vercel tidak menemukan aplikasi Next.js dan build berhenti pada langkah pertama.

Rute `/api/reviews` berjalan di Node.js, bukan di Edge: `export const runtime = "nodejs"` dan
`export const maxDuration = 30` ada di `web/app/api/reviews/route.ts`. Pustaka `google-play-scraper`
membaca halaman Play lewat HTTP biasa, jadi fungsi ini butuh jalan keluar ke internet. Itu satu-satunya
syarat jaringan; tidak ada konfigurasi lain.

Setiap cabang mendapat alamat pratinjau sendiri setelah disambungkan, dan alamat produksi hanya dipakai
cabang utama. Riwayat rilisnya pendek dan sengaja begitu: v1 dulu, v2 sesudahnya, dan alamat v1 tetap
hidup.

## 2. Batas 1.000 ulasan

| Hal | Nilai | Di mana |
|---|---|---|
| Batas satu pencarian | 1.000 ulasan | `CAP_REVIEWS` di `web/lib/cap.ts` |
| Ukuran satu halaman | 150 ulasan | `PAGE_REVIEWS` di `web/lib/cap.ts` |
| Permintaan sampai batas | tujuh | 1.000 dibagi 150, dibulatkan ke atas |
| Batas waktu satu permintaan | 30 detik | `maxDuration` di `web/app/api/reviews/route.ts` |

Alasannya ada di `docs/design.md` bagian 3; ringkasnya begini. Aplikasi ini berjalan sebagai fungsi
serverless, dan fungsi seperti itu punya batas waktu. Mengambil sepuluh ribu ulasan dalam satu
permintaan akan melewatinya, jadi pengambilan dipecah menjadi halaman: peramban meminta satu halaman,
server menjawab dengan 150 ulasan yang sudah dinilai beserta `nextToken`, lalu peramban meminta halaman
berikutnya. Satu permintaan selalu selesai jauh di dalam batas waktunya, berapa pun besar rentang
tanggal yang diminta.

Pengambilan berhenti karena salah satu dari tiga sebab: `nextToken` habis, satu halaman sudah memuat
ulasan yang lebih tua daripada tanggal mulai, atau 1.000 ulasan tercapai. Pada sebab ketiga panel
menampilkan peringatan "Berhenti di batas 1.000 ulasan. Persempit rentang tanggal untuk melihat
semuanya." Peringatan itu bukan hiasan: ia satu-satunya tempat pengguna diberi tahu bahwa jawabannya
tidak lengkap.

Karena satu halaman adalah satu langkah, kemajuannya bisa dihitung: selama pengambilan, panel menulis
"halaman 3, 450 ulasan", dan itu jumlah halaman yang benar-benar sudah diambil, bukan perkiraan.

## 3. Tiga asumsi yang menjaga biayanya nol

| Asumsi | Yang tidak ada | Yang menjaganya |
|---|---|---|
| Tidak ada basis data | tidak ada tabel, tidak ada riwayat pencarian, tidak ada akun | hasil pengambilan hanya hidup di peramban pengguna selama halaman terbuka |
| Tidak ada penyimpanan berkas | tidak ada bucket, tidak ada unggahan, tidak ada berkas catatan | satu-satunya berkas yang dibaca adalah bobot model di `web/model/`, yang ikut bundel build dan hanya dibaca |
| Tidak ada kunci API | tidak ada variabel lingkungan, tidak ada rahasia yang harus diputar | Google Play dibaca lewat `google-play-scraper` tanpa kunci, sehingga panel Environment Variables tetap kosong |

Ketiganya harus tetap benar. Menambah satu saja (menyimpan hasil pencarian di basis data, menerima
unggahan, atau memakai API berbayar) memindahkan projek ini ke paket berbayar dan ke pekerjaan
pemeliharaan yang tidak direncanakan.

## 4. Menjalankan rute langsung di komputer sendiri

```bash
cd web
npm ci
npm run dev                      # http://localhost:3000
PORT=3001 npm run dev            # kalau 3000 sudah dipakai proses lain
```

`PORT` dibaca Next.js, jadi satu variabel itu cukup untuk memindahkan seluruh aplikasi beserta rute
`/api/reviews`. Untuk mencoba hasil build produksi, urutannya build dulu lalu start:

```bash
cd web
npm run build
PORT=3000 npm start
```

Rutenya bisa dicoba tanpa peramban:

```bash
curl -s -X POST http://localhost:3000/api/reviews \
  -H 'content-type: application/json' \
  -d '{"appId":"com.Info_BMKG","start":"2026-01-01","end":"2026-12-31"}'
```

Balasannya satu halaman, dengan tiga isi:

| Kunci | Isi |
|---|---|
| `reviews` | paling banyak 150 ulasan pada rentang tanggal: `id`, `at`, `score`, `content` yang sudah disamarkan, `label`, dan `confidence`. Ulasan tanpa satu kata pun dikenali model mendapat `label` kosong |
| `nextToken` | penanda halaman berikutnya; `null` kalau halaman sudah habis atau sudah melewati tanggal mulai |
| `cap` | 1.000, supaya peramban tidak perlu menebak batasnya |

Halaman berikutnya diminta dengan mengirim `nextToken` sebagai `token` pada badan permintaan yang sama.
Galat balasannya juga tetap: 400 untuk paket aplikasi kosong atau tanggal mulai setelah tanggal akhir,
502 kalau Google Play tidak menjawab, dan 400 kalau badan permintaan bukan JSON. Daftar pesannya ada di
`docs/design.md` bagian 5.

## 5. Yang rusak kalau batasnya dinaikkan

Batas itu satu angka di `web/lib/cap.ts`. Menaikkannya tidak membuat satu permintaan kehabisan waktu,
karena satu permintaan tetap 150 ulasan. Yang berubah adalah panjang keseluruhan pengambilan dan
biayanya. Yang lebih dulu terasa:

| Yang berubah | Akibat |
|---|---|
| Jumlah permintaan | naik lurus dengan batas: 2.000 ulasan berarti empat belas halaman, 10.000 berarti enam puluh tujuh halaman, masing-masing satu pemanggilan fungsi |
| Bobot model dibaca ulang tiap halaman | setiap permintaan memuat `meta.json`, `vocab_word.txt`, `vocab_char.txt`, `idf.f32`, dan `coef_svm.f32`, sekitar 9,1 MB, lalu menilai 150 ulasan. biaya CPU naik sebanding jumlah halaman |
| Kuota paket gratis | dihitung per pemanggilan fungsi dan per waktu eksekusi, jadi enam puluh tujuh halaman menghabiskannya hampir sepuluh kali lebih cepat daripada tujuh halaman |
| Kesabaran pengguna | pengambilan berjalan di peramban dan berhenti kalau tab ditutup; menunggu enam puluh tujuh halaman jauh lebih lama daripada tujuh |
| Google Play | setiap halaman satu permintaan ke Play; panggilan berturut-turut lebih mudah ditolak, dan `nextToken` bisa berhenti sendiri sebelum batas tercapai |
| Antarmuka dan uji | teks "berhenti di 1.000 ulasan", peringatan batas, dan `web/tests/reviews.test.ts` membaca atau mengunci angka yang sama, jadi angkanya ikut berubah; angka 1.000 yang ditulis tangan di tempat lain akan berbohong |

Karena itu menaikkan batas bukan satu baris yang gratis: ia mengubah waktu tunggu, kuota, dan
kemungkinan ditolak Google Play sekaligus. Kalau yang dicari cakupan lebih luas, mempersempit rentang
tanggal lebih murah daripada menaikkan batas.
