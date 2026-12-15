# Lazarus Dev

Studio website portofolio dan usaha. [Katalog](https://azrielchoerulhakim.github.io/lazarusdev/)

- index.html — pilihan karya, CV dan usaha, tujuh desain, harga dan cara pesan. JavaScript membuka satu demo lokal dalam dialog. Tanpa JavaScript tautan katalog menuju situs resmi.
- assets/studio/showroom.js — pemilihan desain, pratinjau sampul lokal dan berbagi. Foto tidak dikirim dan object URL dicabut saat ditutup.
- layanan.html — perbandingan paket, kalkulator, ketentuan dan draf WhatsApp. Pesan tidak dikirim otomatis.
- roti-sore/ — toko fiktif. Fitur interaktif merupakan tambahan.
- desain/ dan bagikan/ — demo dan halaman berbagi. Nama, deskripsi, poster dan URL disinkronkan oleh scripts/commercial-catalogue.mjs.

## Development

Run `npm ci`, `npm run dev`, `npm run check`, `npm run build` and `npm run preview`. The static build excludes archived WebGL and scene assets. Keep legacy service redirects, shared URLs, brand files and the pricing matrix intact.
