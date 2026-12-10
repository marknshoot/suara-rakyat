# Aturan praproses teks yang dipakai dua bahasa

Model berjalan di dua tempat: `model.py` untuk penelitian dan `web/lib/model.ts` untuk aplikasi.
Kalau keduanya menormalkan teks dengan cara berbeda, satu ulasan yang sama bisa mendapat nada
berbeda di laporan dan di layar. Dokumen ini menetapkan aturan yang harus dipenuhi keduanya, dan
cara membuktikan bahwa keduanya memang sama.

## 1. Urutan langkah

| Langkah | Aturan | Contoh |
|---|---|---|
| 1 | Normalisasi Unicode NFKC | huruf lebar menjadi biasa |
| 2 | Huruf kecil | `Bagus` menjadi `bagus` |
| 3 | Buang URL | `lihat https://a.id aja` menjadi `lihat  aja` |
| 4 | Rapatkan huruf berulang lebih dari dua | `bagussss` menjadi `baguss` |
| 5 | Pisahkan menjadi token huruf, angka, dan emoji | `gk bisa` menjadi `["gk", "bisa"]` |
| 6 | Ganti singkatan lewat kamus 84 entri | `gk` menjadi `tidak`, `udh` menjadi `sudah` |
| 7 | Buang token yang tidak ada di kosakata | tetap dihitung untuk kata penentu |

Langkah 6 hanya dijalankan kalau model dilatih dengan kamus; keduanya memakai `use_slang` yang sama.
Langkah 3 sengaja menyisakan dua spasi; itu bukan kekeliruan, hasilnya sama di kedua bahasa.

## 2. Yang harus sama persis

1. Daftar 84 entri kamus, dibaca dari satu berkas `web/lib/slang_id.json`.
2. Daftar 254.358 kata dan 89.612 potongan karakter, dibaca dari `web/model/`.
3. Bobot IDF dan koefisien tiga model, dibaca dari berkas `.f32` yang sama.
4. Aturan `n_cols`: model yang hanya memakai fitur kata membuang kolom karakter di atas batasnya.

Karena semua bahan berasal dari berkas yang sama, yang bisa berbeda hanyalah pembacaan bilangan.
Berkas `.f32` dibaca little-endian di kedua bahasa.

## 3. Bukti bahwa keduanya sama

- `tests/test_model.py` memeriksa 3.016 teks dari `tests/parity_samples.json` untuk model `svm` dan
  `logreg`, serta 2.992 teks untuk `nb` yang hanya memakai fitur kata: tidak ada satu pun label yang
  berbeda, dan selisih peluang terbesar di bawah `1e-6`.
- `web/scripts/parity.ts` memeriksa 3.018 teks yang sama dari sisi TypeScript dan mencetak label
  serta selisih peluang per model.
- Kedua pemeriksaan memakai berkas sampel yang sama, sehingga hasil yang berbeda tidak mungkin
  berasal dari data yang berbeda.

## 4. Penyamaran data pribadi

Penyamaran bukan bagian dari model, tetapi urutannya penting: teks disamarkan **sebelum** ditampilkan,
sesudah dinilai. Aturannya satu untuk dua bahasa, yaitu surel menjadi `[email]` dan deretan angka
enam ke atas menjadi `[angka]`. Uji `tests/test_model.py` dan `web/tests/reviews.test.ts` memakai
contoh yang sama supaya keduanya tidak berbeda diam-diam.
