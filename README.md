# InventoriKu

Aplikasi web manajemen persediaan gudang tunggal untuk pencatatan barang masuk dan keluar, pembaruan stok otomatis saat terjadi penjualan, perhitungan nilai persediaan (_Moving Average_), serta peringatan stok menipis.

## Stack & Standar

- **Runtime & Package Manager**: [Bun](https://bun.sh)
- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS v4 + Recharts + Lucide Icons
- **Tipografi**: [Satoshi](https://www.fontshare.com/fonts/satoshi)
- **Lint & Format**: [Ultracite](https://www.ultracite.ai) + Biome
- **E2E Testing**: `agent-browser`

## Dokumentasi Domain & Arsitektur

- Kamus istilah domain: [GLOSSARY.md](./GLOSSARY.md)
- Keputusan arsitektur (ADR):
  - [0001 — Batas Repository Frontend-First](./docs/adr/0001-frontend-first-repository-boundary.md)
  - [0002 — Valuasi Moving Average](./docs/adr/0002-moving-average-valuation.md)
  - [0003 — Ledger Append-Only & Anti-Stok-Negatif](./docs/adr/0003-append-only-stock-ledger.md)

## Perintah Utama

```bash
bun install        # Instal dependensi
bun run dev        # Jalankan server pengembangan
bun test           # Jalankan unit test logika domain
bun run check      # Cek standar Ultracite + Biome
bun run fix        # Perbaiki format & lint otomatis
bun run build      # Typecheck + production build
```
