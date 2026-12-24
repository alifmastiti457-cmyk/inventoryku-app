import {
  Banknote,
  CreditCard,
  Download,
  MessageCircle,
  Printer,
  Receipt,
  X,
} from "lucide-react";
import { useCallback, useState } from "react";
import {
  formatAngka,
  formatRupiah,
  formatWaktuMutasi,
} from "../../domain/formatters";
import { formatLabelPembayaran } from "../../domain/inventory-engine";
import type { Penjualan } from "../../domain/types";
import { useEscapeKey } from "../../hooks/use-escape-key";
import { cn } from "../../utils/cn";
import { buatPesanNotaWhatsApp, buatUrlWhatsApp } from "../../utils/whatsapp";

type ModeContohNota = "tunai" | "non_tunai";

const buatContohNota = (mode: ModeContohNota): Penjualan => {
  const waktu = new Date().toISOString();
  if (mode === "non_tunai") {
    return {
      id: "contoh-nota-non-tunai",
      kodeReferensi: "PJL-2026-CONTOH-02",
      pelanggan: "Toko Berkah Jaya",
      items: [
        {
          produkId: "prd-01",
          sku: "SMB-BRS-5KG",
          namaProduk: "Beras Rojolele 5 kg",
          jumlah: 2,
          hargaJualSatuan: 78_000,
          hargaModalSatuan: 68_000,
        },
        {
          produkId: "prd-02",
          sku: "SMB-MYK-2L",
          namaProduk: "Minyak Goreng Sunco 2 liter",
          jumlah: 3,
          hargaJualSatuan: 48_000,
          hargaModalSatuan: 42_000,
        },
        {
          produkId: "prd-13",
          sku: "MNM-ULT-CKL",
          namaProduk: "Ultra Milk Cokelat 250 ml",
          jumlah: 6,
          hargaJualSatuan: 8400,
          hargaModalSatuan: 7200,
        },
      ],
      totalUnit: 11,
      totalPenjualan: 350_400,
      metodePembayaran: "non_tunai",
      kanalPembayaran: "qris",
      referensiPembayaran: "QRIS-882419",
      catatan: "Contoh nota pembayaran non-tunai (QRIS)",
      dibuatPada: waktu,
    };
  }

  return {
    id: "contoh-nota-tunai",
    kodeReferensi: "PJL-2026-CONTOH-01",
    pelanggan: "Ibu Rahma (Eceran)",
    items: [
      {
        produkId: "prd-01",
        sku: "SMB-BRS-5KG",
        namaProduk: "Beras Rojolele 5 kg",
        jumlah: 1,
        hargaJualSatuan: 78_000,
        hargaModalSatuan: 68_000,
      },
      {
        produkId: "prd-03",
        sku: "SMB-GUL-1KG",
        namaProduk: "Gulaku 1 kg",
        jumlah: 2,
        hargaJualSatuan: 20_000,
        hargaModalSatuan: 17_500,
      },
      {
        produkId: "prd-08",
        sku: "MIE-IDM-GRG",
        namaProduk: "Indomie Goreng 1 bungkus",
        jumlah: 10,
        hargaJualSatuan: 3300,
        hargaModalSatuan: 2800,
      },
    ],
    totalUnit: 13,
    totalPenjualan: 151_000,
    metodePembayaran: "tunai",
    uangDiterima: 200_000,
    catatan: "Contoh nota pembayaran tunai dengan kembalian",
    dibuatPada: waktu,
  };
};

const unduhNotaPdf = async (
  namaGudang: string,
  nota: Penjualan
): Promise<void> => {
  const { jsPDF } = await import("jspdf");
  const tinggiEstimasi = Math.max(148, 92 + nota.items.length * 10);
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [80, tinggiEstimasi],
  });

  const labelBayar = formatLabelPembayaran(nota);
  let y = 10;

  doc.setFont("courier", "bold");
  doc.setFontSize(11);
  doc.text("INVENTORIKU", 40, y, { align: "center" });
  y += 4.5;

  doc.setFont("courier", "normal");
  doc.setFontSize(8);
  doc.text(namaGudang, 40, y, { align: "center" });
  y += 4;
  doc.text("------------------------------------", 40, y, { align: "center" });
  y += 4.5;

  doc.text(`No. Nota : ${nota.kodeReferensi}`, 6, y);
  y += 4;
  doc.text(`Waktu    : ${formatWaktuMutasi(nota.dibuatPada)}`, 6, y);
  y += 4;
  doc.text(`Pelanggan: ${nota.pelanggan}`, 6, y);
  y += 4;
  doc.text(`Bayar    : ${labelBayar}`, 6, y);
  y += 4;
  if (nota.referensiPembayaran) {
    doc.text(`Ref      : ${nota.referensiPembayaran}`, 6, y);
    y += 4;
  }

  doc.text("------------------------------------", 40, y, { align: "center" });
  y += 4.5;

  for (const item of nota.items) {
    doc.setFont("courier", "bold");
    doc.text(item.namaProduk.slice(0, 32), 6, y);
    y += 3.8;
    doc.setFont("courier", "normal");
    doc.text(
      `${formatAngka(item.jumlah)} x ${formatRupiah(item.hargaJualSatuan)}`,
      6,
      y
    );
    doc.text(formatRupiah(item.jumlah * item.hargaJualSatuan), 74, y, {
      align: "right",
    });
    y += 4.8;
  }

  doc.text("------------------------------------", 40, y, { align: "center" });
  y += 5;

  doc.setFont("courier", "bold");
  doc.setFontSize(9.5);
  doc.text("TOTAL", 6, y);
  doc.text(formatRupiah(nota.totalPenjualan), 74, y, { align: "right" });
  y += 4.5;

  doc.setFont("courier", "normal");
  doc.setFontSize(8);
  if (
    (nota.metodePembayaran ?? "tunai") === "tunai" &&
    nota.uangDiterima !== undefined
  ) {
    const kembalian = Math.max(0, nota.uangDiterima - nota.totalPenjualan);
    doc.text("Tunai Diterima", 6, y);
    doc.text(formatRupiah(nota.uangDiterima), 74, y, { align: "right" });
    y += 4;
    doc.text("Kembalian", 6, y);
    doc.text(formatRupiah(kembalian), 74, y, { align: "right" });
    y += 4;
  }

  y += 3;
  doc.text("------------------------------------", 40, y, { align: "center" });
  y += 4.5;
  doc.text("Terima kasih telah berbelanja!", 40, y, { align: "center" });

  doc.save(`Nota-${nota.kodeReferensi}.pdf`);
};

