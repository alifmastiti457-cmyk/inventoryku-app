import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Building2,
  Calendar,
  ChevronDown,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  PackageCheck,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { ChangeEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  formatAngka,
  formatRupiah,
  formatRupiahRingkas,
  formatTanggalSedang,
} from "../../domain/formatters";
import type {
  FilterTanggal,
  KomposisiKategoriLaporan,
  MutasiStok,
  Penjualan,
  PresetRentangTanggal,
  Produk,
  RingkasanLaporanPersediaan,
  RingkasanPenjualan,
} from "../../domain/types";
import { cn } from "../../utils/cn";
import {
  eksporLaporanExcel,
  eksporLaporanPdf,
} from "../../utils/export-report";

type PresetSederhana = Exclude<PresetRentangTanggal, "custom">;
type ModeKomposisi = "kategori" | "gudang";

const WARNA_KOMPOSISI = [
  "#6E1F2F",
  "#1B1416",
  "#A4495C",
  "#B8845A",
  "#5C6F62",
  "#9A8F89",
  "#8C3346",
  "#4A3A3D",
];

const PRESET_PERIODE: Array<{ id: PresetSederhana; label: string }> = [
  { id: "7d", label: "7 Hari" },
  { id: "30d", label: "30 Hari" },
  { id: "90d", label: "90 Hari" },
];

interface ItemDonut {
  detail: string;
  nama: string;
  nilai: number;
  persen: number;
  warna: string;
}

interface CustomPieTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ItemDonut }>;
}

const CustomPieTooltip = ({ active, payload }: CustomPieTooltipProps) => {
  if (!(active && payload && payload.length > 0)) {
    return null;
  }
  const [pertama] = payload;
  const item = pertama?.payload;
  if (!item) {
    return null;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-xs">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.warna }}
        />
        <p className="text-xs font-bold text-[#1B1416]">{item.nama}</p>
      </div>
      <p className="mt-1.5 text-sm font-bold text-[#6E1F2F] tabular-nums">
        {formatRupiah(item.nilai)}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
        {item.persen}% dari total aset • {item.detail}
      </p>
    </div>
  );
};

interface PresetPeriodeButtonProps {
  aktif: boolean;
  id: PresetSederhana;
  label: string;
  onSelect: (id: PresetSederhana) => void;
}

const PresetPeriodeButton = ({
  id,
  label,
  aktif,
  onSelect,
}: PresetPeriodeButtonProps) => {
  const handleClick = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return (
    <button
      className={cn(
        "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
        aktif
          ? "bg-[#6E1F2F] text-white shadow-2xs"
          : "bg-[#F8F5F0] text-slate-700 hover:bg-slate-200/70"
      )}
      onClick={handleClick}
      type="button"
    >
      {label}
    </button>
  );
};

interface ExportReportMenuProps {
  onEksporExcel: () => void;
  onEksporPdf: () => void;
  sedangEkspor: "pdf" | "excel" | null;
}

const ExportReportMenu = ({
  sedangEkspor,
  onEksporPdf,
  onEksporExcel,
}: ExportReportMenuProps) => {
  const [terbuka, setTerbuka] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setTerbuka(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
    };
  }, []);

  const handleToggle = useCallback(() => {
    setTerbuka((prev) => !prev);
  }, []);

  const handlePilihPdf = useCallback(() => {
    setTerbuka(false);
    onEksporPdf();
  }, [onEksporPdf]);

  const handlePilihExcel = useCallback(() => {
    setTerbuka(false);
    onEksporExcel();
  }, [onEksporExcel]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        aria-expanded={terbuka}
        className="btn-royal-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        disabled={sedangEkspor !== null}
        onClick={handleToggle}
        type="button"
      >
        <Download className="h-4 w-4" />
        <span>
          {sedangEkspor === null ? "Ekspor Laporan" : "Menyiapkan Berkas..."}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-[#EDE6DD]" />
      </button>

      {terbuka ? (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-[#E5DDD3] bg-white p-2 shadow-xl">
          <p className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Pilih Format Ekspor
          </p>

          <button
            className="flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F8F5F0]"
            data-testid="btn-ekspor-pdf"
            onClick={handlePilihPdf}
            type="button"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1B1416]">
                Ekspor ke PDF (.pdf)
              </p>
              <p className="text-[11px] text-slate-500">
                Ringkasan eksekutif & tabel siap cetak
              </p>
            </div>
          </button>

          <button
            className="mt-1 flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F8F5F0]"
            data-testid="btn-ekspor-excel"
            onClick={handlePilihExcel}
            type="button"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1B1416]">
                Ekspor ke Excel (.xlsx)
              </p>
              <p className="text-[11px] text-slate-500">
                4 lembar kerja: Ringkasan, Stok, Mutasi, Penjualan
              </p>
            </div>
          </button>
        </div>
      ) : null}
    </div>
  );
};

