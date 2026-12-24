import {
  ChevronDown,
  FileSpreadsheet,
  Filter,
  Minus,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { ChangeEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { formatAngka, formatRupiah } from "../../domain/formatters";
import {
  ambilDaftarKategori,
  filterProdukStok,
  hitungNilaiPersediaan,
  tentukanStatusStok,
} from "../../domain/inventory-engine";
import type { Produk, StatusStokProduk } from "../../domain/types";
import { cn } from "../../utils/cn";
import { ProductThumbnail } from "../shared/product-thumbnail";

type FilterStatusOptionId = StatusStokProduk | "semua";

const BADGE_STATUS_STYLE: Record<
  StatusStokProduk,
  { label: string; badgeClass: string; dotClass: string }
> = {
  aman: {
    label: "Aman",
    badgeClass: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  menipis: {
    label: "Menipis",
    badgeClass: "border-amber-200/80 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  habis: {
    label: "Habis",
    badgeClass: "border-rose-200/80 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
  },
};

interface StatusPillButtonProps {
  aktif: boolean;
  dotClass?: string;
  id: FilterStatusOptionId;
  jumlah: number;
  label: string;
  onSelect: (status: FilterStatusOptionId) => void;
}

const StatusPillButton = ({
  id,
  label,
  jumlah,
  aktif,
  dotClass,
  onSelect,
}: StatusPillButtonProps) => {
  const handleClick = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return (
    <button
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
        aktif
          ? "border-[#6E1F2F] bg-[#6E1F2F] text-white shadow-sm shadow-[#6E1F2F]/25"
          : "glass-pill border-white/90 text-slate-700 hover:bg-white"
      )}
      onClick={handleClick}
      type="button"
    >
      {dotClass ? (
        <span
          className={cn("h-2 w-2 rounded-full", aktif ? "bg-white" : dotClass)}
        />
      ) : null}
      <span>{label}</span>
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
          aktif ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
        )}
      >
        {jumlah}
      </span>
    </button>
  );
};

interface StockRowProps {
  bisaEditStok: boolean;
  onEditProduk: (produk: Produk) => void;
  onHapusProduk: (produk: Produk) => void;
  onKurangiStok: (produk: Produk) => void;
  onTambahStok: (produk: Produk) => void;
  produk: Produk;
}

const StockRow = ({
  bisaEditStok,
  produk,
  onEditProduk,
  onTambahStok,
  onKurangiStok,
  onHapusProduk,
}: StockRowProps) => {
  const status = tentukanStatusStok(produk);
  const gayaStatus = BADGE_STATUS_STYLE[status];

  const handleEdit = useCallback(() => {
    onEditProduk(produk);
  }, [produk, onEditProduk]);

  const handleTambah = useCallback(() => {
    onTambahStok(produk);
  }, [produk, onTambahStok]);

  const handleKurang = useCallback(() => {
    onKurangiStok(produk);
  }, [produk, onKurangiStok]);

  const handleHapus = useCallback(() => {
    onHapusProduk(produk);
  }, [produk, onHapusProduk]);

  return (
    <tr
      className="transition-colors hover:bg-[#F8F5F0]/70"
      data-testid={`stock-row-${produk.sku}`}
    >
      <td className="px-5 py-3.5 align-middle">
        <span className="inline-block rounded-lg border border-slate-200/80 bg-[#F8F5F0] px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap text-[#1B1416]">
          {produk.sku}
        </span>
      </td>

      <td className="px-4 py-3.5 align-middle">
        <div className="flex items-center gap-2.5">
          <ProductThumbnail alt={produk.nama} src={produk.gambarUrl} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">
              {produk.nama}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              Batas min. {formatAngka(produk.batasStokMinimum)} {produk.satuan}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3.5 align-middle">
        <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700">
          {produk.kategori}
        </span>
      </td>

      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap">
        <p className="text-sm font-semibold text-[#1B1416] tabular-nums">
          {formatRupiah(produk.hargaJual)}
        </p>
        {bisaEditStok ? (
          <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            HPP {formatRupiah(produk.hargaModalRataRata)}
          </p>
        ) : null}
      </td>

      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap">
        <p className="text-sm font-bold text-[#1B1416] tabular-nums">
          {formatAngka(produk.stok)}{" "}
          <span className="text-xs font-medium text-slate-500">
            {produk.satuan}
          </span>
        </p>
        {bisaEditStok ? (
          <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            Nilai {formatRupiah(produk.stok * produk.hargaModalRataRata)}
          </p>
        ) : null}
      </td>

      <td className="px-4 py-3.5 align-middle">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
            gayaStatus.badgeClass
          )}
        >
          <span
            className={cn("h-1.5 w-1.5 rounded-full", gayaStatus.dotClass)}
          />
          <span>{gayaStatus.label}</span>
        </span>
      </td>

      {bisaEditStok ? (
        <td className="px-5 py-3.5 text-right align-middle">
          <div className="inline-flex items-center justify-end gap-1.5">
            <button
              aria-label={`Tambah stok ${produk.nama}`}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white"
              onClick={handleTambah}
              title="Tambah stok manual (Barang Masuk)"
              type="button"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah</span>
            </button>

            <button
              aria-label={`Kurangi stok ${produk.nama}`}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-orange-200 bg-orange-50/70 px-2.5 text-xs font-semibold text-orange-700 transition-colors hover:bg-orange-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-orange-50/70 disabled:hover:text-orange-700"
              disabled={produk.stok === 0}
              onClick={handleKurang}
              title={
                produk.stok === 0
                  ? "Stok sudah 0, tidak dapat dikurangi"
                  : "Kurangi stok manual (Barang Keluar)"
              }
              type="button"
            >
              <Minus className="h-3.5 w-3.5" />
              <span>Kurang</span>
            </button>

            <button
              aria-label={`Edit ${produk.nama}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[#6E1F2F]/40 hover:bg-[#F6EBEE] hover:text-[#6E1F2F]"
              data-testid={`btn-edit-${produk.sku}`}
              onClick={handleEdit}
              title="Edit detail & harga jual produk"
              type="button"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>

            <button
              aria-label={`Hapus ${produk.nama}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              onClick={handleHapus}
              title="Hapus item dari daftar stok"
              type="button"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </td>
      ) : null}
    </tr>
  );
};

