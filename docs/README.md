# Dokumen dan diagram

Direktori ini menyimpan sembilan dokumen projek, delapan gambar, dan berkas indeks ini.

## Dokumen

| Berkas | Isi |
|---|---|
| `requirements.md` | Kebutuhan versi 1 dan 2: pengguna, riwayat versi, sembilan kebutuhan fungsional, enam kebutuhan nonfungsional, asal-usul kebutuhan, dan batas yang tidak dikerjakan |
| `data_audit.md` | Audit dataset IGAR v3: jumlah baris, teks kembar, pembagian data, dan plafon label berisik |
| `design.md` | Rancangan modul web, kontrak direktori `web/model/`, alasan batas 1.000 ulasan, pesan galat, dan satu kali pemantauan dari awal sampai akhir |
| `textnorm.md` | Aturan praproses teks yang wajib sama di Python dan TypeScript, beserta cara membuktikannya |
| `evaluation.md` | Protokol evaluasi: metrik, pembagian data, bias dan temperature, bootstrap, tiga kelas reproduksibilitas, peta notebook, dan bukti di `reports/` |
| `deploy.md` | Cara menyebarkan aplikasi ke Vercel dan asumsi yang harus tetap berlaku |
| `expert_interview_guide.md` | Instrumen wawancara pakar: siapa yang diwawancarai, persiapan, dan daftar pertanyaan |
| `usability_test.md` | Instrumen uji pakai untuk NFR-06: empat tugas T1 sampai T4, lembar pengamat, penilaian aturan emas oleh peserta, dan rekap |
| `golden_rules.md` | Evaluasi antarmuka oleh tim pengembang dengan delapan aturan emas: penerapan, bukti skenario black-box, celah, dan lembar nilai tiap anggota |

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
| `diagrams/class_server.svg` dan `.png` | Class diagram sisi server: tiga route API, modul `lib/` yang dipanggilnya, dan bentuk datanya (`AppInfo`, `Page`, `RawReview`, `Prediction`) |
| `diagrams/class_browser.svg` dan `.png` | Class diagram sisi peramban: `LivePanel` dengan empat tampilan ulasan langsung, `live.ts`, serta `Analyzer` dan `BatchAnalyzer` |

Kode Suara Rakyat ditulis sebagai fungsi per modul, bukan kelas. Karena itu kedua class diagram
memakai stereotype: `«route»` untuk route API, `«utility»` untuk modul berisi fungsi, `«component»`
untuk komponen React, dan `«type»` untuk bentuk data. Satu-satunya kelas sungguhan adalah
`AppNotFound`, turunan `Error`. Setiap anggota dan panah sesuai dengan `export` dan `import` di
`web/`. Supaya gambar tetap terbaca, beberapa ketergantungan kecil tidak digambar: `fmt.ts` dan
`useWidth.ts` yang dipakai hampir semua komponen, `ChartTools.tsx`, pemakaian `wib.ts` oleh
`LiveTrend` dan `LiveList`, pemakaian `cap.ts` dan `wib.ts` oleh `live.ts`, serta panggilan
`Analyzer` ke `/api/predict` dan `BatchAnalyzer` ke `/api/predict-batch`.
