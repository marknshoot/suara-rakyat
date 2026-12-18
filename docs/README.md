# Dokumen dan diagram

Direktori ini menyimpan delapan dokumen projek, enam gambar, dan berkas indeks ini.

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
| `golden_rules.md` | Evaluasi antarmuka oleh tim pengembang dengan delapan aturan emas: penerapan, bukti skenario black-box, celah, dan lembar nilai tiap anggota |

## Diagram

Semua gambar berwarna hitam di atas latar transparan, tanpa teks penjelas di dalam gambar, supaya
bisa ditempel di laporan mana pun tanpa mengubah gaya. Setiap gambar tersedia sebagai `.svg` dan
`.png`.

| Berkas | Isi |
|---|---|
| `diagrams/use_case.svg` dan `.png` | Use case dashboard utama: pengelola layanan, enam use case utama, dan dua relasi `«include»` (`Ambil ulasan` dan `Analisis sentimen`) |
| `diagrams/activity.svg` dan `.png` | Alur pemantauan satu aplikasi dalam dua swimlane (`Pengelola / Dashboard (Browser)` dan `Server (API /api/reviews)`): pilih aplikasi dan tanggal, ambil per halaman (150 ulasan), validasi, filter tanggal & sensor PII, prediksi Linear SVM, loop hingga batas 1.000, dan opsi unduh CSV |
| `diagrams/sequence.svg` dan `.png` | Urutan interaksi antara pengelola, dashboard (browser), `API /api/reviews`, dan Google Play dengan blok `loop` (pengambilan per halaman) dan `opt` (unduh CSV) |
| `diagrams/research_framework.svg` dan `.png` | Kerangka penelitian dari identifikasi masalah, split MD5, iterasi validation, evaluasi test (1×), implementasi web, pengujian (Black-box, 8 Golden Rules, Wawancara Expert), sampai simpulan |
| `diagrams/preprocessing_flow.svg` dan `.png` | Alur praproses teks, ekstraksi fitur paralel TF-IDF kata (1-2 gram) & karakter (2-5 gram), Linear SVM, serta bias shift & temperature scaling sampai label |
| `diagrams/waterfall.svg` dan `.png` | Enam tahap Waterfall dan umpan balik dari pemeliharaan ke analisis kebutuhan |

Kode `web/` ditulis dengan pendekatan modular/fungsional TypeScript dan React function components
(bukan arsitektur OOP berbasis kelas), sehingga struktur modul dan kontrak API didokumentasikan
langsung di `docs/design.md` tanpa class diagram terpisah.
