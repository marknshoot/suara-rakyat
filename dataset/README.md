# Dataset IGAR v3

Folder ini adalah tempat meletakkan berkas mentah dari dataset publik **IGAR v3: Indonesian
Government App Review Dataset** (Isnan dan Pardamean, 2025, lisensi CC BY 4.0):

- DOI / sumber resmi: https://doi.org/10.17632/7zryc6k76z.3
- Berkas yang dipakai notebook:
  - `Rating_labeled.csv` — 617.722 ulasan Google Play dari 6 aplikasi layanan publik Indonesia
    (JMO, SATUSEHAT, Mobile JKN, MyPertamina, Access by KAI, Info BMKG) dengan label berbasis
    bintang (`labelScoreBase`).
  - `VADER_labeled.csv` — pembanding label berbasis VADER dari publikasi yang sama (dipakai di
    bagian 12 `notebooks/experiments.ipynb`).

Berkas CSV mentah tidak ikut masuk repositori Git (diabaikan oleh `.gitignore`) karena ukurannya
besar. Unduh keduanya dari tautan DOI di atas lalu taruh di folder ini sebelum menjalankan ulang
`notebooks/experiments.ipynb`.

## Hubungan dengan folder `annotation/`

Baik `dataset/` maupun `annotation/` bersumber dari dataset IGAR v3 (Isnan dan Pardamean, 2025)
yang sama:

- `dataset/` menyimpan berkas CSV mentah lengkap langsung dari publikasi IGAR v3, dengan label
  otomatis berbasis rating bintang/VADER.
- `annotation/` berisi 300 ulasan yang diambil langsung dari split `test` MD5 milik
  `dataset/Rating_labeled.csv` (100 negatif, 100 netral, 100 positif), dengan kolom bintang
  disembunyikan pada `annotation/sheets/` untuk dianotasi ulang oleh manusia.

Rincian audit data, pembersihan, dan pembagian split tercatat di `docs/data_audit.md`.
