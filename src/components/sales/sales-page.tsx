import {
  Banknote,
  ChevronRight,
  CreditCard,
  FileSpreadsheet,
  Info,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import {
  formatAngka,
  formatRupiah,
  formatTanggalSedang,
  formatWaktuMutasi,
} from "../../domain/formatters";
import {
  filterPenjualan,
  formatLabelPembayaran,
  hitungRingkasanPenjualan,
} from "../../domain/inventory-engine";
import type {
  FilterTanggal,
  MetodePembayaran,
  Penjualan,
} from "../../domain/types";
import { cn } from "../../utils/cn";
import { ReceiptPreviewModal } from "./receipt-preview-modal";
import { SaleDetailModal } from "./sale-detail-modal";

type FilterMetodeOption = MetodePembayaran | "semua";

interface FilterMetodeButtonProps {
  aktif: boolean;
  id: FilterMetodeOption;
  label: string;
  onSelect: (id: FilterMetodeOption) => void;
}

const FilterMetodeButton = ({
  id,
  label,
  aktif,
  onSelect,
}: FilterMetodeButtonProps) => {
  const handleClick = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return (
    <button
      className={cn(
        "rounded-full px-3 py-1 text-xs font-semibold transition-all",
        aktif
          ? "bg-white text-[#1B1416] shadow-xs"
          : "text-slate-600 hover:text-[#1B1416]"
      )}
      onClick={handleClick}
      type="button"
    >
      {label}
    </button>
  );
};

const FILTER_METODE_OPTIONS: Array<{ id: FilterMetodeOption; label: string }> =
  [
    { id: "semua", label: "Semua" },
    { id: "tunai", label: "Tunai" },
    { id: "non_tunai", label: "Non-Tunai" },
  ];

interface SaleTableRowProps {
  onLihatDetail: (trx: Penjualan) => void;
  transaksi: Penjualan;
}

const SaleTableRow = ({ transaksi, onLihatDetail }: SaleTableRowProps) => {
  const [itemUtama] = transaksi.items;
  const sisaItemLain = Math.max(transaksi.items.length - 1, 0);
  const adalahNonTunai =
    (transaksi.metodePembayaran ?? "tunai") === "non_tunai";
  const labelBayar = formatLabelPembayaran(transaksi);

  const handleBukaDetail = useCallback(() => {
    onLihatDetail(transaksi);
  }, [transaksi, onLihatDetail]);

  return (
    <tr
      className="transition-colors hover:bg-[#F8F5F0]/70"
      data-testid={`sale-row-${transaksi.kodeReferensi}`}
    >
      <td className="px-5 py-4 align-middle whitespace-nowrap">
        <p className="font-mono text-xs font-semibold text-[#1B1416]">
          {transaksi.kodeReferensi}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
          {formatWaktuMutasi(transaksi.dibuatPada)}
        </p>
      </td>

      <td className="px-4 py-4 align-middle">
        <p className="text-sm font-semibold text-slate-900">
          {transaksi.pelanggan}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
          {formatAngka(transaksi.totalUnit)} unit terjual
        </p>
      </td>

      <td className="px-4 py-4 align-middle">
        <p className="text-sm font-medium text-slate-800">
          {itemUtama?.namaProduk ?? "Produk terjual"}
        </p>
        {sisaItemLain > 0 ? (
          <span className="mt-1 inline-block rounded-md bg-[#F6EBEE] px-2 py-0.5 text-[11px] font-semibold text-[#6E1F2F]">
            +{sisaItemLain} produk lainnya
          </span>
        ) : (
          <p className="mt-0.5 font-mono text-xs text-slate-400">
            {itemUtama?.sku ?? ""}
          </p>
        )}
      </td>

      <td className="px-4 py-4 align-middle whitespace-nowrap">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
            adalahNonTunai
              ? "bg-[#6E1F2F]/10 text-[#6E1F2F]"
              : "bg-emerald-50 text-emerald-700"
          )}
        >
          {adalahNonTunai ? (
            <CreditCard className="h-3 w-3" />
          ) : (
            <Banknote className="h-3 w-3" />
          )}
          <span>{labelBayar}</span>
        </span>
        {transaksi.referensiPembayaran ? (
          <p className="mt-0.5 font-mono text-[11px] text-slate-400">
            {transaksi.referensiPembayaran}
          </p>
        ) : null}
      </td>

      <td className="px-4 py-4 text-right align-middle whitespace-nowrap">
        <p className="text-sm font-bold text-[#1B1416] tabular-nums">
          {formatRupiah(transaksi.totalPenjualan)}
        </p>
      </td>

      <td className="px-5 py-4 text-right align-middle whitespace-nowrap">
        <button
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#6E1F2F] transition-colors hover:border-[#6E1F2F]/30 hover:bg-[#F6EBEE]"
          onClick={handleBukaDetail}
          type="button"
        >
          <span>Lihat Detail</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  );
};

