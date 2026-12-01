# Tes DISC – Profil Gaya Kerja

Sistem penilaian DISC satu halaman (`index.html`): peserta mengerjakan 24 soal forced-choice (paling sesuai / paling tidak), skor D/I/S/C dihitung otomatis, dan admin dapat merekap serta mengekspor hasil ke CSV.

## Skoring

- Tiap soal berisi 4 pernyataan, satu untuk tiap dimensi (D, I, S, C).
- Pilihan "paling sesuai" menambah skor **Most**, pilihan "paling tidak" menambah skor **Least**.
- Profil akhir = Most − Least per dimensi (rentang −24 s.d. +24). Gaya utama adalah dimensi dengan nilai tertinggi.

## Catatan

- Soal dan teks profil ditulis orisinal, belum divalidasi secara psikometri. Gunakan untuk refleksi dan diskusi tim, bukan satu-satunya dasar keputusan seleksi.
- Versi di repo ini adalah salinan dari halaman yang berjalan di Claude Artifacts. Penyimpanan hasil (`db`), identitas pengguna (`user`), dan unduhan CSV (`downloads`) memakai API runtime Claude Artifacts. Di luar platform itu, tes tetap bisa dikerjakan tetapi hasil tidak tersimpan dan dashboard admin tidak tampil.
