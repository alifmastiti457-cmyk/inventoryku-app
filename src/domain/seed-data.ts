import {
  catatBarangKeluar,
  catatBarangMasuk,
  catatPenjualan,
} from "./inventory-engine";
import type {
  KanalNonTunai,
  MetodePembayaran,
  Produk,
  StateInventori,
} from "./types";

interface DefinisiProdukSeed {
  batasStokMinimum: number;
  hargaJual: number;
  hargaModalAwal: number;
  id: string;
  kategori: string;
  nama: string;
  satuan: string;
  sku: string;
  stokAwalMasuk: number;
}

const PRODUK_SEED: DefinisiProdukSeed[] = [
  {
    id: "prd-01",
    sku: "SMB-BRS-5KG",
    nama: "Beras Rojolele 5 kg",
    kategori: "Sembako",
    satuan: "karung",
    batasStokMinimum: 8,
    hargaModalAwal: 68_000,
    hargaJual: 78_000,
    stokAwalMasuk: 24,
  },
  {
    id: "prd-02",
    sku: "SMB-MYK-2L",
    nama: "Minyak Goreng Sunco 2 liter",
    kategori: "Sembako",
    satuan: "pouch",
    batasStokMinimum: 10,
    hargaModalAwal: 42_000,
    hargaJual: 48_000,
    stokAwalMasuk: 20,
  },
  {
    id: "prd-03",
    sku: "SMB-GUL-1KG",
    nama: "Gulaku 1 kg",
    kategori: "Sembako",
    satuan: "bungkus",
    batasStokMinimum: 12,
    hargaModalAwal: 17_500,
    hargaJual: 20_000,
    stokAwalMasuk: 18,
  },
  {
    id: "prd-04",
    sku: "SMB-TPG-1KG",
    nama: "Segitiga Biru 1 kg",
    kategori: "Sembako",
    satuan: "bungkus",
    batasStokMinimum: 10,
    hargaModalAwal: 11_000,
    hargaJual: 13_000,
    stokAwalMasuk: 32,
  },
  {
    id: "prd-05",
    sku: "BMB-GRM-250",
    nama: "Garam Daun 250 g",
    kategori: "Bumbu & Bahan Masak",
    satuan: "bungkus",
    batasStokMinimum: 15,
    hargaModalAwal: 3200,
    hargaJual: 4000,
    stokAwalMasuk: 45,
  },
  {
    id: "prd-06",
    sku: "BMB-KCP-275",
    nama: "Kecap Bango 275 ml",
    kategori: "Bumbu & Bahan Masak",
    satuan: "botol",
    batasStokMinimum: 10,
    hargaModalAwal: 13_500,
    hargaJual: 16_000,
    stokAwalMasuk: 30,
  },
  {
    id: "prd-07",
    sku: "BMB-SUS-275",
    nama: "Saus Indofood 275 ml",
    kategori: "Bumbu & Bahan Masak",
    satuan: "botol",
    batasStokMinimum: 10,
    hargaModalAwal: 11_800,
    hargaJual: 14_000,
    stokAwalMasuk: 28,
  },
  {
    id: "prd-08",
    sku: "MIE-IDM-GRG",
    nama: "Indomie Goreng 1 bungkus",
    kategori: "Mi Instan",
    satuan: "bungkus",
    batasStokMinimum: 30,
    hargaModalAwal: 2800,
    hargaJual: 3300,
    stokAwalMasuk: 60,
  },
  {
    id: "prd-09",
    sku: "MIE-IDM-STO",
    nama: "Indomie Soto 1 bungkus",
    kategori: "Mi Instan",
    satuan: "bungkus",
    batasStokMinimum: 25,
    hargaModalAwal: 2700,
    hargaJual: 3200,
    stokAwalMasuk: 72,
  },
  {
    id: "prd-10",
    sku: "MIE-IDM-ACH",
    nama: "Indomie Aceh 1 bungkus",
    kategori: "Mi Instan",
    satuan: "bungkus",
    batasStokMinimum: 20,
    hargaModalAwal: 2800,
    hargaJual: 3300,
    stokAwalMasuk: 54,
  },
  {
    id: "prd-11",
    sku: "MIE-SDP-KRN",
    nama: "Sedaap Korean Spicy 1 bungkus",
    kategori: "Mi Instan",
    satuan: "bungkus",
    batasStokMinimum: 20,
    hargaModalAwal: 3000,
    hargaJual: 3500,
    stokAwalMasuk: 48,
  },
  {
    id: "prd-12",
    sku: "MIE-SDP-GRG",
    nama: "Sedaap Goreng 1 bungkus",
    kategori: "Mi Instan",
    satuan: "bungkus",
    batasStokMinimum: 25,
    hargaModalAwal: 2700,
    hargaJual: 3200,
    stokAwalMasuk: 65,
  },
  {
    id: "prd-13",
    sku: "MNM-ULT-CKL",
    nama: "Ultra Milk Cokelat 250 ml",
    kategori: "Minuman",
    satuan: "kotak",
    batasStokMinimum: 12,
    hargaModalAwal: 7200,
    hargaJual: 8400,
    stokAwalMasuk: 24,
  },
  {
    id: "prd-14",
    sku: "MNM-ULT-FCR",
    nama: "Ultra Milk Full Cream 250 ml",
    kategori: "Minuman",
    satuan: "kotak",
    batasStokMinimum: 12,
    hargaModalAwal: 6400,
    hargaJual: 7500,
    stokAwalMasuk: 36,
  },
  {
    id: "prd-15",
    sku: "MNM-LMN-600",
    nama: "Le Minerale 600 ml",
    kategori: "Minuman",
    satuan: "botol",
    batasStokMinimum: 24,
    hargaModalAwal: 2800,
    hargaJual: 3500,
    stokAwalMasuk: 72,
  },
  {
    id: "prd-16",
    sku: "MNM-AQA-600",
    nama: "Aqua 600 ml",
    kategori: "Minuman",
    satuan: "botol",
    batasStokMinimum: 24,
    hargaModalAwal: 3200,
    hargaJual: 4000,
    stokAwalMasuk: 48,
  },
  {
    id: "prd-17",
    sku: "MNM-CLO-550",
    nama: "Cleo 550 ml",
    kategori: "Minuman",
    satuan: "botol",
    batasStokMinimum: 20,
    hargaModalAwal: 2400,
    hargaJual: 3000,
    stokAwalMasuk: 56,
  },
  {
    id: "prd-18",
    sku: "MNM-NST-600",
    nama: "Nestlé Air Mineral 600 ml",
    kategori: "Minuman",
    satuan: "botol",
    batasStokMinimum: 20,
    hargaModalAwal: 2800,
    hargaJual: 3500,
    stokAwalMasuk: 50,
  },
  {
    id: "prd-19",
    sku: "BMB-TPK-500",
    nama: "Tepung Tapioka 500 g",
    kategori: "Bumbu & Bahan Masak",
    satuan: "bungkus",
    batasStokMinimum: 10,
    hargaModalAwal: 7500,
    hargaJual: 9000,
    stokAwalMasuk: 28,
  },
  {
    id: "prd-20",
    sku: "BMB-SNT-200",
    nama: "Santan Kara 200 ml",
    kategori: "Bumbu & Bahan Masak",
    satuan: "kotak",
    batasStokMinimum: 12,
    hargaModalAwal: 10_200,
    hargaJual: 12_000,
    stokAwalMasuk: 34,
  },
  {
    id: "prd-21",
    sku: "KBR-RNS-800",
    nama: "Rinso 800 g",
    kategori: "Kebersihan & Perawatan Tubuh",
    satuan: "bungkus",
    batasStokMinimum: 10,
    hargaModalAwal: 21_500,
    hargaJual: 25_000,
    stokAwalMasuk: 18,
  },
  {
    id: "prd-22",
    sku: "PRW-SHZ-450",
    nama: "Shinzui Sabun Mandi 450 ml",
    kategori: "Kebersihan & Perawatan Tubuh",
    satuan: "pouch",
    batasStokMinimum: 8,
    hargaModalAwal: 18_500,
    hargaJual: 22_000,
    stokAwalMasuk: 22,
  },
  {
    id: "prd-23",
    sku: "PRW-GIV-450",
    nama: "Giv Sabun Mandi 450 ml",
    kategori: "Kebersihan & Perawatan Tubuh",
    satuan: "pouch",
    batasStokMinimum: 8,
    hargaModalAwal: 13_500,
    hargaJual: 16_000,
    stokAwalMasuk: 26,
  },
  {
    id: "prd-24",
    sku: "PRW-DTL-410",
    nama: "Dettol Sabun Cair 410 ml",
    kategori: "Kebersihan & Perawatan Tubuh",
    satuan: "pouch",
    batasStokMinimum: 6,
    hargaModalAwal: 29_500,
    hargaJual: 35_000,
    stokAwalMasuk: 16,
  },
  {
    id: "prd-25",
    sku: "PRW-PPS-190",
    nama: "Pepsodent 190 g",
    kategori: "Kebersihan & Perawatan Tubuh",
    satuan: "tube",
    batasStokMinimum: 12,
    hargaModalAwal: 12_500,
    hargaJual: 15_000,
    stokAwalMasuk: 30,
  },
  {
    id: "prd-26",
    sku: "PRW-CPT-190",
    nama: "Ciptadent 190 g",
    kategori: "Kebersihan & Perawatan Tubuh",
    satuan: "tube",
    batasStokMinimum: 10,
    hargaModalAwal: 9200,
    hargaJual: 11_000,
    stokAwalMasuk: 28,
  },
  {
    id: "prd-27",
    sku: "PRW-CLS-160",
    nama: "Close Up 160 g",
    kategori: "Kebersihan & Perawatan Tubuh",
    satuan: "tube",
    batasStokMinimum: 10,
    hargaModalAwal: 11_800,
    hargaJual: 14_000,
    stokAwalMasuk: 24,
  },
  {
    id: "prd-28",
    sku: "RMB-PNT-160",
    nama: "Pantene 160 ml",
    kategori: "Perawatan Rambut",
    satuan: "botol",
    batasStokMinimum: 8,
    hargaModalAwal: 23_500,
    hargaJual: 28_000,
    stokAwalMasuk: 20,
  },
  {
    id: "prd-29",
    sku: "RMB-EMR-170",
    nama: "Emeron 170 ml",
    kategori: "Perawatan Rambut",
    satuan: "botol",
    batasStokMinimum: 10,
    hargaModalAwal: 12_500,
    hargaJual: 15_000,
    stokAwalMasuk: 26,
  },
  {
    id: "prd-30",
    sku: "RMB-HNS-170",
    nama: "Head & Shoulders 170 ml",
    kategori: "Perawatan Rambut",
    satuan: "botol",
    batasStokMinimum: 8,
    hargaModalAwal: 23_500,
    hargaJual: 28_000,
    stokAwalMasuk: 19,
  },
];