const StockMobileCard = ({
  bisaEditStok,
  produk,
  onEditProduk,
  onTambahStok,
  onKurangiStok,
  onHapusProduk,
}: StockRowProps) => {
  const status = tentukanStatusStok(produk);
  const gayaStatus = BADGE_STATUS_STYLE[status];

  const handleEdit = useCallback(() => {
    onEditProduk(produk);
  }, [produk, onEditProduk]);

  const handleTambah = useCallback(() => {
    onTambahStok(produk);
  }, [produk, onTambahStok]);

  const handleKurang = useCallback(() => {
    onKurangiStok(produk);
  }, [produk, onKurangiStok]);

  const handleHapus = useCallback(() => {
    onHapusProduk(produk);
  }, [produk, onHapusProduk]);

  return (
    <article
      className="space-y-3 p-4"
      data-testid={`stock-card-mobile-${produk.sku}`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <ProductThumbnail alt={produk.nama} src={produk.gambarUrl} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#1B1416]">
              {produk.nama}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
              <span className="rounded bg-[#F8F5F0] px-1.5 py-0.5 font-mono font-semibold text-[#1B1416]">
                {produk.sku}
              </span>
              <span>•</span>
              <span className="truncate">{produk.kategori}</span>
            </div>
          </div>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
            gayaStatus.badgeClass
          )}
        >
          <span
            className={cn("h-1.5 w-1.5 rounded-full", gayaStatus.dotClass)}
          />
          <span>{gayaStatus.label}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-[#EDE6DD] bg-[#F8F5F0]/80 px-3 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            Harga Satuan
          </p>
          <p className="mt-0.5 text-sm font-bold text-[#1B1416] tabular-nums">
            {formatRupiah(produk.hargaJual)}
          </p>
          {bisaEditStok ? (
            <p className="text-[11px] text-slate-500 tabular-nums">
              HPP {formatRupiah(produk.hargaModalRataRata)}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-[#EDE6DD] bg-[#F8F5F0]/80 px-3 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            Jumlah Stok
          </p>
          <p className="mt-0.5 text-sm font-bold text-[#1B1416] tabular-nums">
            {formatAngka(produk.stok)}{" "}
            <span className="text-xs font-medium text-slate-500">
              {produk.satuan}
            </span>
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            Min. {formatAngka(produk.batasStokMinimum)} {produk.satuan}
          </p>
        </div>
      </div>

      {bisaEditStok ? (
        <div className="flex items-center gap-2">
          <button
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white"
            onClick={handleTambah}
            type="button"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah</span>
          </button>

          <button
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/70 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
            disabled={produk.stok === 0}
            onClick={handleKurang}
            type="button"
          >
            <Minus className="h-3.5 w-3.5" />
            <span>Kurang</span>
          </button>

          <button
            aria-label={`Edit ${produk.nama}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[#6E1F2F]/40 hover:bg-[#F6EBEE] hover:text-[#6E1F2F]"
            onClick={handleEdit}
            type="button"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            aria-label={`Hapus ${produk.nama}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            onClick={handleHapus}
            type="button"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </article>
  );
};

interface StockListPageProps {
  bisaEditStok?: boolean;
  kataKunci: string;
  onBukaTambahProduk: () => void;
  onEksporExcel: () => void;
  onKurangiStokProduk: (produk: Produk) => void;
  onMintaEditProduk: (produk: Produk) => void;
  onMintaHapusProduk: (produk: Produk) => void;
  onTambahStokProduk: (produk: Produk) => void;
  onUbahKataKunci: (nilai: string) => void;
  produkList: Produk[];
  sedangEksporExcel: boolean;
}

export const StockListPage = ({
  bisaEditStok = true,
  produkList,
  kataKunci,
  onUbahKataKunci,
  onBukaTambahProduk,
  onEksporExcel,
  sedangEksporExcel,
  onTambahStokProduk,
  onKurangiStokProduk,
  onMintaEditProduk,
  onMintaHapusProduk,
}: StockListPageProps) => {
  const [kategoriAktif, setKategoriAktif] = useState("semua");
  const [statusAktif, setStatusAktif] = useState<FilterStatusOptionId>("semua");

  const daftarKategori = useMemo(
    () => ambilDaftarKategori(produkList),
    [produkList]
  );

  const ringkasanStatus = useMemo(() => {
    let aman = 0;
    let menipis = 0;
    let habis = 0;
    let totalUnit = 0;

    for (const produk of produkList) {
      totalUnit += produk.stok;
      const st = tentukanStatusStok(produk);
      if (st === "aman") {
        aman += 1;
      } else if (st === "menipis") {
        menipis += 1;
      } else {
        habis += 1;
      }
    }

    return {
      aman,
      menipis,
      habis,
      totalUnit,
      nilaiTotal: hitungNilaiPersediaan(produkList),
    };
  }, [produkList]);

  const produkTerfilter = useMemo(
    () =>
      filterProdukStok(produkList, {
        kataKunci,
        kategori: kategoriAktif,
        status: statusAktif,
      }),
    [produkList, kataKunci, kategoriAktif, statusAktif]
  );

  const handleUbahCariTabel = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onUbahKataKunci(event.target.value);
    },
    [onUbahKataKunci]
  );

  const handleBersihkanCari = useCallback(() => {
    onUbahKataKunci("");
  }, [onUbahKataKunci]);

  const handleUbahKategori = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      setKategoriAktif(event.target.value);
    },
    []
  );

  const handleResetFilter = useCallback(() => {
    onUbahKataKunci("");
    setKategoriAktif("semua");
    setStatusAktif("semua");
  }, [onUbahKataKunci]);

  const adaFilterAktif =
    kataKunci.trim().length > 0 ||
    kategoriAktif !== "semua" ||
    statusAktif !== "semua";

  return (
    <div className="space-y-6">
      <div className="animate-hero-in flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-[#1B1416] sm:text-4xl">
            Daftar{" "}
            <span className="font-editorial-accent text-[38px] sm:text-[44px]">
              Stok
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 tabular-nums">
            {formatAngka(produkList.length)} SKU aktif •{" "}
            {formatAngka(ringkasanStatus.totalUnit)} total unit
            {bisaEditStok ? (
              <>
                {" "}
                • Nilai persediaan{" "}
                <strong className="text-[#1B1416]">
                  {formatRupiah(ringkasanStatus.nilaiTotal)}
                </strong>
              </>
            ) : (
              " • Mode lihat stok (Kasir)"
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusPillButton
            aktif={statusAktif === "semua"}
            id="semua"
            jumlah={produkList.length}
            label="Semua"
            onSelect={setStatusAktif}
          />
          <StatusPillButton
            aktif={statusAktif === "aman"}
            dotClass="bg-emerald-500"
            id="aman"
            jumlah={ringkasanStatus.aman}
            label="Aman"
            onSelect={setStatusAktif}
          />
          <StatusPillButton
            aktif={statusAktif === "menipis"}
            dotClass="bg-amber-500"
            id="menipis"
            jumlah={ringkasanStatus.menipis}
            label="Menipis"
            onSelect={setStatusAktif}
          />
          <StatusPillButton
            aktif={statusAktif === "habis"}
            dotClass="bg-rose-500"
            id="habis"
            jumlah={ringkasanStatus.habis}
            label="Habis"
            onSelect={setStatusAktif}
          />
          {bisaEditStok ? (
            <>
              <button
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#1B1416] transition-colors hover:bg-white disabled:opacity-60"
                data-testid="btn-ekspor-excel-stok"
                disabled={sedangEksporExcel}
                onClick={onEksporExcel}
                type="button"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                <span>
                  {sedangEksporExcel ? "Mengekspor..." : "Ekspor Excel"}
                </span>
              </button>
              <button
                className="btn-royal-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
                onClick={onBukaTambahProduk}
                type="button"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Produk Baru</span>
              </button>
            </>
          ) : null}
        </div>
      </div>

      <section
        aria-label="Tabel daftar stok persediaan"
        className="glass-card animate-card-in stagger-2 overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <label className="sr-only" htmlFor="filter-sku-daftar-stok">
                Filter SKU atau nama produk
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 bg-[#F8F5F0] py-2 pr-8 pl-9 text-sm text-slate-800 placeholder:text-slate-500 focus:border-[#6E1F2F] focus:bg-white focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="filter-sku-daftar-stok"
                onChange={handleUbahCariTabel}
                placeholder="Filter SKU atau nama produk..."
                type="search"
                value={kataKunci}
              />
              {kataKunci.length > 0 ? (
                <button
                  aria-label="Hapus filter pencarian SKU"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-700"
                  onClick={handleBersihkanCari}
                  type="button"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <div className="relative min-w-[190px]">
              <Filter className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <label className="sr-only" htmlFor="filter-kategori-daftar-stok">
                Filter kategori produk
              </label>
              <select
                className="w-full appearance-none rounded-xl border border-slate-200 bg-[#F8F5F0] py-2 pr-9 pl-9 text-sm font-medium text-slate-700 focus:border-[#6E1F2F] focus:bg-white focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="filter-kategori-daftar-stok"
                onChange={handleUbahKategori}
                value={kategoriAktif}
              >
                <option value="semua">Semua Kategori</option>
                {daftarKategori.map((kategori) => (
                  <option key={kategori} value={kategori}>
                    {kategori}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>

            {adaFilterAktif ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                onClick={handleResetFilter}
                type="button"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filter</span>
              </button>
            ) : null}
          </div>

          <p
            className="text-xs font-medium text-slate-500 tabular-nums"
            data-testid="stock-list-count"
          >
            Menampilkan {formatAngka(produkTerfilter.length)} dari{" "}
            {formatAngka(produkList.length)} SKU
          </p>
        </div>

        <div className="divide-y divide-[#EDE6DD] md:hidden">
          {produkTerfilter.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <Package className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Tidak ada produk yang cocok
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Ubah kata kunci SKU, kategori, atau filter status di atas.
              </p>
            </div>
          ) : (
            produkTerfilter.map((produk) => (
              <StockMobileCard
                bisaEditStok={bisaEditStok}
                key={produk.id}
                onEditProduk={onMintaEditProduk}
                onHapusProduk={onMintaHapusProduk}
                onKurangiStok={onKurangiStokProduk}
                onTambahStok={onTambahStokProduk}
                produk={produk}
              />
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F8F5F0]/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-5 py-3">SKU</th>
                <th className="px-4 py-3">Nama Produk</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3 text-right">Harga Satuan</th>
                <th className="px-4 py-3 text-right">Jumlah Stok</th>
                <th className="px-4 py-3">Status</th>
                {bisaEditStok ? (
                  <th className="px-5 py-3 text-right">Aksi Cepat</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {produkTerfilter.length === 0 ? (
                <tr>
                  <td className="px-5 py-14 text-center" colSpan={7}>
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                        <Package className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-slate-800">
                        Tidak ada produk yang cocok
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Ubah kata kunci SKU, kategori, atau filter status di
                        atas.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                produkTerfilter.map((produk) => (
                  <StockRow
                    bisaEditStok={bisaEditStok}
                    key={produk.id}
                    onEditProduk={onMintaEditProduk}
                    onHapusProduk={onMintaHapusProduk}
                    onKurangiStok={onKurangiStokProduk}
                    onTambahStok={onTambahStokProduk}
                    produk={produk}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
