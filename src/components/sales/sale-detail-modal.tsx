import {
  Banknote,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Receipt,
  TrendingUp,
  X,
} from "lucide-react";
import { useCallback } from "react";
import {
  formatAngka,
  formatRupiah,
  formatWaktuMutasi,
} from "../../domain/formatters";
import { formatLabelPembayaran } from "../../domain/inventory-engine";
import type { Penjualan } from "../../domain/types";
import { useEscapeKey } from "../../hooks/use-escape-key";
import { buatPesanNotaWhatsApp, buatUrlWhatsApp } from "../../utils/whatsapp";

interface SaleDetailModalProps {
  namaGudang: string;
  onLihatNota?: (trx: Penjualan) => void;
  onTutup: () => void;
  penjualan: Penjualan | null;
  tampilkanLabaModal?: boolean;
}

export const SaleDetailModal = ({
  namaGudang,
  penjualan,
  onLihatNota,
  onTutup,
  tampilkanLabaModal = true,
}: SaleDetailModalProps) => {
  useEscapeKey(penjualan !== null, onTutup);

  const handleKirimStrukWa = useCallback(() => {
    if (!penjualan) {
      return;
    }
    const pesan = buatPesanNotaWhatsApp({ namaGudang, penjualan });
    const url = buatUrlWhatsApp(pesan);
    window.open(url, "_blank", "noopener,noreferrer");
  }, [namaGudang, penjualan]);

  const handleBukaNota = useCallback(() => {
    if (penjualan && onLihatNota) {
      onLihatNota(penjualan);
    }
  }, [penjualan, onLihatNota]);

  if (!penjualan) {
    return null;
  }

  let totalHpp = 0;
  for (const item of penjualan.items) {
    totalHpp += item.hargaModalSatuan * item.jumlah;
  }
  const estimasiLabaKotor = penjualan.totalPenjualan - totalHpp;
  const marginPersen =
    penjualan.totalPenjualan > 0
      ? Math.round((estimasiLabaKotor / penjualan.totalPenjualan) * 100)
      : 0;
  const adalahNonTunai =
    (penjualan.metodePembayaran ?? "tunai") === "non_tunai";
  const labelBayar = formatLabelPembayaran(penjualan);
  const kembalianTunai =
    !adalahNonTunai && penjualan.uangDiterima !== undefined
      ? Math.max(0, penjualan.uangDiterima - penjualan.totalPenjualan)
      : null;

  return (
    <div
      aria-labelledby="judul-detail-penjualan"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
    >
      <button
        aria-label="Tutup detail penjualan"
        className="fixed inset-0 bg-[#1B1416]/45 backdrop-blur-xs"
        onClick={onTutup}
        tabIndex={-1}
        type="button"
      />
      <div className="modal-glass-panel relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h2
                className="text-lg font-bold text-[#1B1416]"
                id="judul-detail-penjualan"
              >
                Detail Penjualan {penjualan.kodeReferensi}
              </h2>
              <p className="text-xs text-slate-500">
                {formatWaktuMutasi(penjualan.dibuatPada)} •{" "}
                {penjualan.pelanggan}
              </p>
            </div>
          </div>

          <button
            aria-label="Tutup detail penjualan"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            onClick={onTutup}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3 text-xs text-emerald-800">
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Stok Gudang Sudah Terpotong Otomatis</span>
            </p>
            <p className="mt-1 text-emerald-700/90">
              Sebanyak <strong>{formatAngka(penjualan.totalUnit)} unit</strong>{" "}
              telah dikurangi dari stok aktif dan dicatat permanen sebagai
              Mutasi Keluar (Penjualan).
            </p>
          </div>

          <div>
            <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Barang yang Dibeli
            </h3>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8F5F0] font-semibold text-slate-500">
                    <th className="px-4 py-2.5">Produk</th>
                    <th className="px-3 py-2.5 text-right">Jumlah</th>
                    <th className="px-3 py-2.5 text-right">Harga Jual</th>
                    <th className="px-4 py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {penjualan.items.map((item) => (
                    <tr key={`${penjualan.id}-${item.produkId}`}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {item.namaProduk}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {item.sku}
                          {tampilkanLabaModal
                            ? ` • Modal ${formatRupiah(item.hargaModalSatuan)}`
                            : ""}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-slate-800 tabular-nums">
                        {formatAngka(item.jumlah)}
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap text-slate-700 tabular-nums">
                        {formatRupiah(item.hargaJualSatuan)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold whitespace-nowrap text-[#1B1416] tabular-nums">
                        {formatRupiah(item.hargaJualSatuan * item.jumlah)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8F5F0] p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <TrendingUp className="h-3.5 w-3.5 text-[#6E1F2F]" />
              <span>Ringkasan Keuangan Sederhana</span>
            </h3>

            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-800">
                    Metode Pembayaran
                  </p>
                  {penjualan.referensiPembayaran ? (
                    <p className="font-mono text-[11px] text-slate-500">
                      Ref: {penjualan.referensiPembayaran}
                    </p>
                  ) : null}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#6E1F2F] ring-1 ring-slate-200">
                  {adalahNonTunai ? (
                    <CreditCard className="h-3 w-3" />
                  ) : (
                    <Banknote className="h-3 w-3" />
                  )}
                  <span>{labelBayar}</span>
                </span>
              </div>

              {kembalianTunai !== null &&
              penjualan.uangDiterima !== undefined ? (
                <div className="flex items-start justify-between gap-4">
                  <p className="font-semibold text-slate-800">
                    Tunai Diterima / Kembalian
                  </p>
                  <span className="font-semibold whitespace-nowrap text-slate-700 tabular-nums">
                    {formatRupiah(penjualan.uangDiterima)} /{" "}
                    {formatRupiah(kembalianTunai)}
                  </span>
                </div>
              ) : null}

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-800">
                    Total Penjualan (Omzet)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Total uang yang dibayarkan pelanggan untuk nota ini
                  </p>
                </div>
                <span className="text-sm font-bold whitespace-nowrap text-[#1B1416] tabular-nums">
                  {formatRupiah(penjualan.totalPenjualan)}
                </span>
              </div>

              {tampilkanLabaModal ? (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-800">
                        Total Harga Modal (HPP)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Modal pokok barang berdasarkan Biaya Rata-Rata
                        Tertimbang
                      </p>
                    </div>
                    <span className="font-semibold whitespace-nowrap text-slate-700 tabular-nums">
                      {formatRupiah(totalHpp)}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-4 border-t border-slate-200 pt-2.5">
                    <div>
                      <p className="font-bold text-emerald-800">
                        Estimasi Laba Kotor
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Selisih penjualan dikurangi modal barang (margin{" "}
                        {marginPersen}%)
                      </p>
                    </div>
                    <span
                      className="text-base font-bold whitespace-nowrap text-emerald-700 tabular-nums"
                      data-testid="detail-laba-kotor"
                    >
                      {formatRupiah(estimasiLabaKotor)}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          {penjualan.catatan ? (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
              <p className="font-semibold text-slate-500">Catatan Transaksi</p>
              <p className="mt-1 text-slate-800">{penjualan.catatan}</p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            {onLihatNota ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#6E1F2F]/30 bg-[#F6EBEE]/70 px-4 py-2 text-xs font-semibold text-[#6E1F2F] transition-colors hover:bg-[#6E1F2F] hover:text-white"
                data-testid="btn-lihat-nota-transaksi"
                onClick={handleBukaNota}
                type="button"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>Lihat Nota / Cetak</span>
              </button>
            ) : null}
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/30 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600 hover:text-white"
              data-testid="btn-kirim-wa-nota"
              onClick={handleKirimStrukWa}
              type="button"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Kirim Struk ke WA</span>
            </button>
            <button
              className="rounded-xl bg-[#1B1416] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#33272A]"
              onClick={onTutup}
              type="button"
            >
              Tutup Detail
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
