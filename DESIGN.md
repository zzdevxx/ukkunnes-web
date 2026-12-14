# DESIGN.md: Arah Desain UKK UNNES Web (v4, palet logo)

## Pembacaan Desain

Reading this as: situs resmi unit kerohanian kampus untuk calon anggota, warga kampus, dan jemaat acara, dengan bahasa editorial yang tenang dan reverential dari ungu indigo logo UKK, dial **ENERGY 2 / RHYTHM 2 / MOTION 2**.

Situs resmi Unit Kerohanian Kristen Universitas Negeri Semarang. Halaman utama hidup di `/home` (root me-redirect permanen, sama seperti pola zzdree.my.id). Palet diturunkan langsung dari logo resmi UKK (`public/ukk-logo.png`, sumber `D:\ANDREAS\UKK.png`): **indigo `#252958` dan putih**. AD/ART Pasal 17 menjelaskan maknanya: ungu melambangkan keagungan kerajaan Allah, putih melambangkan kekudusan dan kemurnian Allah. Karena logo hanya punya satu hue, skala dibuat monokromatik di sekitarnya, bukan pelangi aksen.

## Palet (token semantik di `src/styles/global.css`)

Terang: latar `#FFFFFF`, tint `#F5F5FA`, permukaan `#FFFFFF`, teks `#191B3D`, redup `#5A5C7A`, aksen `#252958` (warna logo), aksen dalam `#191B3D`, soft `#E6E6F2`, pita brand `#252958`.

Gelap: latar abu gelap murni `#121212`, tint `#171717`, permukaan `#1C1C1C` dan `#262626`, teks `#F5F5F5`, redup `#A3A3A3`, aksen lavender-indigo `#B9BBE3`, aksen dalam `#D6D7F0`, pita brand `#2B2F5E`, garis putih 12 persen.

Rasio kontras yang diukur dengan checker antislop-human: teks terang 16.59:1, redup terang 6.47:1, putih di aksen 13.67:1, teks gelap 17.18:1, redup gelap 7.43:1, aksen gelap 10.06:1, teks gelap di aksen terang 8.91:1. Semua lulus WCAG AA.

Toggle terang/gelap memakai `data-theme` di elemen html, tersimpan di `localStorage`, dan mengikuti `prefers-color-scheme` pada kunjungan pertama. Ikon memakai token `on-accent`, bukan putih paksa, supaya kontras tetap lulus di kedua tema.

## Tipografi

Plus Jakarta Sans untuk display dan body (display extrabold, tracking rapat). Cinzel hanya untuk wordmark UKK UNNES, sejalan dengan huruf kapital berjarak pada logo. Label seksi memakai huruf kapital berjarak karena mengutip huruf UNNES/SEMARANG di logo, bukan gaya default. Judul ditulis sebagai kalimat.

## Permukaan, Kaca, dan Glow (dosis antislop)

- Blur kaca hanya pada header lengket, satu elemen, untuk keterbacaan navigasi saat konten lewat di bawahnya.
- Glow hanya pada CTA utama (`.btn-primary`, bayangan indigo lembut). Tidak ada radial glow latar, tidak ada bintang dekoratif.
- Panel solid dengan border 1px, radius panel 18px, media video 16px dan 12px, tombol persegi radius 10px, lingkaran hanya untuk tombol putar ikon. Tanpa gradien permukaan, tanpa bayangan besar lain.

## Gerak

Reveal sekali per seksi saat terlihat (IntersectionObserver, transisi 0.6 detik, translate 14px), dengan jeda bertahap 70 sampai 270 ms pada judul hero, kartu misi, dan thumbnail video agar urutan baca terasa. Hover singkat pada tombol, tautan nav (garis bawah yang tumbuh), baris media sosial, dan thumbnail video (zoom 3 persen). Progress bar tipis di atas halaman menunjukkan posisi baca, diperbarui lewat requestAnimationFrame dengan listener pasif. Semua transform dan transisi dimatikan pada `prefers-reduced-motion`. Tidak ada animasi berulang.

## Kapitalisasi nama

Nama unit ditulis `UKK UNNES`, selalu kapital penuh, atau lengkapnya `Universitas Negeri Semarang`. Tidak pernah `Unnes` atau `unnes` di teks tampilan. Domain dan handle resmi tetap huruf kecil (`ukkunnes.my.id`, `@ukkunnes`).

## Konten

Profil, visi, misi (Bersatu, Melayani, Bersaksi), tujuan, lambang, dan kepanitiaan diambil dari Anggaran Dasar/Anggaran Rumah Tangga UKK UNNES (disahkan 28 Februari 2026). Kegiatan rutin (Ibadah Selasa, Komsel) dari buletin resmi. Media sosial dan video tertanam dari kanal resmi `@ukkunnes`. Kredit developer `zzdree` (zzdree.my.id) tampil di footer. Logo resmi dari pemilik dipasang di header dan dipakai sebagai favicon serta apple-touch-icon.

## Keputusan yang Dicatat dan Alasannya

- `/home` sebagai halaman utama dengan redirect permanen dari root: pola yang sama dengan situs pribadi pengembang, konsisten untuk pengunjung yang mengetik alamat pendek.
- Warna diambil dari logo, bukan dikarang: identitas UKK harus terasa sejak layar pertama, dan AD/ART sudah memberi makna pada ungu dan putih.
- Skala monokromatik: satu hue dari logo dipakai untuk seluruh hierarki, sehingga aksen tetap bermakna dan halaman tidak jatuh ke gradien biru-ungu generik.
- Video memakai facade thumbnail: halaman tetap ringan, iframe YouTube nocookie baru dimuat saat pengunjung mengklik.
- Pita Natal memakai indigo brand tetap di kedua tema agar kontras teks putihnya stabil.
- Bintang berkedip dan radial glow latar dibuang: keduanya dekorasi berulang tanpa tujuan UX, gagal uji purpose antislop dan menambah biaya render.
