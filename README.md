# Dashboard IPM Indonesia 2025–2026

> Dashboard interaktif yang membandingkan Indeks Pembangunan Manusia (IPM) 38 provinsi Indonesia tahun 2025 dan 2026, dengan data dari BPS.

🌐 Demo: https://ipm-dashboard-vercel-fawn.vercel.app/

## Isi Dashboard

- Chart 1: Peringkat IPM (bar) — IPM tiap provinsi pada tahun yang dipilih
- Chart 2: Kenaikan 2025 ke 2026 (bar) — perubahan IPM tiap provinsi
- Chart 3: Jarak tertinggi dan terendah (line) — provinsi tertinggi, Indonesia, dan terendah
- Chart 4: Kategori IPM (doughnut) — jumlah provinsi per kategori
- Chart 5: Titik awal dan kenaikan (scatter) — IPM 2025 terhadap kenaikannya
- Tambahan: peta kotak provinsi, panel rincian, dan tabel data
- Fitur interaktif: tooltip, pilihan tahun, filter wilayah, klik provinsi, pencarian, urut tabel, unduh CSV
- Animasi: entrance Chart.js, fade-in CSS, efek saat disorot

## Sumber Data

- Nama dataset: Indeks Pembangunan Manusia (IPM) menurut Provinsi, 2025 dan 2026
- URL sumber:
    -   **IPM 2025**
        -   Publikasi BPS:
            https://www.bps.go.id/publication/2026/04/24/f96755ab0e48765d028c0462/indeks-pembangunan-manusia-2025.html
    -   **IPM 2026**
        -   Rilis BPS:
            https://www.bps.go.id/id/pressrelease/2026/11/05/171255/indeks-pembangunan-manusia-ipm-indonesia-tahun-2026-mencapai-76-59-meningkat-0-69-poin-dibandingkan-tahun-sebelumnya-yang-sebesar-75-90.html
    -   **Tabel Statistik BPS:**
        https://www.bps.go.id/id/statistics-table/3/V25GaFNHaExaMnhITm1sWmRrUlJZelJzYUc1SGR6MDkjMyMwMDAw/indeks-pembangunan-manusia-menurut-provinsi.html

## Cara Jalankan di Lokal

Buka folder proyek di VS Code, lalu klik **Go Live** (Live Server).
Jangan membuka `index.html` dengan double click, karena file CSV tidak akan terbaca.

## Teknologi

- Chart.js (visualisasi)
- HTML + CSS + JavaScript
- Vercel (deployment)

## Anggota

- Dimas Bagus Firmansyah (2311102002)
- Erwin Rivaldo Silaban (2311102248)
- D'sharlendita Febianda Aurelia (2311102069)
- Zefanya Brana Tertius Tarigan (2311102028)
