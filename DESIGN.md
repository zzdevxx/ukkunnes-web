# DESIGN.md: Arah Desain UKK Unnes Web (v3, putih ungu pekat)

## Pembacaan Desain

Situs resmi Unit Kerohanian Kristen Universitas Negeri Semarang untuk calon anggota, warga kampus, dan jemaat acara. Halaman utama hidup di `/home` (root me-redirect permanen, sama seperti pola zzdree.my.id). Palet mengikuti warna resmi UKK dari AD/ART Pasal 17: **ungu melambangkan keagungan kerajaan Allah, putih melambangkan kekudusan dan kemurnian Allah**. Ungu yang dipakai adalah ungu pekat (violet), bukan ungu pink. Dial ENERGY 2 / RHYTHM 2 / MOTION 1. Berbeda dari proyek Menfess (midnight emas) yang tetap berjalan di jalur `/menfess`.

## Palet (token semantik di `src/styles/global.css`)

Terang: latar `#FFFFFF`, tint `#F6F3FF`, permukaan `#FFFFFF`, teks `#2A1458`, redup `#5B4B8A`, aksen `#6D28D9`, aksen dalam `#4C1D95`, soft `#EDE9FE`.
Gelap: latar abu gelap murni `#121212`, tint `#171717`, permukaan `#1C1C1C` dan `#262626`, teks `#F5F5F5`, redup `#A3A3A3`, aksen `#A78BFA`, garis putih 12 persen.

Toggle terang/gelap memakai `data-theme` di elemen html, tersimpan di `localStorage`, dan mengikuti `prefers-color-scheme` pada kunjungan pertama. Semua pasangan teks terukur lulus WCAG AA di kedua tema.

## Tipografi

Plus Jakarta Sans untuk display dan body (display extrabold, tracking rapat). Cinzel hanya untuk wordmark UKK UNNES. Judul ditulis sebagai kalimat.

## Permukaan, Kaca, dan Glow (dosis antislop)

- Blur kaca hanya pada header lengket (satu elemen, untuk keterbacaan navigasi di atas latar bintang).
- Glow hanya pada CTA utama (`.btn-primary`, bayangan ungu lembut) dan radial sangat halus di puncak halaman.
- Panel solid dengan border 1px, radius panel 18px, tombol persegi radius 10px, chip dan lingkaran hanya untuk ikon. Tanpa gradien permukaan, tanpa bayangan besar lain.

## Gerak

Reveal sekali per seksi saat terlihat (IntersectionObserver, transisi 0.6 detik), bintang berkelap lambat, dan hover singkat pada tombol. Semua dimatikan pada `prefers-reduced-motion`. Tidak ada animasi berulang lain.

## Konten

Profil, visi, misi (Bersatu, Melayani, Bersaksi), tujuan, lambang, dan kepanitiaan diambil dari Anggaran Dasar/Anggaran Rumah Tangga UKK Unnes (disahkan 28 Februari 2026). Kegiatan rutin (Ibadah Selasa, Komsel) dari buletin resmi. Media sosial dan video tertanam dari kanal resmi `@ukkunnes`. Kredit developer `zzdree` (zzdree.my.id) tampil di footer.

## Keputusan yang Dicat dan Alasannya

- `/home` sebagai halaman utama dengan redirect permanen dari root: pola yang sama dengan situs pribadi pengembang, konsisten untuk pengunjung yang mengetik alamat pendek.
- Video memakai facade thumbnail: halaman tetap ringan, iframe YouTube nocookie baru dimuat saat pengunjung mengklik.
- Pita Natal memakai ungu pekat tetap di kedua tema agar kontras teks putihnya stabil.
