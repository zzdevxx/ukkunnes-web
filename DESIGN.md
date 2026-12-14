# DESIGN.md: Arah Desain UKK Unnes Web (v2, putih ungu)

## Pembacaan Desain

Situs resmi Unit Kerohanian Kristen Universitas Negeri Semarang untuk calon anggota, warga kampus, dan jemaat acara. Pemilik situs menentukan palet mengikuti logo UKK: **putih dan ungu**. Tema terang menjadi default, dengan toggle ke tema gelap ungu pekat yang tersimpan di perangkat pengunjung. Dial ENERGY 2 / RHYTHM 2 / MOTION 1. Palet ini sengaja berbeda dari proyek Menfess (midnight emas), yang tetap berjalan di jalur `/menfess` dengan identitas Natalnya sendiri.

## Palet (token semantik di `src/styles/global.css`)

Terang: latar `#FFFFFF`, tint `#F6F3FF`, permukaan `#FFFFFF`, teks `#2A1458`, redup `#5B4B8A`, aksen `#7C3AED`, aksen dalam `#5B21B6`, soft `#EDE9FE`.
Gelap: latar `#150E2E`, permukaan `#211747`, teks `#F3EFFF`, redup `#B9A8E8`, aksen `#A78BFA`.

Semua pasangan teks terukur lulus WCAG AA (redup terang 7.45:1, putih di atas aksen 5.70:1, redup gelap 8.67:1, aksen gelap 6.80:1).

## Tipografi

Plus Jakarta Sans untuk display dan body (display extrabold, tracking rapat). Cinzel hanya untuk wordmark UKK UNNES. Judul ditulis sebagai kalimat.

## Permukaan dan Bentuk

Panel solid dengan border 1px ungu transparan, radius panel 18px, tombol persegi radius 10px. Tanpa blur kaca, tanpa gradien permukaan. Pita Natal memakai ungu pekat tetap `#4C1D95` di kedua tema supaya kontras teks putihnya stabil.

## Konten

Profil, kegiatan (Ibadah Selasa, Komsel, Ibadah Perdana, Retreat tahunan, Perayaan Natal), dan media sosial diambil dari publikasi resmi UKK Unnes. Seksi video memuat embed YouTube dari kanal resmi `@ukkunnes` (video terpilih dari daftar unggahan kanal). Kredit developer `zzdree` (zzdree.my.id) tampil di footer.

## Keputusan yang Dicat dan Alasannya

- Toggle terang/gelap dengan ikon matahari/bulan dan `aria-pressed`, tersimpan di `localStorage`, mengikuti preferensi sistem pada kunjungan pertama.
- Hero rata tengah dengan satu CTA utama: pengunjung pertama langsung paham organisasi ini dan satu tindakan berikutnya (kirim pesan Natal).
- Video tertanam memakai `youtube-nocookie` dengan `loading="lazy"` dalam wadah `aspect-video` agar halaman tidak bergeser.
