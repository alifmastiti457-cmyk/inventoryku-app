import {
  formatAngka,
  formatRupiah,
  formatWaktuMutasi,
} from "../domain/formatters";
import type { Penjualan, PeringatanStok } from "../domain/types";

const REGEX_NON_DIGIT = /\D+/gu;

export const normalisasiNomorWhatsApp = (raw?: string): string => {
  if (!raw) {
    return "";
  }
  const digit = raw.replace(REGEX_NON_DIGIT, "");
  if (digit.length === 0) {
    return "";
  }
  if (digit.startsWith("0")) {
    return `62${digit.slice(1)}`;
  }
  return digit;
};

export const buatUrlWhatsApp = (
  pesan: string,
  nomorTujuan?: string
): string => {
  const nomor = normalisasiNomorWhatsApp(nomorTujuan);
  const encoded = encodeURIComponent(pesan);
  return nomor.length > 0
    ? `https://wa.me/${nomor}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
};

export const buatPesanPeringatanWhatsApp = (params: {
  namaGudang: string;
  peringatanList: PeringatanStok[];
}): string => {
  const { namaGudang, peringatanList } = params;
  const barisItem = peringatanList.map((item, idx) => {
    const label = item.status === "habis" ? "HABIS" : "MENIPIS";
    return `${idx + 1}. [${label}] ${item.produk.nama} (${item.produk.sku}) — Sisa: ${formatAngka(item.produk.stok)} ${item.produk.satuan}, Saran restok: +${formatAngka(item.rekomendasiRestok)} ${item.produk.satuan}`;
  });

  const totalEstimasi = peringatanList.reduce(
    (acc, item) =>
      acc + item.rekomendasiRestok * item.produk.hargaModalRataRata,
    0
  );

  return [
    `*PERINGATAN STOK INVENTORIKU — ${namaGudang}*`,
    `Total ${peringatanList.length} SKU perlu segera direstok:`,
    "",
    ...barisItem,
    "",
    `Estimasi anggaran restok: *${formatRupiah(totalEstimasi)}*`,
  ].join("\n");
};

export const buatPesanNotaWhatsApp = (params: {
  namaGudang: string;
  penjualan: Penjualan;
}): string => {
  const { namaGudang, penjualan } = params;
  const barisItem = penjualan.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.namaProduk} (${formatAngka(item.jumlah)}x @ ${formatRupiah(item.hargaJualSatuan)}) = ${formatRupiah(item.jumlah * item.hargaJualSatuan)}`
  );

  return [
    `*NOTA PENJUALAN — ${namaGudang}*`,
    `No. Nota: ${penjualan.kodeReferensi}`,
    `Waktu: ${formatWaktuMutasi(penjualan.dibuatPada)}`,
    `Pelanggan: ${penjualan.pelanggan}`,
    "",
    ...barisItem,
    "",
    `*Total Pembayaran: ${formatRupiah(penjualan.totalPenjualan)}*`,
    "Terima kasih telah berbelanja!",
  ].join("\n");
};
