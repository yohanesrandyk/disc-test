# Tes DISC – Profil Gaya Kerja

Sistem penilaian DISC satu halaman (`index.html`, tanpa build). Peserta mengerjakan 24 soal forced-choice (paling sesuai / paling tidak), skor D/I/S/C dihitung otomatis, hasil disimpan ke Google Sheets, dan admin dapat merekap serta mengekspor hasil ke CSV.

## Skoring

- Tiap soal berisi 4 pernyataan, satu untuk tiap dimensi (D, I, S, C).
- "Paling sesuai" menambah skor **Most**, "paling tidak" menambah skor **Least**.
- Profil akhir = Most − Least per dimensi (−24 s.d. +24). Gaya utama = dimensi tertinggi; gaya pendukung = tertinggi kedua bila nilainya positif.
- Soal dan teks profil orisinal dan belum divalidasi secara psikometri. Gunakan untuk refleksi dan diskusi tim, bukan satu-satunya dasar keputusan seleksi.

## Pasang penyimpanan (Google Sheets)

1. Buat Google Spreadsheet baru. Buka **Extensions > Apps Script**, hapus isi default, tempel isi `apps-script/Code.gs`, lalu simpan.
2. Buka **Project Settings > Script properties**, tambah properti `ADMIN_KEY` dengan nilai kunci rahasia pilihan Anda.
3. **Deploy > New deployment > Web app**: *Execute as* = Me, *Who has access* = Anyone. Setujui izin akses, lalu salin URL Web App (berakhiran `/exec`).
4. Di `index.html`, isi `const ENDPOINT='...';` dengan URL tersebut, lalu commit dan push. Setiap kali `Code.gs` diubah, buat **New deployment** (atau Manage deployments > edit versi) agar perubahan berlaku.

Data masuk ke sheet `Hasil` (satu baris per pengiriman; peserta yang mengulang tes menambah baris baru).

## Dashboard admin

Buka `https://<user>.github.io/disc-test/#admin`, masukkan `ADMIN_KEY`. Dashboard menampilkan rekap, filter, detail per peserta, dan unduh/salin CSV. Kunci hanya disimpan di memori halaman dan tidak ada di repo. Menghapus data dilakukan langsung di Google Sheets.

## Catatan keamanan

- URL Web App bersifat publik: siapa pun yang mengetahuinya bisa mengirim data. Script memvalidasi format jawaban dan menghitung ulang skor di sisi server, tetapi tidak membatasi jumlah kiriman.
- Hasil berisi data pribadi (nama, email, divisi). Batasi akses ke spreadsheet hanya untuk pengelola tes.
