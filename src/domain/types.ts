export type TipeMutasi = "masuk" | "keluar";

export type AlasanBarangMasuk =
  | "pembelian_pemasok"
  | "retur_pelanggan"
  | "penyesuaian_naik";

export type AlasanBarangKeluar =
  | "penjualan"
  | "rusak"
  | "hilang"
  | "retur_pemasok"
  | "penyesuaian_turun";

export type AlasanMutasi = AlasanBarangMasuk | AlasanBarangKeluar;

export interface Produk {
  batasStokMinimum: number;
  diperbaruiPada: string;
  gambarUrl?: string;
  hargaJual: number;
  hargaModalRataRata: number;
  id: string;
  kategori: string;
  nama: string;
  satuan: string;
  sku: string;
  stok: number;
}

export interface MutasiStok {
  alasan: AlasanMutasi;
  catatan: string;
  dibuatPada: string;
  hargaModalSatuan: number;
  id: string;
  jumlah: number;
  kodeReferensi: string;
  namaProduk: string;
  penjualanId?: string;
  produkId: string;
  sku: string;
  stokSebelum: number;
  stokSesudah: number;
  tipe: TipeMutasi;
  totalNilaiModal: number;
}

export interface ItemPenjualan {
  hargaJualSatuan: number;
  hargaModalSatuan: number;
  jumlah: number;
  namaProduk: string;
  produkId: string;
  sku: string;
}

export type MetodePembayaran = "tunai" | "non_tunai";

export type KanalNonTunai = "qris" | "transfer" | "ewallet" | "debit";

export const LABEL_METODE_PEMBAYARAN: Record<MetodePembayaran, string> = {
  tunai: "Tunai",
  non_tunai: "Non-Tunai",
};

export const LABEL_KANAL_NON_TUNAI: Record<KanalNonTunai, string> = {
  qris: "QRIS",
  transfer: "Transfer Bank",
  ewallet: "E-Wallet",
  debit: "Kartu Debit/Kredit",
};

export interface Penjualan {
  catatan: string;
  dibuatPada: string;
  id: string;
  items: ItemPenjualan[];
  kanalPembayaran?: KanalNonTunai;
  kodeReferensi: string;
  metodePembayaran?: MetodePembayaran;
  pelanggan: string;
  referensiPembayaran?: string;
  totalPenjualan: number;
  totalUnit: number;
  uangDiterima?: number;
}

export interface StateInventori {
  mutasi: MutasiStok[];
  nomorUrutKeluar: number;
  nomorUrutMasuk: number;
  nomorUrutPenjualan: number;
  penjualan: Penjualan[];
  produk: Produk[];
}

export type PresetRentangTanggal = "7d" | "30d" | "90d" | "custom";

export interface FilterTanggal {
  mulai: string;
  preset: PresetRentangTanggal;
  selesai: string;
}

export type StatusPeringatanStok = "habis" | "menipis";

export type StatusStokProduk = "aman" | "menipis" | "habis";

export interface PeringatanStok {
  kekurangan: number;
  produk: Produk;
  rekomendasiRestok: number;
  status: StatusPeringatanStok;
}

export interface TitikTrenHarian {
  barangKeluar: number;
  barangMasuk: number;
  labelTanggal: string;
  perubahanBersih: number;
  tanggal: string;
}

export interface RingkasanKpi {
  barangKeluarPeriode: number;
  barangMasukPeriode: number;
  deltaBarangKeluarPersen: number | null;
  deltaBarangMasukPersen: number | null;
  jumlahSkuHabis: number;
  jumlahSkuMenipis: number;
  nilaiPersediaan: number;
  totalSkuAktif: number;
  totalStokUnit: number;
  unitKeluarPenjualanPeriode: number;
}

export type MenuSidebarId =
  | "dashboard"
  | "produk"
  | "mutasi"
  | "laporan"
  | "penjualan"
  | "peringatan"
  | "pengaturan";

export type PeranPengguna = "admin" | "kasir";

export interface SesiPengguna {
  labelPeran: string;
  peran: PeranPengguna;
  username: string;
}

export const MENU_IZIN_PERAN: Record<PeranPengguna, MenuSidebarId[]> = {
  admin: [
    "dashboard",
    "produk",
    "mutasi",
    "laporan",
    "penjualan",
    "peringatan",
    "pengaturan",
  ],
  kasir: ["dashboard", "produk", "penjualan"],
};

export interface PengaturanAplikasi {
  batasStokMinimumDefault: number;
  emailAdmin: string;
  jabatanAdmin: string;
  namaAdmin: string;
  namaGudang: string;
  nomorWhatsApp?: string;
  periodeDefault: Exclude<PresetRentangTanggal, "custom">;
}

export const PENGATURAN_DEFAULT: PengaturanAplikasi = {
  namaGudang: "Gudang Utama",
  namaAdmin: "Admin",
  jabatanAdmin: "Admin Gudang",
  emailAdmin: "admin@inventoriku.id",
  nomorWhatsApp: "",
  batasStokMinimumDefault: 10,
  periodeDefault: "30d",
};

export interface RingkasanPenjualan {
  jumlahNonTunai: number;
  jumlahTransaksi: number;
  jumlahTunai: number;
  omzetNonTunai: number;
  omzetTunai: number;
  totalHpp: number;
  totalLabaKotor: number;
  totalOmzet: number;
  totalUnitTerjual: number;
}

export interface KomposisiKategoriLaporan {
  jumlahSku: number;
  kategori: string;
  keluarPeriode: number;
  masukPeriode: number;
  nilaiPersediaan: number;
  persentaseNilai: number;
  totalUnit: number;
}

export interface RingkasanLaporanPersediaan {
  jumlahKategori: number;
  jumlahMutasiPeriode: number;
  keluarPeriodeNilai: number;
  keluarPeriodeUnit: number;
  komposisiKategori: KomposisiKategoriLaporan[];
  masukPeriodeNilai: number;
  masukPeriodeUnit: number;
  nilaiAsetAman: number;
  nilaiAsetMenipis: number;
  persenAman: number;
  persenHabis: number;
  persenKritisTotal: number;
  persenMenipis: number;
  skuAman: number;
  skuHabis: number;
  skuKritisTotal: number;
  skuMenipis: number;
  totalNilaiAset: number;
  totalSkuAktif: number;
  totalUnit: number;
}

export const LABEL_ALASAN_MUTASI: Record<AlasanMutasi, string> = {
  pembelian_pemasok: "Pembelian Pemasok",
  retur_pelanggan: "Retur Pelanggan",
  penyesuaian_naik: "Penyesuaian Naik",
  penjualan: "Penjualan",
  rusak: "Barang Rusak",
  hilang: "Barang Hilang",
  retur_pemasok: "Retur ke Pemasok",
  penyesuaian_turun: "Penyesuaian Turun",
};
