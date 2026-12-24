import { describe, expect, test } from "bun:test";
import {
  ambilDaftarKategori,
  ambilPeringatanStok,
  buatRentangTanggalDariPreset,
  buatStateKosong,
  catatBarangKeluar,
  catatBarangMasuk,
  catatPenjualan,
  filterMutasiStok,
  filterPenjualan,
  filterProdukStok,
  hapusProduk,
  hitungHargaModalRataRataBaru,
  hitungLaporanPersediaan,
  hitungNilaiPersediaan,
  hitungRingkasanKpi,
  hitungRingkasanPenjualan,
  hitungTrenStokHarian,
  nolkanSemuaStok,
  restokMassalPeringatan,
  tambahProdukBaru,
  tentukanStatusStok,
  ubahBatasStokMinimum,
  ubahProduk,
} from "../src/domain/inventory-engine";
import { buatDataSeedInventori } from "../src/domain/seed-data";
import type { StateInventori } from "../src/domain/types";

const buatStateMinimal = (): StateInventori => ({
  produk: [
    {
      id: "p-1",
      sku: "SKU-001",
      nama: "Keyboard Mekanikal",
      kategori: "Periferal",
      satuan: "unit",
      stok: 10,
      batasStokMinimum: 5,
      hargaModalRataRata: 500_000,
      hargaJual: 750_000,
      diperbaruiPada: "2026-12-01T08:00:00.000Z",
    },
    {
      id: "p-2",
      sku: "SKU-002",
      nama: "Mouse Ergonomis",
      kategori: "Periferal",
      satuan: "unit",
      stok: 0,
      batasStokMinimum: 4,
      hargaModalRataRata: 200_000,
      hargaJual: 350_000,
      diperbaruiPada: "2026-12-01T08:00:00.000Z",
    },
  ],
  mutasi: [],
  penjualan: [],
  nomorUrutMasuk: 0,
  nomorUrutKeluar: 0,
  nomorUrutPenjualan: 0,
});

