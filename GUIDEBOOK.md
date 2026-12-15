# Buku Panduan Pengguna — InventoriKu

**InventoriKu** adalah aplikasi web manajemen persediaan untuk mencatat barang masuk/keluar, penjualan yang otomatis memotong stok, perhitungan nilai persediaan metode **Biaya Rata-Rata Tertimbang (_Moving Average_)**, peringatan stok menipis, scan barcode/QR, ekspor Excel & PDF, serta kirim cepat ke WhatsApp.

---

## 1. Cara Mengakses Aplikasi

- **Link Online Utama (Cloudflare, 24 jam)**: https://inventoryku-app.wni.workers.dev
- **Link Cadangan (GitHub Pages)**: https://alifmastiti457-cmyk.github.io/inventoryku-app/
- **Mode Offline (File Tunggal)**: buka file `InventoriKu.html` langsung di Chrome/Safari pada HP atau laptop tanpa perlu internet/server.

> **Tips HP:** Di Chrome Android atau Safari iPhone, pilih menu **Tambahkan ke Layar Utama (_Add to Home Screen_)** agar InventoriKu tampil seperti aplikasi native di HP.

---

## 2. Login & Hak Akses (Admin vs Kasir)

Saat pertama kali membuka aplikasi, akan muncul animasi **Loading Page** diikuti **Halaman Login**. Tersedia 2 tingkat hak akses:

| Fitur / Menu                            | Admin (`admin` / `inventoriku123`) |      Kasir (`kasir` / `kasir123`)      |
| :-------------------------------------- | :--------------------------------: | :------------------------------------: |
| Dashboard (Stok, Masuk, Keluar, Grafik) |               Penuh                |      Ringkas (tanpa Nilai Modal)       |
| Daftar Stok & Foto Produk               |    Lihat, Tambah, Kurang, Hapus    |     Hanya Lihat Stok & Harga Jual      |
| Pencatatan Transaksi (Mutasi Gudang)    |                Bisa                |              Tersembunyi               |
| Laporan & Ekspor PDF / Excel            |                Bisa                |              Tersembunyi               |
| Penjualan (Catat Nota & Struk WA)       |    Penuh (termasuk HPP & Laba)     | Catat Nota & Struk WA (tanpa HPP/Laba) |
| Peringatan Stok & Restok Massal         |                Bisa                |              Tersembunyi               |
| Pengaturan, Backup JSON & Reset ke 0    |                Bisa                |              Tersembunyi               |

- Pada layar login tersedia tombol **Isi Admin** dan **Isi Kasir** untuk masuk cepat.
- Untuk berganti akun, klik **Profil di kanan atas → Keluar (Ganti Akun)**.

---

## 3. Panduan 7 Halaman Utama

### A. Dashboard

Menampilkan ringkasan kondisi gudang secara _real-time_:

- **4 Kartu KPI**: Total Stok (unit), Nilai Persediaan (Moving Average, khusus Admin), Barang Masuk, dan Barang Keluar.
- **Grafik Tren Pergerakan Stok Harian**: perbandingan unit barang masuk dan keluar per hari sesuai filter tanggal (`7 Hari`, `30 Hari`, `90 Hari`, atau rentang kustom).
- **Monitor Stok Kritis**: daftar cepat produk **Habis** dan **Menipis** lengkap dengan tombol **+ Restok**.
- **Log Mutasi Barang Masuk & Keluar**: catatan permanen (_append-only_) seluruh perubahan stok.

### B. Daftar Stok

Mengelola katalog 30 SKU produk sembako & kebutuhan harian (lengkap dengan foto produk):

- Gunakan kolom pencarian, filter kategori, dan filter status (**Semua / Aman / Menipis / Habis**).
- Di laptop tampil sebagai tabel 7 kolom; di HP otomatis berubah menjadi **kartu tumpuk vertikal** agar nyaman tanpa geser layar ke samping.
- **Aksi Cepat (Admin)**: **+ Tambah** (catat barang masuk), **− Kurang** (catat barang keluar), **Hapus**, **Tambah Produk Baru** (bisa menempel URL foto produk), dan **Ekspor Excel**.

### C. Pencatatan Transaksi _(Admin)_