interface ReceiptPaperProps {
  namaGudang: string;
  nota: Penjualan;
}

const ReceiptPaper = ({ namaGudang, nota }: ReceiptPaperProps) => {
  const adalahNonTunai = (nota.metodePembayaran ?? "tunai") === "non_tunai";
  const labelBayar = formatLabelPembayaran(nota);
  const kembalian =
    !adalahNonTunai && nota.uangDiterima !== undefined
      ? Math.max(0, nota.uangDiterima - nota.totalPenjualan)
      : null;

  return (
    <div
      className="receipt-print-area mx-auto w-full max-w-[360px] rounded-2xl border border-[#DFD4C8] bg-[#FFFDF9] p-5 font-mono text-xs text-[#1B1416] shadow-md"
      data-testid="receipt-paper"
    >
      <div className="border-b border-dashed border-slate-300 pb-3.5 text-center">
        <p className="text-base font-extrabold tracking-widest text-[#6E1F2F]">
          INVENTORIKU
        </p>
        <p className="mt-0.5 font-sans text-[11px] font-medium text-slate-500">
          {namaGudang} • Nota Penjualan
        </p>
        <span
          className={cn(
            "mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-sans text-[11px] font-semibold",
            adalahNonTunai
              ? "bg-[#6E1F2F]/10 text-[#6E1F2F]"
              : "bg-emerald-100 text-emerald-800"
          )}
        >
          {adalahNonTunai ? (
            <CreditCard className="h-3 w-3" />
          ) : (
            <Banknote className="h-3 w-3" />
          )}
          <span>LUNAS • {labelBayar}</span>
        </span>
      </div>

      <div className="space-y-1 border-b border-dashed border-slate-300 py-3 text-[11px]">
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">No. Nota</span>
          <span className="font-bold">{nota.kodeReferensi}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Waktu</span>
          <span className="tabular-nums">
            {formatWaktuMutasi(nota.dibuatPada)}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Pelanggan</span>
          <span className="text-right font-semibold">{nota.pelanggan}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Metode Bayar</span>
          <span className="font-semibold">{labelBayar}</span>
        </div>
        {nota.referensiPembayaran ? (
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Ref. Bayar</span>
            <span className="font-semibold">{nota.referensiPembayaran}</span>
          </div>
        ) : null}
      </div>

      <div className="space-y-2.5 border-b border-dashed border-slate-300 py-3">
        {nota.items.map((item) => (
          <div key={`${nota.id}-${item.produkId}`}>
            <p className="font-sans text-xs font-semibold text-[#1B1416]">
              {item.namaProduk}
            </p>
            <div className="mt-0.5 flex justify-between text-[11px] text-slate-600 tabular-nums">
              <span>
                {formatAngka(item.jumlah)} ×{" "}
                {formatRupiah(item.hargaJualSatuan)}
              </span>
              <span className="font-bold text-[#1B1416]">
                {formatRupiah(item.jumlah * item.hargaJualSatuan)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5 border-b border-dashed border-slate-300 py-3">
        <div className="flex justify-between text-[11px] text-slate-600">
          <span>Total Item</span>
          <span className="tabular-nums">
            {formatAngka(nota.totalUnit)} unit
          </span>
        </div>
        <div className="flex justify-between text-sm font-extrabold text-[#1B1416] tabular-nums">
          <span>TOTAL BAYAR</span>
          <span className="text-[#6E1F2F]">
            {formatRupiah(nota.totalPenjualan)}
          </span>
        </div>
        {kembalian !== null && nota.uangDiterima !== undefined ? (
          <>
            <div className="flex justify-between text-[11px] text-slate-600 tabular-nums">
              <span>Tunai Diterima</span>
              <span>{formatRupiah(nota.uangDiterima)}</span>
            </div>
            <div className="flex justify-between text-[11px] font-bold text-emerald-700 tabular-nums">
              <span>Kembalian</span>
              <span>{formatRupiah(kembalian)}</span>
            </div>
          </>
        ) : null}
      </div>

      <div className="pt-3 text-center">
        <p className="font-sans text-[11px] text-slate-500">
          Stok gudang otomatis diperbarui.
        </p>
        <p className="mt-0.5 font-sans text-[11px] font-semibold text-[#1B1416]">
          Terima kasih telah berbelanja!
        </p>
      </div>
    </div>
  );
};

interface ReceiptPreviewModalProps {
  modeContoh?: boolean;
  namaGudang: string;
  onTutup: () => void;
  penjualan: Penjualan | null;
  terbuka: boolean;
}

export const ReceiptPreviewModal = ({
  terbuka,
  modeContoh = false,
  namaGudang,
  penjualan,
  onTutup,
}: ReceiptPreviewModalProps) => {
  const [modeContohAktif, setModeContohAktif] =
    useState<ModeContohNota>("tunai");
  const [sedangUnduhPdf, setSedangUnduhPdf] = useState(false);

  useEscapeKey(terbuka, onTutup);

  const handlePilihContohTunai = useCallback(() => {
    setModeContohAktif("tunai");
  }, []);

  const handlePilihContohNonTunai = useCallback(() => {
    setModeContohAktif("non_tunai");
  }, []);

  const notaAktif = modeContoh ? buatContohNota(modeContohAktif) : penjualan;

  const handleKirimWa = useCallback(() => {
    if (!notaAktif) {
      return;
    }
    const pesan = buatPesanNotaWhatsApp({ namaGudang, penjualan: notaAktif });
    const url = buatUrlWhatsApp(pesan);
    window.open(url, "_blank", "noopener,noreferrer");
  }, [namaGudang, notaAktif]);

  const handleUnduhPdf = useCallback(async () => {
    if (!notaAktif) {
      return;
    }
    setSedangUnduhPdf(true);
    try {
      await unduhNotaPdf(namaGudang, notaAktif);
    } finally {
      setSedangUnduhPdf(false);
    }
  }, [namaGudang, notaAktif]);

  const handleCetak = useCallback(() => {
    window.print();
  }, []);

  if (!(terbuka && notaAktif)) {
    return null;
  }

  return (
    <div
      aria-labelledby="judul-pratinjau-nota"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
    >
      <button
        aria-label="Tutup pratinjau nota"
        className="fixed inset-0 bg-[#1B1416]/50 backdrop-blur-xs"
        onClick={onTutup}
        tabIndex={-1}
        type="button"
      />
      <div className="modal-glass-panel relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h2
                className="text-base font-bold text-[#1B1416]"
                id="judul-pratinjau-nota"
              >
                {modeContoh ? "Contoh Nota Penjualan" : "Pratinjau Nota"}
              </h2>
              <p className="text-xs text-slate-500">
                {modeContoh
                  ? "Simulasi tampilan struk untuk pembayaran Tunai & Non-Tunai"
                  : `Struk transaksi ${notaAktif.kodeReferensi}`}
              </p>
            </div>
          </div>

          <button
            aria-label="Tutup pratinjau nota"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            onClick={onTutup}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {modeContoh ? (
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F8F5F0] p-1">
              <button
                aria-pressed={modeContohAktif === "tunai"}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors",
                  modeContohAktif === "tunai"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
                data-testid="btn-contoh-nota-tunai"
                onClick={handlePilihContohTunai}
                type="button"
              >
                <Banknote className="h-4 w-4" />
                <span>Contoh Tunai</span>
              </button>
              <button
                aria-pressed={modeContohAktif === "non_tunai"}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors",
                  modeContohAktif === "non_tunai"
                    ? "bg-[#6E1F2F] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
                data-testid="btn-contoh-nota-non-tunai"
                onClick={handlePilihContohNonTunai}
                type="button"
              >
                <CreditCard className="h-4 w-4" />
                <span>Contoh Non-Tunai (QRIS)</span>
              </button>
            </div>
          ) : null}

          <ReceiptPaper namaGudang={namaGudang} nota={notaAktif} />

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              onClick={handleCetak}
              type="button"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Cetak</span>
            </button>

            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#6E1F2F]/30 bg-[#F6EBEE]/70 px-3.5 py-2 text-xs font-semibold text-[#6E1F2F] transition-colors hover:bg-[#6E1F2F] hover:text-white disabled:opacity-60"
              data-testid="btn-unduh-nota-pdf"
              disabled={sedangUnduhPdf}
              onClick={handleUnduhPdf}
              type="button"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{sedangUnduhPdf ? "Menyiapkan..." : "Unduh PDF"}</span>
            </button>

            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/30 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600 hover:text-white"
              onClick={handleKirimWa}
              type="button"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Kirim WA</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