const buatIsoRelatif = (
  referensi: Date,
  hariLalu: number,
  jam: number,
  menit: number
): string => {
  const tanggal = new Date(
    referensi.getFullYear(),
    referensi.getMonth(),
    referensi.getDate() - hariLalu,
    jam,
    menit,
    0,
    0
  );
  if (hariLalu === 0 && tanggal.getTime() >= referensi.getTime()) {
    const mundurMenit = 20 + (menit % 35);
    return new Date(referensi.getTime() - mundurMenit * 60_000).toISOString();
  }
  return tanggal.toISOString();
};

export const buatDataSeedInventori = (
  referensi: Date = new Date()
): StateInventori => {
  const waktuInisial = buatIsoRelatif(referensi, 45, 8, 30);

  const produkKosong: Produk[] = PRODUK_SEED.map((def) => ({
    id: def.id,
    sku: def.sku,
    nama: def.nama,
    kategori: def.kategori,
    satuan: def.satuan,
    gambarUrl: `/products/${def.id}.jpg`,
    stok: 0,
    batasStokMinimum: def.batasStokMinimum,
    hargaModalRataRata: def.hargaModalAwal,
    hargaJual: def.hargaJual,
    diperbaruiPada: waktuInisial,
  }));

  let state: StateInventori = {
    produk: produkKosong,
    mutasi: [],
    penjualan: [],
    nomorUrutMasuk: 0,
    nomorUrutKeluar: 0,
    nomorUrutPenjualan: 0,
  };

  for (const [idx, def] of PRODUK_SEED.entries()) {
    ({ state } = catatBarangMasuk(state, {
      produkId: def.id,
      jumlah: def.stokAwalMasuk,
      hargaBeliSatuan: def.hargaModalAwal,
      alasan: "pembelian_pemasok",
      catatan: "Stok awal dari Grosir Sembako & Kebutuhan Harian",
      dibuatPada: buatIsoRelatif(referensi, 40 - (idx % 4), 8, 10 + (idx % 40)),
    }));
  }

  const jadwalPenjualan: Array<{
    hariLalu: number;
    jam: number;
    pelanggan: string;
    items: Array<{ produkId: string; jumlah: number }>;
    metodePembayaran: MetodePembayaran;
    kanalPembayaran?: KanalNonTunai;
    referensiPembayaran?: string;
    catatan: string;
  }> = [
    {
      hariLalu: 28,
      jam: 10,
      pelanggan: "Warung Bu Siti",
      items: [
        { produkId: "prd-01", jumlah: 4 },
        { produkId: "prd-02", jumlah: 5 },
        { produkId: "prd-03", jumlah: 8 },
      ],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "transfer",
      referensiPembayaran: "TRF-BCA-0128",
      catatan: "Belanja stok warung mingguan",
    },
    {
      hariLalu: 24,
      jam: 13,
      pelanggan: "Katering Maju Jaya",
      items: [
        { produkId: "prd-04", jumlah: 8 },
        { produkId: "prd-06", jumlah: 6 },
        { produkId: "prd-20", jumlah: 8 },
      ],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "transfer",
      referensiPembayaran: "TRF-BRI-0241",
      catatan: "Kebutuhan dapur katering",
    },
    {
      hariLalu: 20,
      jam: 11,
      pelanggan: "Pelanggan Kasir — Pagi",
      items: [
        { produkId: "prd-08", jumlah: 20 },
        { produkId: "prd-09", jumlah: 15 },
        { produkId: "prd-16", jumlah: 18 },
      ],
      metodePembayaran: "tunai",
      catatan: "Rekap penjualan eceran harian",
    },
    {
      hariLalu: 16,
      jam: 15,
      pelanggan: "Toko Berkah Jaya",
      items: [
        { produkId: "prd-13", jumlah: 14 },
        { produkId: "prd-14", jumlah: 10 },
        { produkId: "prd-15", jumlah: 20 },
      ],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "qris",
      referensiPembayaran: "QRIS-8816",
      catatan: "Pesanan minuman dingin",
    },
    {
      hariLalu: 12,
      jam: 14,
      pelanggan: "Pelanggan Kasir — Siang",
      items: [
        { produkId: "prd-21", jumlah: 6 },
        { produkId: "prd-22", jumlah: 5 },
        { produkId: "prd-25", jumlah: 7 },
      ],
      metodePembayaran: "tunai",
      catatan: "Pembelian kebutuhan rumah tangga",
    },
    {
      hariLalu: 9,
      jam: 16,
      pelanggan: "Warung Pak Hendra",
      items: [
        { produkId: "prd-03", jumlah: 10 },
        { produkId: "prd-08", jumlah: 25 },
        { produkId: "prd-12", jumlah: 18 },
      ],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "transfer",
      referensiPembayaran: "TRF-MANDIRI-0916",
      catatan: "Pengambilan partai kecil",
    },
    {
      hariLalu: 6,
      jam: 11,
      pelanggan: "Pelanggan Kasir — Pagi",
      items: [
        { produkId: "prd-13", jumlah: 10 },
        { produkId: "prd-16", jumlah: 16 },
        { produkId: "prd-28", jumlah: 4 },
        { produkId: "prd-30", jumlah: 4 },
      ],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "qris",
      referensiPembayaran: "QRIS-6611",
      catatan: "Rekap transaksi akhir pekan",
    },
    {
      hariLalu: 4,
      jam: 15,
      pelanggan: "Ibu Rahma (Eceran)",
      items: [
        { produkId: "prd-01", jumlah: 3 },
        { produkId: "prd-02", jumlah: 9 },
        { produkId: "prd-21", jumlah: 6 },
      ],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "ewallet",
      referensiPembayaran: "DANA-4415",
      catatan: "Belanja bulanan keluarga",
    },
    {
      hariLalu: 2,
      jam: 13,
      pelanggan: "Pelanggan Kasir — Siang",
      items: [
        { produkId: "prd-05", jumlah: 8 },
        { produkId: "prd-07", jumlah: 6 },
        { produkId: "prd-19", jumlah: 6 },
        { produkId: "prd-24", jumlah: 3 },
      ],
      metodePembayaran: "tunai",
      catatan: "Penjualan tunai konter",
    },
    {
      hariLalu: 1,
      jam: 16,
      pelanggan: "Kantin Sekolah Harapan",
      items: [
        { produkId: "prd-10", jumlah: 12 },
        { produkId: "prd-11", jumlah: 12 },
        { produkId: "prd-17", jumlah: 16 },
        { produkId: "prd-18", jumlah: 14 },
      ],
      metodePembayaran: "non_tunai",
      kanalPembayaran: "qris",
      referensiPembayaran: "QRIS-1601",
      catatan: "Pasokan minuman & mi kantin",
    },
    {
      hariLalu: 0,
      jam: 10,
      pelanggan: "Pelanggan Kasir — Hari Ini",
      items: [
        { produkId: "prd-08", jumlah: 5 },
        { produkId: "prd-23", jumlah: 4 },
        { produkId: "prd-26", jumlah: 4 },
        { produkId: "prd-29", jumlah: 3 },
      ],
      metodePembayaran: "tunai",
      catatan: "Transaksi pagi hari ini",
    },
  ];

  const jadwalMasukTambahan: Array<{
    hariLalu: number;
    jam: number;
    produkId: string;
    jumlah: number;
    hargaBeliSatuan: number;
    alasan: "pembelian_pemasok" | "retur_pelanggan" | "penyesuaian_naik";
    catatan: string;
  }> = [
    {
      hariLalu: 18,
      jam: 9,
      produkId: "prd-01",
      jumlah: 10,
      hargaBeliSatuan: 69_000,
      alasan: "pembelian_pemasok",
      catatan: "Restok beras dari Agen Pangan Utama",
    },
    {
      hariLalu: 14,
      jam: 10,
      produkId: "prd-08",
      jumlah: 15,
      hargaBeliSatuan: 2850,
      alasan: "pembelian_pemasok",
      catatan: "Restok dus Indomie Goreng",
    },
    {
      hariLalu: 10,
      jam: 9,
      produkId: "prd-15",
      jumlah: 24,
      hargaBeliSatuan: 2800,
      alasan: "pembelian_pemasok",
      catatan: "Pengiriman 1 dus Le Minerale 600 ml",
    },
    {
      hariLalu: 5,
      jam: 10,
      produkId: "prd-25",
      jumlah: 10,
      hargaBeliSatuan: 12_600,
      alasan: "pembelian_pemasok",
      catatan: "Restok perlengkapan mandi grosir",
    },
    {
      hariLalu: 3,
      jam: 11,
      produkId: "prd-27",
      jumlah: 6,
      hargaBeliSatuan: 11_800,
      alasan: "penyesuaian_naik",
      catatan: "Hasil hitung opname rak perawatan tubuh",
    },
  ];

  const jadwalKeluarNonPenjualan: Array<{
    hariLalu: number;
    jam: number;
    produkId: string;
    jumlah: number;
    alasan: "rusak" | "penyesuaian_turun";
    catatan: string;
  }> = [
    {
      hariLalu: 7,
      jam: 17,
      produkId: "prd-16",
      jumlah: 2,
      alasan: "rusak",
      catatan: "Kemasan botol penyok saat bongkar muat",
    },
  ];

  type EventKronologis =
    | {
        hariLalu: number;
        jam: number;
        jenis: "masuk";
        data: (typeof jadwalMasukTambahan)[number];
      }
    | {
        hariLalu: number;
        jam: number;
        jenis: "penjualan";
        data: (typeof jadwalPenjualan)[number];
      }
    | {
        hariLalu: number;
        jam: number;
        jenis: "keluar";
        data: (typeof jadwalKeluarNonPenjualan)[number];
      };

  const semuaEvent: EventKronologis[] = [
    ...jadwalMasukTambahan.map((data) => ({
      hariLalu: data.hariLalu,
      jam: data.jam,
      jenis: "masuk" as const,
      data,
    })),
    ...jadwalPenjualan.map((data) => ({
      hariLalu: data.hariLalu,
      jam: data.jam,
      jenis: "penjualan" as const,
      data,
    })),
    ...jadwalKeluarNonPenjualan.map((data) => ({
      hariLalu: data.hariLalu,
      jam: data.jam,
      jenis: "keluar" as const,
      data,
    })),
  ].sort((a, b) => b.hariLalu - a.hariLalu || a.jam - b.jam);

  for (const [idx, event] of semuaEvent.entries()) {
    const waktu = buatIsoRelatif(
      referensi,
      event.hariLalu,
      event.jam,
      (idx * 9) % 55
    );
    if (event.jenis === "masuk") {
      ({ state } = catatBarangMasuk(state, {
        produkId: event.data.produkId,
        jumlah: event.data.jumlah,
        hargaBeliSatuan: event.data.hargaBeliSatuan,
        alasan: event.data.alasan,
        catatan: event.data.catatan,
        dibuatPada: waktu,
      }));
    } else if (event.jenis === "penjualan") {
      ({ state } = catatPenjualan(state, {
        pelanggan: event.data.pelanggan,
        items: event.data.items,
        metodePembayaran: event.data.metodePembayaran,
        kanalPembayaran: event.data.kanalPembayaran,
        referensiPembayaran: event.data.referensiPembayaran,
        catatan: event.data.catatan,
        dibuatPada: waktu,
      }));
    } else {
      ({ state } = catatBarangKeluar(state, {
        produkId: event.data.produkId,
        jumlah: event.data.jumlah,
        alasan: event.data.alasan,
        catatan: event.data.catatan,
        dibuatPada: waktu,
      }));
    }
  }

  return state;
};
