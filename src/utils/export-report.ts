import {
  formatAngka,
  formatRupiah,
  formatTanggalSedang,
  formatWaktuMutasi,
  toDateKey,
} from "../domain/formatters";
import {
  formatLabelPembayaran,
  hitungNilaiPersediaan,
  hitungRingkasanPenjualan,
  tentukanStatusStok,
} from "../domain/inventory-engine";
import type {
  FilterTanggal,
  MutasiStok,
  Penjualan,
  Produk,
  RingkasanLaporanPersediaan,
  RingkasanPenjualan,
  StateInventori,
  StatusStokProduk,
} from "../domain/types";
import { LABEL_ALASAN_MUTASI } from "../domain/types";

const LABEL_STATUS_STOK: Record<StatusStokProduk, string> = {
  aman: "Aman",
  menipis: "Menipis",
  habis: "Habis",
};

export interface PayloadEksporLaporan {
  filterTanggal: FilterTanggal;
  laporan: RingkasanLaporanPersediaan;
  mutasiPeriode: MutasiStok[];
  namaGudang: string;
  penjualanPeriode?: Penjualan[];
  produkList: Produk[];
  ringkasanPenjualan?: RingkasanPenjualan;
}

const buatNamaBerkas = (
  filterTanggal: FilterTanggal,
  ekstensi: "pdf" | "xlsx"
): string =>
  `Laporan-InventoriKu_${filterTanggal.mulai}_sd_${filterTanggal.selesai}.${ekstensi}`;

