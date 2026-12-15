# Batas Repository Frontend-First dengan Persistensi Lokal

InventoriKu dibangun terlebih dahulu sebagai Single-Page Application (React + Vite + TypeScript) dengan penyimpanan lokal (`localStorage`) dan data contoh awal, tetapi seluruh pembacaan dan penulisan state dipisahkan di balik kontrak repository (`InventoryRepository`). Pilihan ini memungkinkan pengembangan cepat per halaman sidebar tanpa beban infrastruktur backend di tahap awal, sementara migrasi ke REST API atau database di masa depan cukup mengganti implementasi repository tanpa mengubah logika domain maupun komponen UI.

## Considered Options

- **Full-stack lokal (Bun API + SQLite sejak awal)**: Menambah kompleksitas setup proses server ganda dan migrasi skema sebelum seluruh layar dan alur sidebar selesai disepakati.
- **Full-stack cloud (Supabase/Postgres + Auth)**: Membutuhkan provisi akun, kredensial, dan desain otorisasi penuh sebelum validasi antarmuka inti selesai.

## Consequences

- Data tersimpan per browser dan dapat direset ke dataset demo kapan saja lewat menu profil di header.
- Seluruh aturan bisnis (valuasi, validasi stok negatif, mutasi otomatis dari penjualan) harus hidup sebagai fungsi domain murni agar mudah dipindahkan atau dibagikan ke server nantinya.