interface ReportSummaryCardsProps {
  laporan: RingkasanLaporanPersediaan;
  namaGudang: string;
}

const ReportSummaryCards = ({
  laporan,
  namaGudang,
}: ReportSummaryCardsProps) => (
  <section
    aria-label="Ringkasan nilai aset, SKU aktif, dan kesehatan stok"
    className="grid grid-cols-1 gap-4 lg:grid-cols-3"
  >
    <article className="glass-card glass-card-interactive animate-card-in stagger-1 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            Total Nilai Aset Persediaan
          </p>
          <p
            className="mt-2 text-2xl font-bold tracking-tight text-[#1B1416] tabular-nums"
            data-testid="laporan-nilai-aset"
          >
            {formatRupiah(laporan.totalNilaiAset)}
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
          <Wallet className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
        <span>{formatAngka(laporan.totalUnit)} total unit tersedia</span>
        <span className="font-semibold text-[#6E1F2F]">Moving Average</span>
      </div>
    </article>

    <article className="glass-card glass-card-interactive animate-card-in stagger-1 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            Total SKU Aktif
          </p>
          <p
            className="mt-2 text-2xl font-bold tracking-tight text-[#1B1416] tabular-nums"
            data-testid="laporan-total-sku"
          >
            {formatAngka(laporan.totalSkuAktif)}{" "}
            <span className="text-sm font-medium text-slate-400">SKU</span>
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B1416]/6 text-[#1B1416]">
          <PackageCheck className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
        <span>Tersebar di {laporan.jumlahKategori} kategori produk</span>
        <span className="font-medium text-slate-700">{namaGudang}</span>
      </div>
    </article>

    <article className="glass-card glass-card-interactive animate-card-in stagger-1 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            Stok Aman vs Kritis
          </p>
          <p
            className="mt-2 flex items-baseline gap-2 text-2xl font-bold tracking-tight tabular-nums"
            data-testid="laporan-rasio-stok"
          >
            <span className="text-emerald-600">{laporan.persenAman}%</span>
            <span className="text-xs font-semibold text-slate-400">vs</span>
            <span className="text-amber-600">{laporan.persenKritisTotal}%</span>
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <ShieldCheck className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className="flex h-full w-full">
          <div
            className="bg-emerald-500 transition-all"
            style={{ width: `${laporan.persenAman}%` }}
          />
          <div
            className="bg-amber-400 transition-all"
            style={{ width: `${laporan.persenMenipis}%` }}
          />
          <div
            className="bg-rose-500 transition-all"
            style={{ width: `${laporan.persenHabis}%` }}
          />
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tabular-nums">
        <span className="text-emerald-700">Aman: {laporan.skuAman} SKU</span>
        <span className="text-amber-700">
          Menipis: {laporan.skuMenipis} SKU
        </span>
        <span className="text-rose-700">Habis: {laporan.skuHabis} SKU</span>
      </div>
    </article>
  </section>
);

interface ValueCompositionSectionProps {
  laporan: RingkasanLaporanPersediaan;
  modeKomposisi: ModeKomposisi;
  namaGudang: string;
  onUbahModeKomposisi: (mode: ModeKomposisi) => void;
}

