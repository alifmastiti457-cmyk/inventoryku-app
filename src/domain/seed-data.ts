import { catatBarangKeluar, catatBarangMasuk } from "./inventory-engine";
import type {
  AlasanBarangKeluar,
  AlasanBarangMasuk,
  Produk,
  StateInventori,
} from "./types";

interface DefinisiProdukSeed {
  batasStokMinimum: number;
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
    diperbaruiPada: waktuInisial,
  }));

  let state: StateInventori = {
    produk: produkKosong,
    mutasi: [],
    nomorUrutMasuk: 0,
    nomorUrutKeluar: 0,
  };

  for (const [idx, def] of PRODUK_SEED.entries()) {
    ({ state } = catatBarangMasuk(state, {
      produkId: def.id,
      jumlah: def.stokAwalMasuk,
      hargaBeliSatuan: def.hargaModalAwal,
      alasan: "pembelian_pemasok",
      catatan: "Penerimaan stok awal dari Supplier Utama",
      dibuatPada: buatIsoRelatif(referensi, 40 - (idx % 4), 8, 10 + (idx % 40)),
    }));
  }

  const jadwalDistribusiToko: Array<{
    hariLalu: number;
    jam: number;
    tujuan: string;
    items: Array<{ produkId: string; jumlah: number }>;
    catatan: string;
  }> = [
    {
      hariLalu: 28,
      jam: 10,
      tujuan: "Toko Cabang Utara",
      items: [
        { produkId: "prd-01", jumlah: 4 },
        { produkId: "prd-02", jumlah: 5 },
        { produkId: "prd-03", jumlah: 8 },
      ],
      catatan: "Distribusi stok sembako mingguan",
    },
    {
      hariLalu: 24,
      jam: 13,
      tujuan: "Toko Cabang Selatan",
      items: [
        { produkId: "prd-04", jumlah: 8 },
        { produkId: "prd-06", jumlah: 6 },
        { produkId: "prd-20", jumlah: 8 },
      ],
      catatan: "Pasokan rak bumbu & bahan masak",
    },
    {
      hariLalu: 20,
      jam: 11,
      tujuan: "Toko Utama",
      items: [
        { produkId: "prd-08", jumlah: 20 },
        { produkId: "prd-09", jumlah: 15 },
        { produkId: "prd-16", jumlah: 18 },
      ],
      catatan: "Pengisian ulang rak mi instan & minuman",
    },
    {
      hariLalu: 16,
      jam: 15,
      tujuan: "Toko Cabang Timur",
      items: [
        { produkId: "prd-13", jumlah: 14 },
        { produkId: "prd-14", jumlah: 10 },
        { produkId: "prd-15", jumlah: 20 },
      ],
      catatan: "Distribusi minuman dingin akhir pekan",
    },
    {
      hariLalu: 12,
      jam: 14,
      tujuan: "Toko Utama",
      items: [
        { produkId: "prd-21", jumlah: 6 },
        { produkId: "prd-22", jumlah: 5 },
        { produkId: "prd-25", jumlah: 7 },
      ],
      catatan: "Pengiriman stok kebersihan & perawatan tubuh",
    },
    {
      hariLalu: 9,
      jam: 16,
      tujuan: "Toko Cabang Barat",
      items: [
        { produkId: "prd-03", jumlah: 10 },
        { produkId: "prd-08", jumlah: 25 },
        { produkId: "prd-12", jumlah: 18 },
      ],
      catatan: "Pengiriman rutin berdasarkan permintaan toko",
    },
    {
      hariLalu: 6,
      jam: 11,
      tujuan: "Toko Cabang Utara",
      items: [
        { produkId: "prd-13", jumlah: 10 },
        { produkId: "prd-16", jumlah: 16 },
        { produkId: "prd-28", jumlah: 4 },
        { produkId: "prd-30", jumlah: 4 },
      ],
      catatan: "Distribusi pasokan etalase akhir pekan",
    },
    {
      hariLalu: 4,
      jam: 15,
      tujuan: "Toko Cabang Selatan",
      items: [
        { produkId: "prd-01", jumlah: 3 },
        { produkId: "prd-02", jumlah: 9 },
        { produkId: "prd-21", jumlah: 6 },
      ],
      catatan: "Pengisian ulang stok sembako & deterjen",
    },
    {
      hariLalu: 2,
      jam: 13,
      tujuan: "Toko Utama",
      items: [
        { produkId: "prd-05", jumlah: 8 },
        { produkId: "prd-07", jumlah: 6 },
        { produkId: "prd-19", jumlah: 6 },
        { produkId: "prd-24", jumlah: 3 },
      ],
      catatan: "Distribusi harian ke rak toko utama",
    },
    {
      hariLalu: 1,
      jam: 16,
      tujuan: "Toko Cabang Timur",
      items: [
        { produkId: "prd-10", jumlah: 12 },
        { produkId: "prd-11", jumlah: 12 },
        { produkId: "prd-17", jumlah: 16 },
        { produkId: "prd-18", jumlah: 14 },
      ],
      catatan: "Pasokan minuman & mi instan cabang timur",
    },
    {
      hariLalu: 0,
      jam: 10,
      tujuan: "Toko Utama",
      items: [
        { produkId: "prd-08", jumlah: 5 },
        { produkId: "prd-23", jumlah: 4 },
        { produkId: "prd-26", jumlah: 4 },
        { produkId: "prd-29", jumlah: 3 },
      ],
      catatan: "Pengiriman pagi untuk pengisian etalase",
    },
  ];

  const jadwalMasukTambahan: Array<{
    hariLalu: number;
    jam: number;
    produkId: string;
    jumlah: number;
    hargaBeliSatuan: number;
    alasan: AlasanBarangMasuk;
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
      catatan: "Restok dus Indomie Goreng dari pemasok",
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
      catatan: "Restok perlengkapan mandi dari pemasok grosir",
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

  const jadwalKeluarLainnya: Array<{
    hariLalu: number;
    jam: number;
    produkId: string;
    jumlah: number;
    alasan: Exclude<AlasanBarangKeluar, "distribusi_toko">;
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
        jenis: "distribusi";
        data: (typeof jadwalDistribusiToko)[number];
      }
    | {
        hariLalu: number;
        jam: number;
        jenis: "keluar";
        data: (typeof jadwalKeluarLainnya)[number];
      };

  const semuaEvent: EventKronologis[] = [
    ...jadwalMasukTambahan.map((data) => ({
      hariLalu: data.hariLalu,
      jam: data.jam,
      jenis: "masuk" as const,
      data,
    })),
    ...jadwalDistribusiToko.map((data) => ({
      hariLalu: data.hariLalu,
      jam: data.jam,
      jenis: "distribusi" as const,
      data,
    })),
    ...jadwalKeluarLainnya.map((data) => ({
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
    } else if (event.jenis === "distribusi") {
      for (const item of event.data.items) {
        ({ state } = catatBarangKeluar(state, {
          produkId: item.produkId,
          jumlah: item.jumlah,
          alasan: "distribusi_toko",
          catatan: `${event.data.tujuan} — ${event.data.catatan}`,
          dibuatPada: waktu,
        }));
      }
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
