# UKK UNNES Web

Situs resmi Unit Kerohanian Kristen Universitas Negeri Semarang di `https://ukkunnes.my.id`. Landing page statis (Astro + Cloudflare Worker) yang juga menjadi rumah untuk Menfess Natal di `/menfess`.

## Pengembangan

```bash
npm install
npm run dev        # Astro dev server
npm run build      # build statis ke dist/client
npm test           # test worker proxy menfess
npm run deploy     # astro build + wrangler deploy
```

Situs memakai palet indigo-putih dari logo resmi UKK dengan toggle tema terang/gelap (tersimpan di perangkat pengunjung) dan seksi video pilihan dari kanal YouTube resmi `@ukkunnes`. Footer mencantumkan kredit developer: [zzdree](https://zzdree.my.id).

## Arsitektur

- Output Astro statis disajikan Worker Cloudflare (`src/worker.ts`, binding ASSETS).
- Jalur `/menfess` dan `/menfess/*` diproksi oleh worker yang sama ke aplikasi Menfess (`in26-menfess.zzdree.workers.dev`, dibangun dengan basePath `/menfess`). Cookie root ditulis ulang menjadi `Path=/menfess`.
- Domain `ukkunnes.my.id` diikat sebagai custom domain Worker. Menfess tetap berjalan di Neon PostgreSQL (gratis) dan Worker Cloudflare (gratis).

## Sumber konten

Nama, kedudukan sebagai UKM tingkat universitas, sekretariat Gedung UKM lantai 2, kegiatan rutin (Ibadah Selasa, Komsel), kegiatan besar (Ibadah Perdana, Retreat, Perayaan Natal), dan kanal resmi (Instagram `@ukkunnes`, TikTok `@ukk_unnes`, YouTube `UKK UNNES OFFICIAL`, Facebook Group `UKK UNNES OFFICIAL`) diambil dari publikasi resmi UKK UNNES pada Desember 2026.

Lihat `DESIGN.md` untuk arah desain dan `anti-slop/` untuk catatan audit desain.
