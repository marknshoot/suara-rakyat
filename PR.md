# PR-13 Record the class feedback and the v2 scope

## 1. Judul
`docs: record the class feedback and the v2 scope`

## 2. Yang ditambahkan
Dokumen kebutuhan naik dari versi 1 ke versi 2 dan mendapat bagian riwayat versi yang memisahkan apa yang sudah jalan di versi 1 dari yang baru. Kebutuhan fungsional berubah di depan: pengguna memilih aplikasi dari daftar nama atau menempelkan paket maupun tautan Play Store, menentukan rentang tanggal mulai dan akhir, lalu aplikasi mengambil ulasan halaman per halaman dan berhenti pada 1.000 ulasan. Kebutuhan nonfungsional dapat butir baru soal selesainya satu permintaan di dalam batas fungsi serverless, dan butir uji pakai memakai empat tugas T1-T4, bukan ukuran kuesioner. Ada juga bagian "Yang tidak dilakukan": tanpa akun, tanpa riwayat pencarian, tanpa menebak nada ulasan yang tidak punya kata dikenali, dan batas 1.000 ulasan disebut di antarmuka.

## 3. Kenapa
Umpan balik kelas menunjukkan versi 1 berhenti pada contoh yang dibawa repositori, sehingga pengelola tidak bisa memeriksa aplikasinya sendiri. Dokumen ini mencatat perubahan lingkup beserta asalnya sebelum kodenya ditulis, supaya keputusan tidak hilang dan hanya pengambilan ulasan yang berubah pada alur kerja pengguna. Bagian "Yang tidak dilakukan" dipakai sebagai pagar lingkup untuk langkah berikutnya.

## 4. Cara memeriksa
1. `cd web && npm ci && npm run build`
2. `cd .. && python3 -c 'import re;t=open("docs/requirements.md").read();print(re.findall(r"(?:F|NF)R-\d+",t))'`
3. `python3 -c 'print([l.strip() for l in open("docs/requirements.md") if l.strip().startswith("#")])'`

## 5. Berkas

M	docs/requirements.md

## 6. Batasan
Perubahannya hanya dokumen: rute pengambilan ulasan dan panelnya menyusul. Wawancara pakar dan uji pakai belum dijalankan, jadi dokumen ini memuat rencana validasinya, bukan hasilnya.
