# Anotasi manusia

Seluruh 300 ulasan di folder ini (`sheets/` dan `key/key.csv`) berasal langsung dari dataset yang
sama dengan folder `dataset/`, yaitu **IGAR v3: Indonesian Government App Review Dataset** (Isnan
dan Pardamean, 2025, https://doi.org/10.17632/7zryc6k76z.3). Bedanya, `dataset/` menyimpan berkas
mentah lengkap dari makalah IGAR v3 (`Rating_labeled.csv`, `VADER_labeled.csv`), sedangkan
`annotation/` mengambil 300 sampel ulasan dari split `test` `Rating_labeled.csv` (100 negatif, 100
netral, 100 positif berdasarkan label bintang) untuk dinilai ulang oleh manusia.

Label di dataset IGAR berasal dari bintang, dan pembuat datasetnya menulis bahwa tidak ada
anotator kedua untuk satu ulasan. Bagian ini membaca ulang 300 ulasan dari split test IGAR v3 tanpa
melihat bintangnya, supaya ada dua angka: seberapa sering pembaca manusia sepakat satu sama lain,
dan seberapa jauh label bintang dari pembacaan manusia.

## Cara kerja

1. `experiments.ipynb` bagian anotasi membuat lima lembar di `sheets/` dan kunci di `key/`.
2. Tiap anggota tim mengambil satu lembar, mengisinya sendiri tanpa berdiskusi, dan tidak membuka
   `key/` sampai selesai.
3. Berkas yang sudah terisi disalin ke `results/` (boleh .xlsx atau .csv, nama bebas asal berbeda).
4. Bagian anotasi yang sama di `experiments.ipynb` menghitung kappa Fleiss, kappa tiap pasangan,
   label mayoritas, dan skor tiap model terhadap pembaca manusia. Hasilnya ditulis ke
   `reports/annotation_kappa.json`.

## Isi folder

| Folder | Isi |
|---|---|
| `sheets/` | lima lembar kerja, satu per anotator, tanpa kolom bintang |
| `key/` | kunci jawaban, jangan dibuka sebelum semua lembar selesai |
| `results/` | lembar yang sudah terisi, dasar perhitungan kappa |

Selama `results/` masih kosong, kesepakatan antar pembaca di laporan tetap `[?]`.
