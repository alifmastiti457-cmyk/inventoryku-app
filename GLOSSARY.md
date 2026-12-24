# InventoriKu

Konteks manajemen persediaan gudang tunggal untuk mencatat barang masuk dari pemasok, distribusi barang keluar ke toko internal, menghitung nilai persediaan, dan memantau stok yang menipis — dikelola terpusat oleh Admin Gudang tanpa fitur penjualan/POS.

## Language

**Produk**:
Barang persediaan tunggal yang dikelola di gudang InventoriKu, diidentifikasi secara unik oleh **SKU**, dengan catatan jumlah stok saat ini, **Harga Modal Rata-Rata**, dan **Batas Stok Minimum**.
_Avoid_: Item, barang, katalog

**SKU**:
Kode identitas alfanumerik unik yang membedakan satu **Produk** dari produk lainnya di gudang.
_Avoid_: Kode barang, ID produk

**Harga Modal Rata-Rata**:
Biaya per unit dari suatu **Produk** dalam mata uang IDR yang dihitung ulang menggunakan metode rata-rata tertimbang setiap kali terjadi **Barang Masuk** dengan harga beli baru.
_Avoid_: Harga modal statis, harga pokok tetap, harga jual

**Nilai Persediaan**:
Total nilai finansial seluruh stok di gudang pada saat ini, dihitung dari penjumlahan hasil kali stok tiap **Produk** dengan **Harga Modal Rata-Rata** masing-masing dalam mata uang IDR.
_Avoid_: Omzet, nilai jual stok, total aset

**Mutasi Stok**:
Catatan permanen yang tidak dapat diubah maupun dihapus atas setiap penambahan atau pengurangan unit **Produk** di gudang, mencakup waktu, alasan, harga modal satuan saat kejadian, dan saldo stok sesudahnya.
_Avoid_: Log edit, riwayat transaksi umum

**Barang Masuk**:
Jenis **Mutasi Stok** yang menambah jumlah unit suatu **Produk**, seperti pembelian dari pemasok, retur dari toko, atau penyesuaian naik.
_Avoid_: Stock in, restok saja

**Barang Keluar**:
Jenis **Mutasi Stok** yang mengurangi jumlah unit suatu **Produk**, baik karena **Distribusi ke Toko** maupun sebab lain seperti rusak, hilang, retur ke pemasok, atau penyesuaian turun.
_Avoid_: Stock out, penjualan, transaksi kasir

**Distribusi ke Toko**:
Pengeluaran stok dari gudang utama untuk diserahkan ke toko internal tanpa transaksi penjualan kepada pihak luar.
_Avoid_: Penjualan, kasir, point of sale, invoice

**Batas Stok Minimum**:
Ambang jumlah unit terendah yang ditetapkan secara khusus untuk masing-masing **Produk** sebagai penanda kapan pengadaan ulang harus dilakukan.
_Avoid_: Ambang global, safety stock standar

**Peringatan Stok Menipis**:
Status perhatian otomatis bagi **Produk** yang jumlah stoknya berada pada atau di bawah **Batas Stok Minimum** (`Menipis`) ataupun sudah mencapai nol (`Habis`).
_Avoid_: Low stock alert, notifikasi kosong

**Status Stok**:
Klasifikasi kondisi ketersediaan suatu **Produk** pada daftar persediaan berdasarkan perbandingan jumlah stok terhadap **Batas Stok Minimum**: `Aman` (di atas batas minimum), `Menipis` (di bawah atau sama dengan batas minimum dan lebih dari nol), atau `Habis` (nol).
_Avoid_: Kondisi barang, level stok
