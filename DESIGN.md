# DESIGN.md: Arah Desain UKK Unnes Web

## Pembacaan Desain

Situs resmi Unit Kerohanian Kristen Universitas Negeri Semarang untuk calon anggota, warga kampus, dan jemaat acara. Bahasa visual editorial yang tenang: tinta midnight, serif seremonial secukupnya, garis emas tipis, komposisi rata kiri. Dial ENERGY 2 / RHYTHM 2 / MOTION 1. Konsisten dengan proyek Menfess (`in26-menfess`) karena keduanya satu keluarga acara.

## Palet (token di `src/styles/global.css`)

| Token | Nilai | Peran |
|---|---|---|
| ink | `#101736` | Latar halaman |
| deep | `#0C1229` | Panel brand lebih gelap |
| panel | `#1B244B` | Permukaan kartu datar |
| royal | `#4154A0` | Hover dan aksen sekunder |
| periwinkle | `#7084D9` | Teks sekunder |
| ice | `#D6E5E5` | Teks utama |
| gold | `#D8CE73` | Aksen, garis, CTA |
| starlight | `#F5F1AD` | Judul dan angka penting |

## Tipografi

Cinzel hanya untuk judul besar. Plus Jakarta Sans untuk semua teks UI dan body. Judul ditulis sebagai kalimat, bukan kapital semua.

## Permukaan dan Bentuk

Panel datar solid `#1B244B` dengan border 1px, radius panel 18px, tombol persegi radius 10px (`.btn-gold` untuk CTA emas). Tanpa blur kaca, tanpa gradien permukaan, tanpa bayangan besar. Latar: tinta datar dengan satu radial halus di atas dan titik bintang datar.

## Konten

Hanya fakta terverifikasi. Sumber: bio Instagram resmi `@ukkunnes`, Buletin UKK (Ibadah Selasa, Komsel, kegiatan besar Natal/Retreat/Ibadah Perdana), dan press release Panitia Natal UKK Unnes 2026. Tidak ada statistik karangan, testimoni palsu, atau foto orang yang tidak jelas lisensinya. Kanal media sosial dilink langsung ke profil resmi.

## Keputusan yang Dicat dan Alasannya

- Halaman satu layar dengan anchor (Tentang, Kegiatan, Natal, Media): pengunjung cukup satu guliran untuk mengenal dan terhubung.
- CTA emas mengarah ke `/menfess/send`: integrasi utama situs ini adalah pintu masuk Menfess Natal.
- Baris editorial untuk kegiatan dan media sosial: daftar yang bisa dipindai lebih jujur daripada grid kartu seragam.
