# Dokumen dan diagram

Direktori ini menyimpan empat dokumen projek, enam gambar, dan berkas indeks ini.

## Dokumen

| Berkas | Isi |
|---|---|
| `requirements.md` | Kebutuhan versi 1 dan 2: pengguna, riwayat versi, sembilan kebutuhan fungsional, enam kebutuhan nonfungsional, asal-usul kebutuhan, dan batas yang tidak dikerjakan |
| `data_audit.md` | Audit dataset IGAR v3: jumlah baris, teks kembar, pembagian data, dan plafon label berisik |
| `design.md` | Rancangan modul web, kontrak direktori `web/model/`, alasan batas 1.000 ulasan, pesan galat, dan satu kali pemantauan dari awal sampai akhir |
| `textnorm.md` | Aturan praproses teks yang wajib sama di Python dan TypeScript, beserta cara membuktikannya |
| `evaluation.md` | Protokol evaluasi: metrik, pembagian data, bias dan temperature, bootstrap, tiga kelas reproduksibilitas, peta notebook, dan bukti di `reports/` |

## Diagram

Semua gambar berwarna hitam di atas latar transparan, tanpa teks penjelas di dalam gambar, supaya
bisa ditempel di laporan mana pun tanpa mengubah gaya. Setiap gambar tersedia sebagai `.svg` dan
`.png`.

| Berkas | Isi |
|---|---|
| `diagrams/use_case.svg` dan `.png` | Siapa memakai apa: pengelola layanan dan Google Play, sepuluh use case, satu `include` dari mengambil ulasan ke membaca sentimen |
| `diagrams/activity.svg` dan `.png` | Alur satu pencarian: isi, validasi, ambil satu halaman, keputusan batas 1.000, praproses, skor, tampilkan |
| `diagrams/sequence.svg` dan `.png` | Urutan pesan antara pengelola, dasbor, pengambil halaman, Google Play, model, dan berkas model |
| `diagrams/research_framework.svg` dan `.png` | Kerangka penelitian dari identifikasi masalah sampai simpulan, dengan lingkar balik kalau hasil evaluasi belum cukup |
| `diagrams/preprocessing_flow.svg` dan `.png` | Sebelas langkah dari teks mentah sampai label |
| `diagrams/waterfall.svg` dan `.png` | Enam tahap Waterfall dan umpan balik dari pemeliharaan ke analisis kebutuhan |
