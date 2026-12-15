# Ledger Mutasi Stok Bersifat Append-Only dan Anti-Stok-Negatif

Seluruh perubahan stok di InventoriKu dicatat sebagai **Mutasi Stok** yang bersifat _append-only_ (tidak dapat diedit atau dihapus setelah tercatat) dan setiap **Barang Keluar** maupun **Penjualan** yang membuat saldo stok turun di bawah nol ditolak oleh aturan domain. Jika terjadi kesalahan pencatatan, koreksi harus dilakukan dengan membuat mutasi penyesuaian balik yang eksplisit agar jejak audit dan perhitungan **Harga Modal Rata-Rata** tetap utuh.

## Considered Options

- **Mutasi dapat diedit/dihapus langsung**: Berisiko merusak konsistensi saldo berjalan dan memaksa perhitungan ulang historis _moving average_ untuk seluruh transaksi setelahnya.
- **Mengizinkan stok negatif**: Menyembunyikan selisih stok fisik dan membuat perhitungan **Nilai Persediaan** menjadi rancu atau negatif.

## Consequences

- UI tidak menyediakan tombol edit atau hapus pada baris log mutasi.
- Form transaksi keluar dan penjualan harus memvalidasi ketersediaan stok secara langsung dan memberi pesan kesalahan yang jelas saat jumlah melebihi stok tersisa.