Formulir khusus untuk mencatat **Barang Masuk** (pembelian pemasok, retur pelanggan, penyesuaian naik) dan **Barang Keluar** (penjualan, rusak, hilang, retur pemasok, penyesuaian turun).

- Setiap **Barang Masuk** otomatis menghitung ulang HPP _Moving Average_.
- Sistem mencegah stok menjadi negatif jika jumlah keluar melebihi saldo tersedia.

### D. Laporan _(Admin)_

- Filter periode analisis (`7 Hari`, `30 Hari`, `90 Hari`, atau rentang tanggal bebas).
- Menampilkan Total Nilai Aset, Total SKU Aktif, Rasio Stok Aman vs Kritis, dan grafik komposisi nilai per kategori/gudang.
- Klik **Ekspor Laporan** untuk mengunduh **PDF (.pdf)** siap cetak atau **Excel (.xlsx)**.

### E. Penjualan _(Admin & Kasir)_

- Klik **Catat Penjualan Baru** untuk membuat nota penjualan — stok gudang langsung terpotong otomatis.
- Klik **Lihat Detail** pada nota untuk melihat daftar item, total pembayaran, estimasi laba kotor _(Admin)_, serta tombol **Kirim Struk ke WA**.

### F. Peringatan Stok _(Admin)_

- Memantau seluruh SKU berstatus **Habis** dan **Menipis**.
- Klik kolom **Batas Minimum** untuk mengubah ambang batas peringatan tiap produk secara langsung.
- Centang beberapa produk lalu klik **Restok Terpilih** untuk restok massal dalam satu klik, atau klik **Kirim ke WhatsApp** untuk mengirim daftar belanja restok.

### G. Pengaturan _(Admin)_

- **Identitas Gudang & Profil Admin**: ubah Nama Gudang, Nama Admin, Jabatan, Email, dan **Nomor WhatsApp Notifikasi Stok** (format `08...` otomatis diubah ke `628...`). Klik **Simpan Pengaturan** di bagian bawah untuk menyimpan.
- **Cadangkan & Ekspor Data**: unduh **Excel (.xlsx)** 4 lembar kerja (_Ringkasan_, _Daftar Stok_, _Log Mutasi_, _Riwayat Penjualan_) atau **Backup JSON** untuk cadangan data.
- **Pulihkan Data (Restore)**: unggah kembali file Backup JSON untuk memindahkan data antar perangkat (misal dari laptop ke HP).
- **Reset Semua ke 0 (Mulai Bersih)**: pilihan **Kosongkan Semua (0 SKU)** atau **Nolkan Stok Saja** dengan konfirmasi aman.

---

## 4. Fitur Scan Barcode & QR Nota

1. Klik **ikon Barcode** di header atas (sebelah kolom pencarian).
2. Izinkan akses kamera belakang saat diminta browser HP.
3. Arahkan kamera ke **barcode produk** (`EAN-13`, `Code-128`, dll.) atau **QR kode nota** (`PJL-...`).
4. Hasil scan otomatis mencari SKU di **Daftar Stok** atau nota di **Penjualan**. Jika kamera tidak tersedia, ketik kode secara manual di kolom bawah pemindai.

---

## 5. Fitur Kirim Cepat ke WhatsApp (`wa.me`)

- **Peringatan Stok**: simpan nomor WA pemilik/supplier di **Pengaturan**, lalu buka **Peringatan Stok → Kirim ke WhatsApp**. Pesan otomatis berisi daftar produk _Habis/Menipis_, saran restok, dan estimasi biaya.
- **Struk Penjualan**: buka **Penjualan → Lihat Detail → Kirim Struk ke WA**. Pesan otomatis berisi nomor nota, rincian item, dan total pembayaran yang siap dikirim ke pelanggan.

---

## 6. Penyimpanan Data & Tips Keamanan

- Seluruh data tersimpan secara lokal di browser perangkat masing-masing (`localStorage`), sehingga cepat dan tidak memerlukan biaya server database.
- **Saran rutin**: lakukan **Ekspor Backup JSON** di halaman **Pengaturan** secara berkala (misalnya seminggu sekali) sebagai cadangan sebelum membersihkan cache browser atau berpindah HP/laptop.