export const eksporLaporanPdf = async (
  payload: PayloadEksporLaporan
): Promise<string> => {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const { namaGudang, filterTanggal, laporan, produkList, ringkasanPenjualan } =
    payload;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const lebarHalaman = doc.internal.pageSize.getWidth();

  doc.setFillColor(27, 20, 22);
  doc.rect(0, 0, lebarHalaman, 32, "F");

  doc.setTextColor(248, 245, 240);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("InventoriKu — Laporan Persediaan & Penjualan", 14, 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(237, 230, 221);
  doc.text(
    `Periode Analisis: ${formatTanggalSedang(filterTanggal.mulai)} - ${formatTanggalSedang(filterTanggal.selesai)}  |  ${namaGudang} (Moving Average)`,
    14,
    23
  );

  doc.setTextColor(27, 20, 22);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("1. Ringkasan Eksekutif", 14, 42);

  autoTable(doc, {
    startY: 46,
    theme: "grid",
    headStyles: { fillColor: [110, 31, 47], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: [27, 20, 22] },
    head: [["Indikator Utama", "Nilai", "Keterangan"]],
    body: [
      [
        "Total Nilai Aset Persediaan",
        formatRupiah(laporan.totalNilaiAset),
        `${formatAngka(laporan.totalUnit)} total unit di ${namaGudang}`,
      ],
      [
        "Total SKU Aktif",
        `${formatAngka(laporan.totalSkuAktif)} SKU`,
        `Tersebar di ${laporan.jumlahKategori} kategori produk`,
      ],
      [
        "Persentase Stok Aman vs Kritis",
        `${laporan.persenAman}% Aman / ${laporan.persenKritisTotal}% Kritis`,
        `${laporan.skuAman} Aman, ${laporan.skuMenipis} Menipis, ${laporan.skuHabis} Habis`,
      ],
      [
        "Pergerakan Barang Periode",
        `+${formatAngka(laporan.masukPeriodeUnit)} / -${formatAngka(laporan.keluarPeriodeUnit)} unit`,
        `${formatAngka(laporan.jumlahMutasiPeriode)} catatan mutasi dalam periode`,
      ],
    ],
  });

  let posisiY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 96;
  let nomorBagian = 2;

  if (ringkasanPenjualan) {
    const selisihKas =
      ringkasanPenjualan.totalOmzet - laporan.masukPeriodeNilai;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(
      `${nomorBagian}. Ringkasan Penjualan & Pemasukan / Pengeluaran`,
      14,
      posisiY + 10
    );

    autoTable(doc, {
      startY: posisiY + 14,
      theme: "grid",
      headStyles: { fillColor: [110, 31, 47], textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 8.5, textColor: [27, 20, 22] },
      head: [["Indikator Keuangan", "Nilai", "Keterangan"]],
      body: [
        [
          "Pemasukan Penjualan (Omzet)",
          formatRupiah(ringkasanPenjualan.totalOmzet),
          `${formatAngka(ringkasanPenjualan.jumlahTransaksi)} nota • ${formatAngka(ringkasanPenjualan.totalUnitTerjual)} unit terjual`,
        ],
        [
          "Pembayaran Tunai vs Non-Tunai",
          formatRupiah(ringkasanPenjualan.omzetTunai),
          `Non-Tunai: ${formatRupiah(ringkasanPenjualan.omzetNonTunai)} (${ringkasanPenjualan.jumlahNonTunai} transaksi)`,
        ],
        [
          "Estimasi Laba Kotor (Omzet - HPP)",
          formatRupiah(ringkasanPenjualan.totalLabaKotor),
          `Total HPP Terjual: ${formatRupiah(ringkasanPenjualan.totalHpp)}`,
        ],
        [
          "Pengeluaran Pengadaan Barang Masuk",
          formatRupiah(laporan.masukPeriodeNilai),
          `+${formatAngka(laporan.masukPeriodeUnit)} unit barang masuk`,
        ],
        [
          "Arus Kas Bersih Periode",
          formatRupiah(selisihKas),
          "Pemasukan penjualan dikurangi pengeluaran pengadaan",
        ],
      ],
    });

    posisiY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? posisiY + 56;
    nomorBagian += 1;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(
    `${nomorBagian}. Komposisi Nilai Berdasarkan Kategori`,
    14,
    posisiY + 10
  );

  autoTable(doc, {
    startY: posisiY + 14,
    theme: "striped",
    headStyles: { fillColor: [27, 20, 22], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 8.5, textColor: [27, 20, 22] },
    columnStyles: {
      1: { halign: "right" },
      2: { halign: "right" },
      3: { halign: "right" },
      4: { halign: "right" },
      5: { halign: "right" },
      6: { halign: "right" },
    },
    head: [
      [
        "Kategori",
        "SKU",
        "Unit",
        "Masuk",
        "Keluar",
        "Nilai Aset (IDR)",
        "Porsi",
      ],
    ],
    body: laporan.komposisiKategori.map((kat) => [
      kat.kategori,
      formatAngka(kat.jumlahSku),
      formatAngka(kat.totalUnit),
      `+${formatAngka(kat.masukPeriode)}`,
      `-${formatAngka(kat.keluarPeriode)}`,
      formatRupiah(kat.nilaiPersediaan),
      `${kat.persentaseNilai}%`,
    ]),
  });

  const posisiSetelahKategori =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 170;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(
    `${nomorBagian + 1}. Rincian Daftar Stok Aktif`,
    14,
    posisiSetelahKategori + 10
  );

  autoTable(doc, {
    startY: posisiSetelahKategori + 14,
    theme: "striped",
    headStyles: { fillColor: [27, 20, 22], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8, textColor: [27, 20, 22] },
    columnStyles: {
      3: { halign: "right" },
      4: { halign: "right" },
      5: { halign: "right" },
    },
    head: [
      [
        "SKU",
        "Nama Produk",
        "Kategori",
        "HPP Satuan",
        "Stok",
        "Nilai Aset",
        "Status",
      ],
    ],
    body: produkList.map((produk) => [
      produk.sku,
      produk.nama,
      produk.kategori,
      formatRupiah(produk.hargaModalRataRata),
      `${formatAngka(produk.stok)} ${produk.satuan}`,
      formatRupiah(produk.stok * produk.hargaModalRataRata),
      LABEL_STATUS_STOK[tentukanStatusStok(produk)],
    ]),
  });

  const namaBerkas = buatNamaBerkas(filterTanggal, "pdf");
  doc.save(namaBerkas);
  return namaBerkas;
};

export const eksporLaporanExcel = async (
  payload: PayloadEksporLaporan
): Promise<string> => {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const {
    filterTanggal,
    laporan,
    produkList,
    mutasiPeriode,
    penjualanPeriode = [],
    ringkasanPenjualan,
  } = payload;

  const barisKeuanganExcel = ringkasanPenjualan
    ? [
        [
          { value: "Pemasukan Penjualan / Omzet (IDR)" },
          {
            value: ringkasanPenjualan.totalOmzet,
            type: Number,
            format: "#,##0",
          },
        ],
        [
          { value: "Omzet Tunai (IDR)" },
          {
            value: ringkasanPenjualan.omzetTunai,
            type: Number,
            format: "#,##0",
          },
        ],
        [
          { value: "Omzet Non-Tunai (IDR)" },
          {
            value: ringkasanPenjualan.omzetNonTunai,
            type: Number,
            format: "#,##0",
          },
        ],
        [
          { value: "Estimasi Laba Kotor (IDR)" },
          {
            value: ringkasanPenjualan.totalLabaKotor,
            type: Number,
            format: "#,##0",
          },
        ],
        [
          { value: "Pengeluaran Pengadaan Barang Masuk (IDR)" },
          { value: laporan.masukPeriodeNilai, type: Number, format: "#,##0" },
        ],
        [
          { value: "Arus Kas Bersih Periode (IDR)" },
          {
            value: ringkasanPenjualan.totalOmzet - laporan.masukPeriodeNilai,
            type: Number,
            format: "#,##0",
          },
        ],
      ]
    : [];

  const sheetRingkasan = {
    sheet: "Ringkasan & Kategori",
    columns: [
      { width: 28 },
      { width: 14 },
      { width: 14 },
      { width: 14 },
      { width: 14 },
      { width: 22 },
      { width: 14 },
    ],
    data: [
      [
        {
          value: "LAPORAN PERSEDIAAN INVENTORIKU",
          fontWeight: "bold" as const,
        },
      ],
      [
        {
          value: `Periode: ${formatTanggalSedang(filterTanggal.mulai)} - ${formatTanggalSedang(filterTanggal.selesai)}`,
        },
      ],
      [],
      [
        { value: "Indikator Utama", fontWeight: "bold" as const },
        { value: "Nilai", fontWeight: "bold" as const },
      ],
      [
        { value: "Total Nilai Aset Persediaan (IDR)" },
        { value: laporan.totalNilaiAset, type: Number, format: "#,##0" },
      ],
      [
        { value: "Total SKU Aktif" },
        { value: laporan.totalSkuAktif, type: Number },
      ],
      [
        { value: "Total Unit Stok" },
        { value: laporan.totalUnit, type: Number },
      ],
      [
        { value: "Persentase Stok Aman (%)" },
        { value: laporan.persenAman, type: Number },
      ],
      [
        { value: "Persentase Stok Kritis/Menipis (%)" },
        { value: laporan.persenKritisTotal, type: Number },
      ],
      [
        { value: "Barang Masuk Periode (Unit)" },
        { value: laporan.masukPeriodeUnit, type: Number },
      ],
      [
        { value: "Barang Keluar Periode (Unit)" },
        { value: laporan.keluarPeriodeUnit, type: Number },
      ],
      ...barisKeuanganExcel,
      [],
      [
        { value: "Kategori", fontWeight: "bold" as const },
        { value: "Jumlah SKU", fontWeight: "bold" as const },
        { value: "Total Unit", fontWeight: "bold" as const },
        { value: "Masuk Periode", fontWeight: "bold" as const },
        { value: "Keluar Periode", fontWeight: "bold" as const },
        { value: "Nilai Aset (IDR)", fontWeight: "bold" as const },
        { value: "Porsi (%)", fontWeight: "bold" as const },
      ],
      ...laporan.komposisiKategori.map((kat) => [
        { value: kat.kategori },
        { value: kat.jumlahSku, type: Number },
        { value: kat.totalUnit, type: Number },
        { value: kat.masukPeriode, type: Number },
        { value: kat.keluarPeriode, type: Number },
        { value: kat.nilaiPersediaan, type: Number, format: "#,##0" },
        { value: kat.persentaseNilai, type: Number },
      ]),
    ],
  };

  const sheetDaftarStok = {
    sheet: "Daftar Stok Aktif",
    columns: [
      { width: 16 },
      { width: 34 },
      { width: 16 },
      { width: 18 },
      { width: 12 },
      { width: 14 },
      { width: 22 },
      { width: 12 },
    ],
    data: [
      [
        { value: "SKU", fontWeight: "bold" as const },
        { value: "Nama Produk", fontWeight: "bold" as const },
        { value: "Kategori", fontWeight: "bold" as const },
        { value: "HPP Rata-Rata (IDR)", fontWeight: "bold" as const },
        { value: "Stok", fontWeight: "bold" as const },
        { value: "Batas Min.", fontWeight: "bold" as const },
        { value: "Nilai Aset (IDR)", fontWeight: "bold" as const },
        { value: "Status", fontWeight: "bold" as const },
      ],
      ...produkList.map((produk) => [
        { value: produk.sku },
        { value: produk.nama },
        { value: produk.kategori },
        { value: produk.hargaModalRataRata, type: Number, format: "#,##0" },
        { value: produk.stok, type: Number },
        { value: produk.batasStokMinimum, type: Number },
        {
          value: produk.stok * produk.hargaModalRataRata,
          type: Number,
          format: "#,##0",
        },
        { value: LABEL_STATUS_STOK[tentukanStatusStok(produk)] },
      ]),
    ],
  };

  const sheetMutasi = {
    sheet: "Mutasi Periode",
    columns: [
      { width: 18 },
      { width: 20 },
      { width: 16 },
      { width: 32 },
      { width: 14 },
      { width: 20 },
      { width: 12 },
      { width: 14 },
      { width: 20 },
    ],
    data: [
      [
        { value: "Referensi", fontWeight: "bold" as const },
        { value: "Waktu", fontWeight: "bold" as const },
        { value: "SKU", fontWeight: "bold" as const },
        { value: "Nama Produk", fontWeight: "bold" as const },
        { value: "Tipe", fontWeight: "bold" as const },
        { value: "Alasan", fontWeight: "bold" as const },
        { value: "Jumlah", fontWeight: "bold" as const },
        { value: "Stok Sesudah", fontWeight: "bold" as const },
        { value: "Nilai Modal (IDR)", fontWeight: "bold" as const },
      ],
      ...mutasiPeriode.map((item) => [
        { value: item.kodeReferensi },
        { value: formatWaktuMutasi(item.dibuatPada) },
        { value: item.sku },
        { value: item.namaProduk },
        { value: item.tipe === "masuk" ? "Barang Masuk" : "Barang Keluar" },
        { value: LABEL_ALASAN_MUTASI[item.alasan] },
        { value: item.jumlah, type: Number },
        { value: item.stokSesudah, type: Number },
        { value: item.totalNilaiModal, type: Number, format: "#,##0" },
      ]),
    ],
  };

  const sheetPenjualanPeriode = {
    sheet: "Penjualan Periode",
    columns: [
      { width: 18 },
      { width: 20 },
      { width: 24 },
      { width: 22 },
      { width: 12 },
      { width: 20 },
      { width: 20 },
    ],
    data: [
      [
        { value: "No. Nota", fontWeight: "bold" as const },
        { value: "Waktu", fontWeight: "bold" as const },
        { value: "Pelanggan", fontWeight: "bold" as const },
        { value: "Metode Bayar", fontWeight: "bold" as const },
        { value: "Total Unit", fontWeight: "bold" as const },
        { value: "Omzet (IDR)", fontWeight: "bold" as const },
        { value: "Referensi", fontWeight: "bold" as const },
      ],
      ...penjualanPeriode.map((trx) => [
        { value: trx.kodeReferensi },
        { value: formatWaktuMutasi(trx.dibuatPada) },
        { value: trx.pelanggan },
        { value: formatLabelPembayaran(trx) },
        { value: trx.totalUnit, type: Number },
        { value: trx.totalPenjualan, type: Number, format: "#,##0" },
        { value: trx.referensiPembayaran ?? "-" },
      ]),
    ],
  };

  const namaBerkas = buatNamaBerkas(filterTanggal, "xlsx");
  await writeXlsxFile([
    sheetRingkasan,
    sheetDaftarStok,
    sheetMutasi,
    sheetPenjualanPeriode,
  ]).toFile(namaBerkas);
  return namaBerkas;
};

export interface PayloadEksporSemuaExcel {
  namaGudang: string;
  stateInventori: StateInventori;
}

const selHeaderExcel = (value: string) => ({
  value,
  fontWeight: "bold" as const,
  backgroundColor: "#6E1F2F",
  color: "#FFFFFF",
});

export const eksporSemuaDataExcel = async (
  payload: PayloadEksporSemuaExcel
): Promise<string> => {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const { namaGudang, stateInventori } = payload;
  const { produk, mutasi, penjualan } = stateInventori;

  let totalUnit = 0;
  let skuAman = 0;
  let skuMenipis = 0;
  let skuHabis = 0;
  for (const item of produk) {
    totalUnit += item.stok;
    const status = tentukanStatusStok(item);
    if (status === "aman") {
      skuAman += 1;
    } else if (status === "menipis") {
      skuMenipis += 1;
    } else {
      skuHabis += 1;
    }
  }

  let totalMasukUnit = 0;
  let totalKeluarUnit = 0;
  for (const item of mutasi) {
    if (item.tipe === "masuk") {
      totalMasukUnit += item.jumlah;
    } else {
      totalKeluarUnit += item.jumlah;
    }
  }

  const totalNilaiAset = hitungNilaiPersediaan(produk);
  const ringkasanPenjualan = hitungRingkasanPenjualan(penjualan);
  const tanggalHariIni = toDateKey(new Date());

  const sheetRingkasan = {
    sheet: "Ringkasan",
    columns: [{ width: 34 }, { width: 26 }, { width: 34 }],
    data: [
      [
        {
          value: `EKSPOR DATA INVENTORIKU — ${namaGudang.toUpperCase()}`,
          fontWeight: "bold" as const,
          color: "#6E1F2F",
        },
      ],
      [
        {
          value: `Diekspor pada: ${formatWaktuMutasi(new Date().toISOString())}`,
        },
      ],
      [],
      [
        selHeaderExcel("Indikator"),
        selHeaderExcel("Nilai"),
        selHeaderExcel("Keterangan"),
      ],
      [
        { value: "Total SKU Aktif" },
        { value: produk.length, type: Number },
        {
          value: `${skuAman} Aman • ${skuMenipis} Menipis • ${skuHabis} Habis`,
        },
      ],
      [
        { value: "Total Unit Stok" },
        { value: totalUnit, type: Number, format: "#,##0" },
        { value: `Tersedia di ${namaGudang}` },
      ],
      [
        { value: "Total Nilai Persediaan (IDR)" },
        { value: totalNilaiAset, type: Number, format: "#,##0" },
        { value: "Valuasi Biaya Rata-Rata Tertimbang" },
      ],
      [
        { value: "Total Barang Masuk (Unit)" },
        { value: totalMasukUnit, type: Number, format: "#,##0" },
        { value: `Dari ${mutasi.length} catatan mutasi` },
      ],
      [
        { value: "Total Barang Keluar (Unit)" },
        { value: totalKeluarUnit, type: Number, format: "#,##0" },
        { value: "Termasuk penjualan & penyesuaian" },
      ],
      [
        { value: "Total Nota Penjualan" },
        { value: ringkasanPenjualan.jumlahTransaksi, type: Number },
        {
          value: `${formatAngka(ringkasanPenjualan.totalUnitTerjual)} unit terjual`,
        },
      ],
      [
        { value: "Total Omzet Penjualan (IDR)" },
        { value: ringkasanPenjualan.totalOmzet, type: Number, format: "#,##0" },
        { value: "Akumulasi seluruh transaksi penjualan" },
      ],
      [
        { value: "Omzet Pembayaran Tunai (IDR)" },
        { value: ringkasanPenjualan.omzetTunai, type: Number, format: "#,##0" },
        {
          value: `${formatAngka(ringkasanPenjualan.jumlahTunai)} transaksi tunai`,
        },
      ],
      [
        { value: "Omzet Pembayaran Non-Tunai (IDR)" },
        {
          value: ringkasanPenjualan.omzetNonTunai,
          type: Number,
          format: "#,##0",
        },
        {
          value: `${formatAngka(ringkasanPenjualan.jumlahNonTunai)} transaksi non-tunai (QRIS/Transfer/E-Wallet/Debit)`,
        },
      ],
      [
        { value: "Total Estimasi Laba Kotor (IDR)" },
        {
          value: ringkasanPenjualan.totalLabaKotor,
          type: Number,
          format: "#,##0",
        },
        { value: "Omzet dikurangi total HPP" },
      ],
    ],
  };

  const sheetDaftarStok = {
    sheet: "Daftar Stok",
    columns: [
      { width: 16 },
      { width: 34 },
      { width: 18 },
      { width: 10 },
      { width: 12 },
      { width: 14 },
      { width: 12 },
      { width: 20 },
      { width: 20 },
      { width: 22 },
    ],
    data: [
      [
        selHeaderExcel("SKU"),
        selHeaderExcel("Nama Produk"),
        selHeaderExcel("Kategori"),
        selHeaderExcel("Satuan"),
        selHeaderExcel("Stok"),
        selHeaderExcel("Batas Min."),
        selHeaderExcel("Status"),
        selHeaderExcel("HPP Rata-Rata (IDR)"),
        selHeaderExcel("Harga Jual (IDR)"),
        selHeaderExcel("Total Nilai Aset (IDR)"),
      ],
      ...produk.map((item) => [
        { value: item.sku },
        { value: item.nama },
        { value: item.kategori },
        { value: item.satuan },
        { value: item.stok, type: Number },
        { value: item.batasStokMinimum, type: Number },
        { value: LABEL_STATUS_STOK[tentukanStatusStok(item)] },
        { value: item.hargaModalRataRata, type: Number, format: "#,##0" },
        { value: item.hargaJual, type: Number, format: "#,##0" },
        {
          value: item.stok * item.hargaModalRataRata,
          type: Number,
          format: "#,##0",
        },
      ]),
    ],
  };

  const sheetMutasi = {
    sheet: "Log Mutasi",
    columns: [
      { width: 18 },
      { width: 20 },
      { width: 16 },
      { width: 32 },
      { width: 14 },
      { width: 20 },
      { width: 12 },
      { width: 14 },
      { width: 14 },
      { width: 18 },
      { width: 20 },
      { width: 32 },
    ],
    data: [
      [
        selHeaderExcel("Kode Referensi"),
        selHeaderExcel("Waktu"),
        selHeaderExcel("SKU"),
        selHeaderExcel("Nama Produk"),
        selHeaderExcel("Tipe"),
        selHeaderExcel("Alasan"),
        selHeaderExcel("Jumlah"),
        selHeaderExcel("Stok Sebelum"),
        selHeaderExcel("Stok Sesudah"),
        selHeaderExcel("HPP Satuan (IDR)"),
        selHeaderExcel("Nilai Modal (IDR)"),
        selHeaderExcel("Catatan"),
      ],
      ...mutasi.map((item) => [
        { value: item.kodeReferensi },
        { value: formatWaktuMutasi(item.dibuatPada) },
        { value: item.sku },
        { value: item.namaProduk },
        { value: item.tipe === "masuk" ? "Barang Masuk" : "Barang Keluar" },
        { value: LABEL_ALASAN_MUTASI[item.alasan] },
        { value: item.jumlah, type: Number },
        { value: item.stokSebelum, type: Number },
        { value: item.stokSesudah, type: Number },
        { value: item.hargaModalSatuan, type: Number, format: "#,##0" },
        { value: item.totalNilaiModal, type: Number, format: "#,##0" },
        { value: item.catatan },
      ]),
    ],
  };

  const sheetPenjualan = {
    sheet: "Riwayat Penjualan",
    columns: [
      { width: 18 },
      { width: 20 },
      { width: 26 },
      { width: 24 },
      { width: 20 },
      { width: 40 },
      { width: 12 },
      { width: 20 },
      { width: 20 },
      { width: 20 },
      { width: 28 },
    ],
    data: [
      [
        selHeaderExcel("Kode Nota"),
        selHeaderExcel("Waktu"),
        selHeaderExcel("Pelanggan"),
        selHeaderExcel("Metode Pembayaran"),
        selHeaderExcel("Referensi Bayar"),
        selHeaderExcel("Rincian Produk"),
        selHeaderExcel("Total Unit"),
        selHeaderExcel("Omzet (IDR)"),
        selHeaderExcel("Total HPP (IDR)"),
        selHeaderExcel("Laba Kotor (IDR)"),
        selHeaderExcel("Catatan"),
      ],
      ...penjualan.map((trx) => {
        let totalHppNota = 0;
        const daftarItem = trx.items
          .map((item) => {
            totalHppNota += item.hargaModalSatuan * item.jumlah;
            return `${item.namaProduk} (${item.jumlah}x)`;
          })
          .join(", ");
        return [
          { value: trx.kodeReferensi },
          { value: formatWaktuMutasi(trx.dibuatPada) },
          { value: trx.pelanggan },
          { value: formatLabelPembayaran(trx) },
          { value: trx.referensiPembayaran ?? "-" },
          { value: daftarItem },
          { value: trx.totalUnit, type: Number },
          { value: trx.totalPenjualan, type: Number, format: "#,##0" },
          { value: totalHppNota, type: Number, format: "#,##0" },
          {
            value: trx.totalPenjualan - totalHppNota,
            type: Number,
            format: "#,##0",
          },
          { value: trx.catatan },
        ];
      }),
    ],
  };

  const namaBerkas = `InventoriKu-Data_${tanggalHariIni}.xlsx`;
  await writeXlsxFile([
    sheetRingkasan,
    sheetDaftarStok,
    sheetMutasi,
    sheetPenjualan,
  ]).toFile(namaBerkas);
  return namaBerkas;
};
