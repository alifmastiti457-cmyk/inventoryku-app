import { describe, expect, test } from "bun:test";
import {
  ambilDaftarKategori,
  ambilPeringatanStok,
  buatRentangTanggalDariPreset,
  buatStateKosong,
  catatBarangKeluar,
  catatBarangMasuk,
  filterMutasiStok,
  filterProdukStok,
  hapusProduk,
  hitungHargaModalRataRataBaru,
  hitungLaporanPersediaan,
  hitungNilaiPersediaan,
  hitungRingkasanKpi,
  hitungTrenStokHarian,
  nolkanSemuaStok,
  restokMassalPeringatan,
  tambahProdukBaru,
  tentukanStatusStok,
  ubahBatasStokMinimum,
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
      diperbaruiPada: "2026-12-01T08:00:00.000Z",
    },
  ],
  mutasi: [],
  nomorUrutMasuk: 0,
  nomorUrutKeluar: 0,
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

  test("catatBarangKeluar untuk distribusi ke toko memotong stok dan memicu peringatan stok menipis", () => {
    const awal = buatStateMinimal();
    const { state, mutasi } = catatBarangKeluar(awal, {
      produkId: "p-1",
      jumlah: 6,
      alasan: "distribusi_toko",
      catatan: "Distribusi rutin ke Toko Cabang Utara",
      dibuatPada: "2026-12-12T10:00:00.000Z",
    });

    const produk = state.produk.find((item) => item.id === "p-1");
    expect(produk?.stok).toBe(4);
    expect(produk?.hargaModalRataRata).toBe(500_000);
    expect(mutasi.tipe).toBe("keluar");
    expect(mutasi.alasan).toBe("distribusi_toko");
    expect(mutasi.totalNilaiModal).toBe(3_000_000);

    const peringatan = ambilPeringatanStok(state.produk);
    expect(peringatan.map((item) => item.produk.sku)).toEqual([
      "SKU-002",
      "SKU-001",
    ]);
    expect(peringatan[0]?.status).toBe("habis");
    expect(peringatan[1]?.status).toBe("menipis");

    const filter = buatRentangTanggalDariPreset(
      "30d",
      new Date(2026, 11, 13, 12, 0, 0)
    );
    const kpi = hitungRingkasanKpi(state, filter);
    expect(kpi.unitDistribusiTokoPeriode).toBe(6);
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
    expect(kpi.unitDistribusiTokoPeriode).toBeGreaterThan(0);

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

  test("tambahProdukBaru, ubahBatasStokMinimum, dan restokMassalPeringatan bekerja konsisten", () => {
    const awal = buatStateMinimal();
    const { state: s1, produk: baru } = tambahProdukBaru(awal, {
      sku: "spk-bt-03",
      nama: "Speaker Bluetooth Mini",
      kategori: "Audio & Video",
      satuan: "unit",
      stokAwal: 8,
      batasStokMinimum: 5,
      hargaModalAwal: 180_000,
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
    expect(hitungNilaiPersediaan(stokNol.produk)).toBe(0);
  });
});