const ValueCompositionSection = ({
  laporan,
  namaGudang,
  modeKomposisi,
  onUbahModeKomposisi,
}: ValueCompositionSectionProps) => {
  const handlePilihKategori = useCallback(() => {
    onUbahModeKomposisi("kategori");
  }, [onUbahModeKomposisi]);

  const handlePilihGudang = useCallback(() => {
    onUbahModeKomposisi("gudang");
  }, [onUbahModeKomposisi]);

  const dataDonut: ItemDonut[] = useMemo(() => {
    if (modeKomposisi === "kategori") {
      return laporan.komposisiKategori
        .filter((item) => item.nilaiPersediaan > 0)
        .map((item, idx) => ({
          nama: item.kategori,
          nilai: item.nilaiPersediaan,
          persen: item.persentaseNilai,
          warna: WARNA_KOMPOSISI[idx % WARNA_KOMPOSISI.length] ?? "#6E1F2F",
          detail: `${item.jumlahSku} SKU • ${formatAngka(item.totalUnit)} unit`,
        }));
    }

    const persenAmanNilai =
      laporan.totalNilaiAset > 0
        ? Math.round((laporan.nilaiAsetAman / laporan.totalNilaiAset) * 1000) /
          10
        : 0;
    const persenMenipisNilai =
      laporan.totalNilaiAset > 0
        ? Math.max(0, Math.round((100 - persenAmanNilai) * 10) / 10)
        : 0;

    return [
      {
        nama: `${namaGudang} — Stok Aman`,
        nilai: laporan.nilaiAsetAman,
        persen: persenAmanNilai,
        warna: "#6E1F2F",
        detail: `${laporan.skuAman} SKU berstatus Aman`,
      },
      {
        nama: `${namaGudang} — Stok Menipis`,
        nilai: laporan.nilaiAsetMenipis,
        persen: persenMenipisNilai,
        warna: "#F59E0B",
        detail: `${laporan.skuMenipis} SKU perlu restok`,
      },
    ].filter((item) => item.nilai > 0);
  }, [laporan, modeKomposisi, namaGudang]);

  return (
    <section
      aria-label="Grafik komposisi nilai persediaan"
      className="grid grid-cols-1 gap-6 xl:grid-cols-12"
    >
      <div className="glass-card animate-card-in stagger-3 flex flex-col p-6 xl:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-[#1B1416]">
              Komposisi Nilai Aset Persediaan
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {modeKomposisi === "kategori"
                ? "Distribusi nilai modal tertanam berdasarkan kategori produk"
                : "Distribusi nilai modal pada Gudang Utama (single-warehouse)"}
            </p>
          </div>

          <fieldset
            aria-label="Mode pengelompokan komposisi nilai"
            className="inline-flex rounded-xl border-0 bg-[#F8F5F0] p-1"
          >
            <button
              aria-pressed={modeKomposisi === "kategori"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                modeKomposisi === "kategori"
                  ? "bg-white text-[#1B1416] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
              data-testid="toggle-komposisi-kategori"
              onClick={handlePilihKategori}
              type="button"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Kategori</span>
            </button>

            <button
              aria-pressed={modeKomposisi === "gudang"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                modeKomposisi === "gudang"
                  ? "bg-white text-[#1B1416] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
              data-testid="toggle-komposisi-gudang"
              onClick={handlePilihGudang}
              type="button"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Lokasi Gudang</span>
            </button>
          </fieldset>
        </div>

        <div className="mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="relative h-64 w-full md:col-span-6">
            <ResponsiveContainer height="100%" width="100%">
              <PieChart>
                <Pie
                  cx="50%"
                  cy="50%"
                  data={dataDonut}
                  dataKey="nilai"
                  innerRadius={62}
                  isAnimationActive={false}
                  nameKey="nama"
                  outerRadius={96}
                  paddingAngle={2}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                >
                  {dataDonut.map((entry) => (
                    <Cell fill={entry.warna} key={entry.nama} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium text-slate-400">
                Total Aset
              </span>
              <span className="mt-0.5 text-sm font-bold text-[#1B1416] tabular-nums">
                {formatRupiahRingkas(laporan.totalNilaiAset)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 md:col-span-6">
            {dataDonut.map((item) => (
              <div className="space-y-1" key={item.nama}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.warna }}
                    />
                    <span className="truncate font-semibold text-slate-800">
                      {item.nama}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold text-[#1B1416] tabular-nums">
                    {item.persen}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>{item.detail}</span>
                  <span>{formatRupiah(item.nilai)}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(item.persen, 3)}%`,
                      backgroundColor: item.warna,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card animate-card-in stagger-4 flex flex-col justify-between gap-4 p-6 xl:col-span-5">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#1B1416]">
            Aktivitas Pergerakan Periode
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ringkasan arus masuk & keluar berdasarkan rentang tanggal aktif
          </p>

          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
                  <span>Total Barang Masuk</span>
                </span>
                <span
                  className="text-sm font-bold text-emerald-700 tabular-nums"
                  data-testid="laporan-masuk-periode"
                >
                  +{formatAngka(laporan.masukPeriodeUnit)} unit
                </span>
              </div>
              <p className="mt-1.5 text-xs text-emerald-700/80 tabular-nums">
                Nilai pengadaan modal:{" "}
                <strong className="text-emerald-900">
                  {formatRupiah(laporan.masukPeriodeNilai)}
                </strong>
              </p>
            </div>

            <div className="rounded-xl border border-orange-200/70 bg-orange-50/50 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-800">
                  <ArrowUpRight className="h-4 w-4 text-orange-600" />
                  <span>Total Barang Keluar</span>
                </span>
                <span
                  className="text-sm font-bold text-orange-700 tabular-nums"
                  data-testid="laporan-keluar-periode"
                >
                  -{formatAngka(laporan.keluarPeriodeUnit)} unit
                </span>
              </div>
              <p className="mt-1.5 text-xs text-orange-700/80 tabular-nums">
                Nilai modal keluar (HPP):{" "}
                <strong className="text-orange-900">
                  {formatRupiah(laporan.keluarPeriodeNilai)}
                </strong>
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-[#F8F5F0] p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Total Catatan Mutasi Periode</span>
            <span className="font-bold text-[#1B1416] tabular-nums">
              {formatAngka(laporan.jumlahMutasiPeriode)} transaksi
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-slate-500">Lokasi Penyimpanan Aktif</span>
            <span className="font-semibold text-[#1B1416]">
              {namaGudang} (100%)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

interface CategoryValuationTableProps {
  komposisi: KomposisiKategoriLaporan[];
  laporan: RingkasanLaporanPersediaan;
}

const CategoryValuationTable = ({
  komposisi,
  laporan,
}: CategoryValuationTableProps) => (
  <section
    aria-label="Tabel rincian valuasi per kategori"
    className="glass-card animate-card-in stagger-5 overflow-hidden"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-5">
      <div>
        <h2 className="text-base font-bold tracking-tight text-[#1B1416]">
          Rincian Valuasi & Pergerakan per Kategori
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Diurutkan dari kontribusi nilai aset persediaan terbesar
        </p>
      </div>
      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 tabular-nums">
        {komposisi.length} kategori
      </span>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-100 bg-[#F8F5F0]/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            <th className="px-5 py-3">Kategori Produk</th>
            <th className="px-4 py-3 text-right">Jumlah SKU</th>
            <th className="px-4 py-3 text-right">Total Stok</th>
            <th className="px-4 py-3 text-right">Masuk Periode</th>
            <th className="px-4 py-3 text-right">Keluar Periode</th>
            <th className="px-4 py-3 text-right">Nilai Aset Persediaan</th>
            <th className="px-5 py-3 text-right">Porsi Nilai</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {komposisi.map((baris, idx) => (
            <tr
              className="transition-colors hover:bg-[#F8F5F0]/60"
              key={baris.kategori}
            >
              <td className="px-5 py-3.5 font-semibold text-[#1B1416]">
                <span className="inline-flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        WARNA_KOMPOSISI[idx % WARNA_KOMPOSISI.length],
                    }}
                  />
                  <span>{baris.kategori}</span>
                </span>
              </td>
              <td className="px-4 py-3.5 text-right text-slate-700 tabular-nums">
                {formatAngka(baris.jumlahSku)} SKU
              </td>
              <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                {formatAngka(baris.totalUnit)} unit
              </td>
              <td className="px-4 py-3.5 text-right font-semibold text-emerald-600 tabular-nums">
                +{formatAngka(baris.masukPeriode)}
              </td>
              <td className="px-4 py-3.5 text-right font-semibold text-orange-600 tabular-nums">
                -{formatAngka(baris.keluarPeriode)}
              </td>
              <td className="px-4 py-3.5 text-right font-bold whitespace-nowrap text-[#1B1416] tabular-nums">
                {formatRupiah(baris.nilaiPersediaan)}
              </td>
              <td className="px-5 py-3.5 text-right font-semibold text-[#6E1F2F] tabular-nums">
                {baris.persentaseNilai}%
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-200 bg-[#F8F5F0] text-sm font-bold text-[#1B1416]">
            <td className="px-5 py-3.5">Total Keseluruhan</td>
            <td className="px-4 py-3.5 text-right tabular-nums">
              {formatAngka(laporan.totalSkuAktif)} SKU
            </td>
            <td className="px-4 py-3.5 text-right tabular-nums">
              {formatAngka(laporan.totalUnit)} unit
            </td>
            <td className="px-4 py-3.5 text-right text-emerald-700 tabular-nums">
              +{formatAngka(laporan.masukPeriodeUnit)}
            </td>
            <td className="px-4 py-3.5 text-right text-orange-700 tabular-nums">
              -{formatAngka(laporan.keluarPeriodeUnit)}
            </td>
            <td className="px-4 py-3.5 text-right whitespace-nowrap tabular-nums">
              {formatRupiah(laporan.totalNilaiAset)}
            </td>
            <td className="px-5 py-3.5 text-right text-[#6E1F2F] tabular-nums">
              100%
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  </section>
);

interface SalesCashflowSectionProps {
  laporan: RingkasanLaporanPersediaan;
  ringkasanPenjualan: RingkasanPenjualan;
}

const SalesCashflowSection = ({
  laporan,
  ringkasanPenjualan,
}: SalesCashflowSectionProps) => {
  const pemasukan = ringkasanPenjualan.totalOmzet;
  const pengeluaran = laporan.masukPeriodeNilai;
  const selisihKas = pemasukan - pengeluaran;
  const marginPersen =
    pemasukan > 0
      ? Math.round((ringkasanPenjualan.totalLabaKotor / pemasukan) * 100)
      : 0;

  return (
    <section
      aria-label="Laporan penjualan serta pemasukan dan pengeluaran periode"
      className="glass-card animate-card-in stagger-2 p-6"
      data-testid="laporan-penjualan-arus-kas"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#1B1416]">
            Laporan Penjualan & Arus Pemasukan / Pengeluaran
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Rekap pemasukan penjualan (Tunai vs Non-Tunai), pengeluaran
            pengadaan barang masuk, HPP, dan estimasi laba kotor periode aktif
          </p>
        </div>
        <span className="rounded-full bg-[#6E1F2F]/10 px-3 py-1 text-xs font-semibold text-[#6E1F2F] tabular-nums">
          {formatAngka(ringkasanPenjualan.jumlahTransaksi)} nota •{" "}
          {formatAngka(ringkasanPenjualan.totalUnitTerjual)} unit terjual
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200/75 bg-emerald-50/55 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-800">
              Pemasukan (Penjualan)
            </span>
            <Banknote className="h-4 w-4 text-emerald-600" />
          </div>
          <p
            className="mt-2 text-xl font-bold text-emerald-900 tabular-nums"
            data-testid="laporan-omzet-penjualan"
          >
            {formatRupiah(pemasukan)}
          </p>
          <p className="mt-1.5 text-[11px] text-emerald-800/80 tabular-nums">
            Tunai:{" "}
            <strong>{formatRupiah(ringkasanPenjualan.omzetTunai)}</strong> (
            {ringkasanPenjualan.jumlahTunai})
          </p>
          <p className="text-[11px] text-emerald-800/80 tabular-nums">
            Non-Tunai:{" "}
            <strong>{formatRupiah(ringkasanPenjualan.omzetNonTunai)}</strong> (
            {ringkasanPenjualan.jumlahNonTunai})
          </p>
        </div>

        <div className="rounded-2xl border border-orange-200/75 bg-orange-50/55 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-orange-800">
              Pengeluaran (Pengadaan)
            </span>
            <ArrowDownLeft className="h-4 w-4 text-orange-600" />
          </div>
          <p
            className="mt-2 text-xl font-bold text-orange-900 tabular-nums"
            data-testid="laporan-pengeluaran-pengadaan"
          >
            {formatRupiah(pengeluaran)}
          </p>
          <p className="mt-1.5 text-[11px] text-orange-800/80 tabular-nums">
            Dari +{formatAngka(laporan.masukPeriodeUnit)} unit barang masuk
          </p>
          <p className="text-[11px] text-orange-800/80">
            Total biaya pembelian stok periode
          </p>
        </div>

        <div className="rounded-2xl border border-[#6E1F2F]/20 bg-[#F6EBEE]/65 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#6E1F2F]">
              Estimasi Laba Kotor
            </span>
            <TrendingUp className="h-4 w-4 text-[#6E1F2F]" />
          </div>
          <p
            className="mt-2 text-xl font-bold text-[#6E1F2F] tabular-nums"
            data-testid="laporan-laba-kotor"
          >
            {formatRupiah(ringkasanPenjualan.totalLabaKotor)}
          </p>
          <p className="mt-1.5 text-[11px] text-[#59232E]/85 tabular-nums">
            HPP Terjual: {formatRupiah(ringkasanPenjualan.totalHpp)}
          </p>
          <p className="text-[11px] font-semibold text-[#6E1F2F] tabular-nums">
            Margin kotor: {marginPersen}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-[#F8F5F0] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">
              Arus Kas Bersih Periode
            </span>
            <CreditCard className="h-4 w-4 text-slate-600" />
          </div>
          <p
            className={cn(
              "mt-2 text-xl font-bold tabular-nums",
              selisihKas >= 0 ? "text-emerald-700" : "text-rose-700"
            )}
            data-testid="laporan-arus-kas-bersih"
          >
            {selisihKas > 0 ? "+" : ""}
            {formatRupiah(selisihKas)}
          </p>
          <p className="mt-1.5 text-[11px] text-slate-500">
            Pemasukan penjualan dikurangi pengeluaran pengadaan stok
          </p>
        </div>
      </div>
    </section>
  );
};

interface ReportsPageProps {
  filterTanggal: FilterTanggal;
  laporan: RingkasanLaporanPersediaan;
  mutasiPeriode: MutasiStok[];
  namaGudang: string;
  onNotifikasi: (pesan: string) => void;
  onPilihPresetTanggal: (preset: PresetSederhana) => void;
  onUbahRentangKustom: (mulai: string, selesai: string) => void;
  penjualanPeriode: Penjualan[];
  produkList: Produk[];
  ringkasanPenjualan: RingkasanPenjualan;
}

export const ReportsPage = ({
  laporan,
  namaGudang,
  produkList,
  mutasiPeriode,
  penjualanPeriode,
  ringkasanPenjualan,
  filterTanggal,
  onPilihPresetTanggal,
  onUbahRentangKustom,
  onNotifikasi,
}: ReportsPageProps) => {
  const [modeKomposisi, setModeKomposisi] = useState<ModeKomposisi>("kategori");
  const [draftMulai, setDraftMulai] = useState(filterTanggal.mulai);
  const [draftSelesai, setDraftSelesai] = useState(filterTanggal.selesai);
  const [sedangEkspor, setSedangEkspor] = useState<"pdf" | "excel" | null>(
    null
  );

  useEffect(() => {
    setDraftMulai(filterTanggal.mulai);
    setDraftSelesai(filterTanggal.selesai);
  }, [filterTanggal.mulai, filterTanggal.selesai]);

  const handleUbahMulai = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraftMulai(event.target.value);
    },
    []
  );

  const handleUbahSelesai = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraftSelesai(event.target.value);
    },
    []
  );

  const handleTerapkanRentang = useCallback(() => {
    if (draftMulai && draftSelesai) {
      onUbahRentangKustom(draftMulai, draftSelesai);
    }
  }, [draftMulai, draftSelesai, onUbahRentangKustom]);

  const handleEksporPdf = useCallback(async () => {
    setSedangEkspor("pdf");
    try {
      const namaBerkas = await eksporLaporanPdf({
        namaGudang,
        filterTanggal,
        laporan,
        produkList,
        mutasiPeriode,
        penjualanPeriode,
        ringkasanPenjualan,
      });
      onNotifikasi(`Laporan PDF berhasil diunduh (${namaBerkas}).`);
    } catch {
      onNotifikasi("Gagal mengekspor laporan PDF. Coba ulangi kembali.");
    } finally {
      setSedangEkspor(null);
    }
  }, [
    namaGudang,
    filterTanggal,
    laporan,
    produkList,
    mutasiPeriode,
    penjualanPeriode,
    ringkasanPenjualan,
    onNotifikasi,
  ]);

  const handleEksporExcel = useCallback(async () => {
    setSedangEkspor("excel");
    try {
      const namaBerkas = await eksporLaporanExcel({
        namaGudang,
        filterTanggal,
        laporan,
        produkList,
        mutasiPeriode,
        penjualanPeriode,
        ringkasanPenjualan,
      });
      onNotifikasi(`Laporan Excel berhasil diunduh (${namaBerkas}).`);
    } catch {
      onNotifikasi("Gagal mengekspor laporan Excel. Coba ulangi kembali.");
    } finally {
      setSedangEkspor(null);
    }
  }, [
    namaGudang,
    filterTanggal,
    laporan,
    produkList,
    mutasiPeriode,
    penjualanPeriode,
    ringkasanPenjualan,
    onNotifikasi,
  ]);

  return (
    <div className="space-y-6">
      <div className="animate-hero-in relative z-20 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-[#1B1416] sm:text-4xl">
            Laporan{" "}
            <span className="font-editorial-accent text-[38px] sm:text-[44px]">
              Persediaan
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Analisis aset persediaan periode{" "}
            <strong className="text-[#1B1416]">
              {formatTanggalSedang(filterTanggal.mulai)} –{" "}
              {formatTanggalSedang(filterTanggal.selesai)}
            </strong>
          </p>
        </div>

        <ExportReportMenu
          onEksporExcel={handleEksporExcel}
          onEksporPdf={handleEksporPdf}
          sedangEkspor={sedangEkspor}
        />
      </div>

      <section
        aria-label="Filter rentang tanggal analisis laporan"
        className="glass-card animate-card-in stagger-1 flex flex-wrap items-center justify-between gap-3 p-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B1416]">
            <Calendar className="h-4 w-4 text-[#6E1F2F]" />
            <span>Rentang Analisis:</span>
          </span>

          <div className="flex items-center gap-1.5">
            {PRESET_PERIODE.map((preset) => (
              <PresetPeriodeButton
                aktif={filterTanggal.preset === preset.id}
                id={preset.id}
                key={preset.id}
                label={preset.label}
                onSelect={onPilihPresetTanggal}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="laporan-tanggal-mulai">
            Tanggal mulai analisis
          </label>
          <input
            className="rounded-xl border border-slate-200 bg-[#F8F5F0] px-3 py-1.5 text-xs text-slate-800 tabular-nums focus:border-[#6E1F2F] focus:bg-white focus:outline-none"
            id="laporan-tanggal-mulai"
            onChange={handleUbahMulai}
            type="date"
            value={draftMulai}
          />
          <span className="text-xs text-slate-400">s/d</span>
          <label className="sr-only" htmlFor="laporan-tanggal-selesai">
            Tanggal selesai analisis
          </label>
          <input
            className="rounded-xl border border-slate-200 bg-[#F8F5F0] px-3 py-1.5 text-xs text-slate-800 tabular-nums focus:border-[#6E1F2F] focus:bg-white focus:outline-none"
            id="laporan-tanggal-selesai"
            onChange={handleUbahSelesai}
            type="date"
            value={draftSelesai}
          />
          <button
            className="rounded-xl border border-[#6E1F2F]/25 bg-[#6E1F2F]/8 px-3.5 py-1.5 text-xs font-semibold text-[#6E1F2F] transition-colors hover:bg-[#6E1F2F] hover:text-white"
            onClick={handleTerapkanRentang}
            type="button"
          >
            Terapkan
          </button>
        </div>
      </section>

      <ReportSummaryCards laporan={laporan} namaGudang={namaGudang} />

      <SalesCashflowSection
        laporan={laporan}
        ringkasanPenjualan={ringkasanPenjualan}
      />

      <ValueCompositionSection
        laporan={laporan}
        modeKomposisi={modeKomposisi}
        namaGudang={namaGudang}
        onUbahModeKomposisi={setModeKomposisi}
      />

      <CategoryValuationTable
        komposisi={laporan.komposisiKategori}
        laporan={laporan}
      />
    </div>
  );
};
