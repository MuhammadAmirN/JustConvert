# Situs Alat File (Astro + Tailwind)

## Menjalankan
Butuh Node.js 22.12 atau lebih baru.

    npm install
    npm run dev      # buka http://localhost:4321
    npm run build    # hasil di folder dist/

## Yang perlu diganti
- `src/data/site.ts`: nama situs dan email
- `astro.config.mjs`: domain

## Sudah jadi
JPG/PNG ke PDF, Gabung PDF, Pisah PDF, Kompres PDF, Kompres Foto.
Alat lain tampil sebagai "Segera".

## Menambah alat
1. Buat `src/pages/nama-alat.astro` (contek `gabung-pdf.astro`)
2. Tambahkan `slug: "nama-alat"` di `src/data/tools.ts`

## Deploy ke Cloudflare Pages
Build command: `npm run build`, output directory: `dist`.

## Sebelum pasang iklan
Lengkapi Kebijakan Privasi sesuai layanan iklan/analitik yang benar-benar dipakai.