describe("inventory-engine", () => {
  test("menghitung ulang harga modal rata-rata tertimbang saat barang masuk", () => {
    const hargaBaru = hitungHargaModalRataRataBaru(10, 500_000, 10, 700_000);
    expect(hargaBaru).toBe(600_000);

    const dariKosong = hitungHargaModalRataRataBaru(0, 200_000, 5, 240_000);
    expect(dariKosong).toBe(240_000);
  });

  test("catatBarangMasuk menambah stok, memperbarui moving average, dan menambah mutasi append-only", () => {
    const awal = buatStateMinimal();
    const { state, mutasi } = catatBarangMasuk(awal, {
      produkId: "p-1",
      jumlah: 10,
      hargaBeliSatuan: 700_000,
      alasan: "pembelian_pemasok",
      catatan: "Restok PO-01",
      dibuatPada: "2026-12-10T09:00:00.000Z",
    });

    const produk = state.produk.find((item) => item.id === "p-1");
    expect(produk?.stok).toBe(20);
    expect(produk?.hargaModalRataRata).toBe(600_000);
    expect(mutasi.tipe).toBe("masuk");
    expect(mutasi.stokSebelum).toBe(10);
    expect(mutasi.stokSesudah).toBe(20);
    expect(state.mutasi.length).toBe(1);
    expect(hitungNilaiPersediaan(state.produk)).toBe(12_000_000);
  });

  test("catatBarangKeluar menolak mutasi jika stok tidak mencukupi (anti-stok-negatif)", () => {
    const awal = buatStateMinimal();
    expect(() =>
      catatBarangKeluar(awal, {
        produkId: "p-1",
        jumlah: 11,
        alasan: "rusak",
      })
    ).toThrow("Stok Keyboard Mekanikal tidak mencukupi");
  });

  test("catatPenjualan otomatis memotong stok dan menghasilkan mutasi keluar bertipe penjualan", () => {
    const awal = buatStateMinimal();
    const { state, penjualan, mutasiDibuat } = catatPenjualan(awal, {
      pelanggan: "PT Maju Jaya",
      items: [{ produkId: "p-1", jumlah: 6 }],
      dibuatPada: "2026-12-12T10:00:00.000Z",
    });

    const produk = state.produk.find((item) => item.id === "p-1");
    expect(produk?.stok).toBe(4);
    expect(produk?.hargaModalRataRata).toBe(500_000);
    expect(penjualan.totalUnit).toBe(6);
    expect(penjualan.totalPenjualan).toBe(4_500_000);
    expect(mutasiDibuat.length).toBe(1);
    expect(mutasiDibuat[0]?.alasan).toBe("penjualan");
    expect(mutasiDibuat[0]?.penjualanId).toBe(penjualan.id);

    const peringatan = ambilPeringatanStok(state.produk);
    expect(peringatan.map((item) => item.produk.sku)).toEqual([
      "SKU-002",
      "SKU-001",
    ]);
    expect(peringatan[0]?.status).toBe("habis");
    expect(peringatan[1]?.status).toBe("menipis");
  });

  test("data seed konsisten, memiliki 30 SKU sembako, dan menyajikan KPI serta tren harian", () => {
    const referensi = new Date(2026, 11, 13, 12, 0, 0);
    const seed = buatDataSeedInventori(referensi);

    expect(seed.produk.length).toBe(30);
    expect(seed.mutasi.length).toBeGreaterThan(40);

    const peringatan = ambilPeringatanStok(seed.produk);
    expect(peringatan.some((item) => item.status === "habis")).toBe(true);
    expect(peringatan.some((item) => item.status === "menipis")).toBe(true);

    const filter30 = buatRentangTanggalDariPreset("30d", referensi);
    const kpi = hitungRingkasanKpi(seed, filter30);
    expect(kpi.totalStokUnit).toBeGreaterThan(0);
    expect(kpi.nilaiPersediaan).toBeGreaterThan(0);
    expect(kpi.barangMasukPeriode).toBeGreaterThan(0);
    expect(kpi.barangKeluarPeriode).toBeGreaterThan(0);

    const tren = hitungTrenStokHarian(seed.mutasi, filter30);
    expect(tren.length).toBe(30);

    const filtered = filterMutasiStok(seed.mutasi, {
      filterTanggal: filter30,
      kataKunci: "SMB-BRS-5KG",
    });
    expect(filtered.length).toBeGreaterThan(0);
  });

  test("filterProdukStok, tentukanStatusStok, dan hapusProduk mempertahankan ledger mutasi", () => {
    const awal = buatStateMinimal();
    const { state: setelahMasuk } = catatBarangMasuk(awal, {
      produkId: "p-1",
      jumlah: 5,
      hargaBeliSatuan: 500_000,
      alasan: "pembelian_pemasok",
    });

    const [p1, p2] = setelahMasuk.produk;
    if (!(p1 && p2)) {
      throw new Error("Produk uji tidak lengkap");
    }
    expect(tentukanStatusStok(p1)).toBe("aman");
    expect(tentukanStatusStok(p2)).toBe("habis");
    expect(ambilDaftarKategori(setelahMasuk.produk)).toEqual(["Periferal"]);

    const hanyaHabis = filterProdukStok(setelahMasuk.produk, {
      status: "habis",
    });
    expect(hanyaHabis.map((item) => item.sku)).toEqual(["SKU-002"]);

    const { state: setelahHapus, produkDihapus } = hapusProduk(
      setelahMasuk,
      "p-1"
    );
    expect(produkDihapus.sku).toBe("SKU-001");
    expect(setelahHapus.produk.length).toBe(1);
    expect(setelahHapus.mutasi.length).toBe(1);
  });

  test("hitungLaporanPersediaan menghitung nilai aset, rasio stok aman vs kritis, dan komposisi kategori", () => {
    const referensi = new Date(2026, 11, 13, 12, 0, 0);
    const seed = buatDataSeedInventori(referensi);
    const filter30 = buatRentangTanggalDariPreset("30d", referensi);

    const laporan = hitungLaporanPersediaan(seed, filter30);
    expect(laporan.totalSkuAktif).toBe(30);
    expect(laporan.totalNilaiAset).toBe(hitungNilaiPersediaan(seed.produk));
    expect(laporan.skuAman + laporan.skuMenipis + laporan.skuHabis).toBe(30);
    expect(laporan.persenAman + laporan.persenKritisTotal).toBe(100);
    expect(laporan.komposisiKategori.length).toBeGreaterThan(3);

    const totalDariKategori = laporan.komposisiKategori.reduce(
      (acc, item) => acc + item.nilaiPersediaan,
      0
    );
    expect(totalDariKategori).toBe(laporan.totalNilaiAset);
  });

  test("tambahProdukBaru, ubahBatasStokMinimum, restokMassalPeringatan, dan hitungRingkasanPenjualan", () => {
    const awal = buatStateMinimal();
    const { state: s1, produk: baru } = tambahProdukBaru(awal, {
      sku: "spk-bt-03",
      nama: "Speaker Bluetooth Mini",
      kategori: "Audio & Video",
      satuan: "unit",
      stokAwal: 8,
      batasStokMinimum: 5,
      hargaModalAwal: 180_000,
      hargaJual: 299_000,
    });

    expect(baru.sku).toBe("SPK-BT-03");
    expect(baru.stok).toBe(8);
    expect(s1.mutasi.length).toBe(1);

    const { state: s2 } = ubahBatasStokMinimum(s1, baru.id, 10);
    const diperbarui = s2.produk.find((item) => item.id === baru.id);
    expect(diperbarui?.batasStokMinimum).toBe(10);

    const { state: s3, mutasiDibuat } = restokMassalPeringatan(s2, [
      { produkId: "p-2", jumlah: 8 },
      { produkId: baru.id, jumlah: 12 },
    ]);
    expect(mutasiDibuat.length).toBe(2);
    expect(s3.produk.find((item) => item.id === "p-2")?.stok).toBe(8);
    expect(s3.produk.find((item) => item.id === baru.id)?.stok).toBe(20);

    const { state: s4 } = catatPenjualan(s3, {
      pelanggan: "CV Pelanggan Uji",
      items: [{ produkId: baru.id, jumlah: 2, hargaJualSatuan: 290_000 }],
      dibuatPada: "2026-12-13T10:00:00.000Z",
    });

    const filter = buatRentangTanggalDariPreset(
      "30d",
      new Date(2026, 11, 13, 12, 0, 0)
    );
    const penjualanList = filterPenjualan(s4.penjualan, {
      filterTanggal: filter,
    });
    const ringkasan = hitungRingkasanPenjualan(penjualanList);
    expect(ringkasan.jumlahTransaksi).toBe(1);
    expect(ringkasan.totalOmzet).toBe(580_000);
    expect(ringkasan.totalHpp).toBe(360_000);
    expect(ringkasan.totalLabaKotor).toBe(220_000);
  });

  test("buatStateKosong dan nolkanSemuaStok mereset seluruh metrik ke 0 tanpa NaN", () => {
    const referensi = new Date(2026, 11, 14, 12, 0, 0);
    const filter30 = buatRentangTanggalDariPreset("30d", referensi);

    const kosong = buatStateKosong();
    const kpiKosong = hitungRingkasanKpi(kosong, filter30);
    const laporanKosong = hitungLaporanPersediaan(kosong, filter30);

    expect(kpiKosong.totalStokUnit).toBe(0);
    expect(kpiKosong.nilaiPersediaan).toBe(0);
    expect(kpiKosong.barangMasukPeriode).toBe(0);
    expect(kpiKosong.barangKeluarPeriode).toBe(0);
    expect(kpiKosong.totalSkuAktif).toBe(0);
    expect(laporanKosong.totalNilaiAset).toBe(0);
    expect(laporanKosong.persenAman).toBe(0);
    expect(laporanKosong.persenKritisTotal).toBe(0);

    const seed = buatDataSeedInventori(referensi);
    const stokNol = nolkanSemuaStok(seed);
    expect(stokNol.produk.length).toBe(seed.produk.length);
    expect(stokNol.produk.every((item) => item.stok === 0)).toBe(true);
    expect(stokNol.mutasi.length).toBe(0);
    expect(stokNol.penjualan.length).toBe(0);
    expect(hitungNilaiPersediaan(stokNol.produk)).toBe(0);
  });

  test("catatPenjualan mendukung metode Tunai dan Non-Tunai (validasi, filter, dan ringkasan)", () => {
    const awal = buatStateMinimal();
    const tgl = "2026-12-15T10:00:00.000Z";

    expect(() =>
      catatPenjualan(awal, {
        pelanggan: "Pembeli Tunai Kurang",
        items: [{ produkId: "p-1", jumlah: 2 }],
        metodePembayaran: "tunai",
        uangDiterima: 1_000_000,
        dibuatPada: tgl,
      })
    ).toThrow("kurang");

    const { state: s1, penjualan: pTunai } = catatPenjualan(awal, {
      pelanggan: "Pembeli Tunai",
      items: [{ produkId: "p-1", jumlah: 2 }],
      metodePembayaran: "tunai",
      uangDiterima: 1_600_000,
      dibuatPada: tgl,
    });
    expect(pTunai.metodePembayaran).toBe("tunai");
    expect(pTunai.uangDiterima).toBe(1_600_000);

    const { state: s2, penjualan: pNonTunai } = catatPenjualan(s1, {
      pelanggan: "Pembeli QRIS",
      items: [{ produkId: "p-1", jumlah: 3 }],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "qris",
      referensiPembayaran: "QRIS-9901",
      dibuatPada: tgl,
    });
    expect(pNonTunai.metodePembayaran).toBe("non_tunai");
    expect(pNonTunai.kanalPembayaran).toBe("qris");
    expect(pNonTunai.referensiPembayaran).toBe("QRIS-9901");

    const filter = buatRentangTanggalDariPreset(
      "30d",
      new Date(2026, 11, 15, 12, 0, 0)
    );
    const semua = filterPenjualan(s2.penjualan, { filterTanggal: filter });
    const hanyaTunai = filterPenjualan(s2.penjualan, {
      filterTanggal: filter,
      metodePembayaran: "tunai",
    });
    const hanyaNonTunai = filterPenjualan(s2.penjualan, {
      filterTanggal: filter,
      metodePembayaran: "non_tunai",
    });

    expect(hanyaTunai.length).toBe(1);
    expect(hanyaNonTunai.length).toBe(1);

    const ringkasan = hitungRingkasanPenjualan(semua);
    expect(ringkasan.jumlahTunai).toBe(1);
    expect(ringkasan.jumlahNonTunai).toBe(1);
    expect(ringkasan.omzetTunai).toBe(1_500_000);
    expect(ringkasan.omzetNonTunai).toBe(2_250_000);
    expect(ringkasan.totalOmzet).toBe(3_750_000);
  });

  test("ubahProduk memperbarui detail dan harga jual tanpa mengubah stok atau HPP rata-rata", () => {
    const awal = buatStateMinimal();
    const { state, produk } = ubahProduk(awal, {
      produkId: "p-1",
      nama: "Keyboard Mekanikal Pro",
      kategori: "Periferal Gaming",
      satuan: "pcs",
      batasStokMinimum: 8,
      hargaJual: 825_000,
    });

    expect(produk.nama).toBe("Keyboard Mekanikal Pro");
    expect(produk.hargaJual).toBe(825_000);
    expect(produk.batasStokMinimum).toBe(8);
    expect(produk.stok).toBe(10);
    expect(produk.hargaModalRataRata).toBe(500_000);
    expect(state.produk.find((item) => item.id === "p-1")?.satuan).toBe("pcs");
  });

  test("catatPenjualan multi-item memotong stok semua produk dalam satu nota", () => {
    const awal = buatStateMinimal();
    const { state: setelahRestok } = catatBarangMasuk(awal, {
      produkId: "p-2",
      jumlah: 5,
      hargaBeliSatuan: 200_000,
      alasan: "pembelian_pemasok",
    });

    const { state, penjualan, mutasiDibuat } = catatPenjualan(setelahRestok, {
      pelanggan: "Pelanggan Multi-Item",
      items: [
        { produkId: "p-1", jumlah: 2, hargaJualSatuan: 750_000 },
        { produkId: "p-2", jumlah: 3, hargaJualSatuan: 350_000 },
      ],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "qris",
      referensiPembayaran: "QRIS-MULTI-01",
    });

    expect(penjualan.items.length).toBe(2);
    expect(penjualan.totalUnit).toBe(5);
    expect(penjualan.totalPenjualan).toBe(2_550_000);
    expect(mutasiDibuat.length).toBe(2);
    expect(state.produk.find((item) => item.id === "p-1")?.stok).toBe(8);
    expect(state.produk.find((item) => item.id === "p-2")?.stok).toBe(2);
  });
});