const SaleMobileCard = ({ transaksi, onLihatDetail }: SaleTableRowProps) => {
  const [itemUtama] = transaksi.items;
  const sisaItemLain = Math.max(transaksi.items.length - 1, 0);
  const adalahNonTunai =
    (transaksi.metodePembayaran ?? "tunai") === "non_tunai";
  const labelBayar = formatLabelPembayaran(transaksi);

  const handleBukaDetail = useCallback(() => {
    onLihatDetail(transaksi);
  }, [transaksi, onLihatDetail]);

  return (
    <article className="space-y-2.5 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#1B1416]">
            {transaksi.pelanggan}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-slate-500">
            {transaksi.kodeReferensi} •{" "}
            {formatWaktuMutasi(transaksi.dibuatPada)}
          </p>
        </div>
        <div className="text-right">
          <p className="shrink-0 text-sm font-bold text-[#6E1F2F] tabular-nums">
            {formatRupiah(transaksi.totalPenjualan)}
          </p>
          <span
            className={cn(
              "mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
              adalahNonTunai
                ? "bg-[#6E1F2F]/10 text-[#6E1F2F]"
                : "bg-emerald-50 text-emerald-700"
            )}
          >
            {labelBayar}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EDE6DD] bg-[#F8F5F0]/80 px-3 py-2 text-xs">
        <div className="min-w-0">
          <p className="truncate font-semibold text-[#1B1416]">
            {itemUtama?.namaProduk ?? "Produk terjual"}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {formatAngka(transaksi.totalUnit)} unit terjual
            {sisaItemLain > 0 ? ` • +${sisaItemLain} produk lainnya` : ""}
          </p>
        </div>
        <button
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#DFD4C8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#6E1F2F] transition-colors hover:bg-[#F6EBEE]"
          onClick={handleBukaDetail}
          type="button"
        >
          <span>Detail</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};

interface SalesPageProps {
  bisaEksporExcel?: boolean;
  filterTanggal: FilterTanggal;
  kataKunci: string;
  namaGudang: string;
  onBukaCatatPenjualan: () => void;
  onEksporExcel: () => void;
  penjualanList: Penjualan[];
  sedangEksporExcel: boolean;
  tampilkanLabaModal?: boolean;
}

export const SalesPage = ({
  bisaEksporExcel = true,
  tampilkanLabaModal = true,
  namaGudang,
  penjualanList,
  filterTanggal,
  kataKunci,
  onBukaCatatPenjualan,
  onEksporExcel,
  sedangEksporExcel,
}: SalesPageProps) => {
  const [penjualanDipilih, setPenjualanDipilih] = useState<Penjualan | null>(
    null
  );
  const [notaDipilih, setNotaDipilih] = useState<Penjualan | null>(null);
  const [contohNotaBuka, setContohNotaBuka] = useState(false);
  const [filterMetode, setFilterMetode] = useState<FilterMetodeOption>("semua");

  const penjualanTerfilter = useMemo(
    () =>
      filterPenjualan(penjualanList, {
        filterTanggal,
        kataKunci,
        metodePembayaran: filterMetode,
      }),
    [penjualanList, filterTanggal, kataKunci, filterMetode]
  );

  const ringkasan = useMemo(
    () => hitungRingkasanPenjualan(penjualanTerfilter),
    [penjualanTerfilter]
  );

  const handleTutupDetail = useCallback(() => {
    setPenjualanDipilih(null);
  }, []);

  const handleBukaContohNota = useCallback(() => {
    setNotaDipilih(null);
    setContohNotaBuka(true);
  }, []);

  const handleLihatNotaTransaksi = useCallback((trx: Penjualan) => {
    setPenjualanDipilih(null);
    setContohNotaBuka(false);
    setNotaDipilih(trx);
  }, []);

  const handleTutupPratinjauNota = useCallback(() => {
    setContohNotaBuka(false);
    setNotaDipilih(null);
  }, []);

  return (
    <div className="space-y-6">
      <div className="animate-hero-in flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-[#1B1416] sm:text-4xl">
            Ringkasan{" "}
            <span className="font-editorial-accent text-[38px] sm:text-[44px]">
              Penjualan
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Periode {formatTanggalSedang(filterTanggal.mulai)} –{" "}
            {formatTanggalSedang(filterTanggal.selesai)} • Mendukung pembayaran{" "}
            <strong>Tunai & Non-Tunai</strong> (QRIS, Transfer, E-Wallet,
            Debit).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-[#1B1416] transition-colors hover:bg-white"
            data-testid="btn-contoh-nota"
            onClick={handleBukaContohNota}
            type="button"
          >
            <Receipt className="h-4 w-4 text-[#6E1F2F]" />
            <span>Contoh Nota</span>
          </button>

          {bisaEksporExcel ? (
            <button
              className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-[#1B1416] transition-colors hover:bg-white disabled:opacity-60"
              data-testid="btn-ekspor-excel-penjualan"
              disabled={sedangEksporExcel}
              onClick={onEksporExcel}
              type="button"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
              <span>
                {sedangEksporExcel ? "Mengekspor..." : "Ekspor Excel"}
              </span>
            </button>
          ) : null}

          <button
            className="btn-royal-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
            onClick={onBukaCatatPenjualan}
            type="button"
          >
            <Plus className="h-4 w-4" />
            <span>Catat Penjualan Baru</span>
          </button>
        </div>
      </div>

      <section
        aria-label="Ringkasan penjualan periode"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <article className="glass-card glass-card-interactive animate-card-in stagger-1 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                Jumlah Nota Penjualan
              </p>
              <p
                className="mt-2 text-2xl font-bold tracking-tight text-[#1B1416] tabular-nums"
                data-testid="sales-count"
              >
                {formatAngka(ringkasan.jumlahTransaksi)}{" "}
                <span className="text-sm font-medium text-slate-400">nota</span>
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B1416]/6 text-[#1B1416]">
              <Receipt className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500 tabular-nums">
            {formatAngka(ringkasan.jumlahTunai)} tunai •{" "}
            {formatAngka(ringkasan.jumlahNonTunai)} non-tunai
          </p>
        </article>

        <article className="glass-card glass-card-interactive animate-card-in stagger-1 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                Total Barang Terjual
              </p>
              <p
                className="mt-2 text-2xl font-bold tracking-tight text-[#1B1416] tabular-nums"
                data-testid="sales-units"
              >
                {formatAngka(ringkasan.totalUnitTerjual)}{" "}
                <span className="text-sm font-medium text-slate-400">unit</span>
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
            Stok gudang langsung terpotong otomatis
          </p>
        </article>

        <article className="glass-card glass-card-interactive animate-card-in stagger-1 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                Total Penjualan (Omzet)
              </p>
              <p
                className="mt-2 text-2xl font-bold tracking-tight text-[#1B1416] tabular-nums"
                data-testid="sales-revenue"
              >
                {formatRupiah(ringkasan.totalOmzet)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
            Klik detail nota untuk melihat modal & laba kotor
          </p>
        </article>

        <article className="glass-card glass-card-interactive animate-card-in stagger-1 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                Tunai vs Non-Tunai
              </p>
              <p className="mt-2 text-lg font-bold tracking-tight text-emerald-700 tabular-nums">
                {formatRupiah(ringkasan.omzetTunai)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500 tabular-nums">
            Non-Tunai:{" "}
            <strong className="text-[#6E1F2F]">
              {formatRupiah(ringkasan.omzetNonTunai)}
            </strong>
          </p>
        </article>
      </section>

      <section
        aria-label="Daftar riwayat penjualan"
        className="glass-card animate-card-in stagger-3 overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold tracking-tight text-[#1B1416]">
                Daftar Penjualan
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
                {formatAngka(penjualanTerfilter.length)} transaksi
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Info className="h-3.5 w-3.5 text-[#6E1F2F]" />
              <span>
                Tampilan ringkas — klik <strong>Lihat Detail</strong> untuk
                rincian item, metode bayar, dan estimasi laba
              </span>
            </p>
          </div>

          <div className="inline-flex rounded-full bg-slate-200/60 p-1">
            {FILTER_METODE_OPTIONS.map((opsi) => (
              <FilterMetodeButton
                aktif={filterMetode === opsi.id}
                id={opsi.id}
                key={opsi.id}
                label={opsi.label}
                onSelect={setFilterMetode}
              />
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#EDE6DD] md:hidden">
          {penjualanTerfilter.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Belum ada transaksi penjualan
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Coba ubah rentang tanggal, filter metode pembayaran, atau catat
                penjualan baru.
              </p>
            </div>
          ) : (
            penjualanTerfilter.map((trx) => (
              <SaleMobileCard
                key={trx.id}
                onLihatDetail={setPenjualanDipilih}
                transaksi={trx}
              />
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F8F5F0]/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-5 py-3">Waktu & No. Nota</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Barang Terjual</th>
                <th className="px-4 py-3">Pembayaran</th>
                <th className="px-4 py-3 text-right">Total Penjualan</th>
                <th className="px-5 py-3 text-right">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {penjualanTerfilter.length === 0 ? (
                <tr>
                  <td className="px-5 py-14 text-center" colSpan={6}>
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-slate-800">
                        Belum ada transaksi penjualan
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Coba ubah rentang tanggal, filter metode pembayaran,
                        atau catat penjualan baru.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                penjualanTerfilter.map((trx) => (
                  <SaleTableRow
                    key={trx.id}
                    onLihatDetail={setPenjualanDipilih}
                    transaksi={trx}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <SaleDetailModal
        namaGudang={namaGudang}
        onLihatNota={handleLihatNotaTransaksi}
        onTutup={handleTutupDetail}
        penjualan={penjualanDipilih}
        tampilkanLabaModal={tampilkanLabaModal}
      />

      <ReceiptPreviewModal
        modeContoh={contohNotaBuka}
        namaGudang={namaGudang}
        onTutup={handleTutupPratinjauNota}
        penjualan={notaDipilih}
        terbuka={contohNotaBuka || notaDipilih !== null}
      />
    </div>
  );
};
