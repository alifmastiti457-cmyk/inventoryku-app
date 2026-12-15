# Valuasi Persediaan Menggunakan Biaya Rata-Rata Tertimbang (Moving Average)

InventoriKu menghitung **Harga Modal Rata-Rata** setiap produk dengan metode biaya rata-rata tertimbang (_moving average_). Setiap kali **Barang Masuk** dicatat dengan harga beli satuan baru, harga modal produk diperbarui dengan rumus `((stokLama × hargaModalLama) + (qtyMasuk × hargaBeliSatuan)) / (stokLama + qtyMasuk)`. Sebaliknya, **Barang Keluar** dan **Penjualan** tidak mengubah harga modal rata-rata produk, tetapi menyimpan snapshot harga modal satuan saat transaksi terjadi pada catatan mutasi.

## Considered Options

- **Harga Modal Statis (_Fixed Cost_)**: Lebih sederhana, tetapi nilai persediaan menjadi tidak akurat ketika harga beli dari pemasok berubah dari waktu ke waktu.
- **FIFO (_First-In, First-Out_)**: Memerlukan pelacakan batch/lot terpisah pada setiap pengadaan dan pengurangan berlapis saat penjualan, sehingga kompleksitas operasional terlalu tinggi untuk kebutuhan gudang tunggal saat ini.

## Consequences

- Setiap form **Barang Masuk** perlu menyertakan input harga beli satuan (bernilai default harga modal rata-rata saat ini untuk memudahkan input rutin).
- **Nilai Persediaan** selalu mencerminkan total modal aktual yang tertanam di gudang (`Σ(stok × hargaModalRataRata)`).
