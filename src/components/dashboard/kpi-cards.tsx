import {
  ArrowDownLeft,
  ArrowUpRight,
  Boxes,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { formatAngka, formatRupiah } from "../../domain/formatters";
import type { RingkasanKpi } from "../../domain/types";
import { cn } from "../../utils/cn";

interface KpiCardsProps {
  kpi: RingkasanKpi;
  tampilkanNilaiModal?: boolean;
}

const SparklineWave = () => (
  <svg
    aria-hidden="true"
    className="h-11 w-20 shrink-0"
    fill="none"
    viewBox="0 0 88 44"
  >
    <defs>
      <linearGradient id="kpiWaveFill" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="#6E1F2F" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#6E1F2F" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path
      d="M2 31C11 29 15 19 25 22C34 25 40 14 50 17C60 20 68 9 86 7V42H2V31Z"
      fill="url(#kpiWaveFill)"
    />
    <path
      d="M2 31C11 29 15 19 25 22C34 25 40 14 50 17C60 20 68 9 86 7"
      stroke="#6E1F2F"
      strokeLinecap="round"
      strokeWidth="2.2"
    />
  </svg>
);

const SparklineBars = () => (
  <svg
    aria-hidden="true"
    className="h-11 w-16 shrink-0"
    fill="none"
    viewBox="0 0 68 44"
  >
    <rect fill="#EDE6DD" height="14" rx="2.5" width="5" x="2" y="26" />
    <rect fill="#DFC8CC" height="22" rx="2.5" width="5" x="12" y="18" />
    <rect fill="#EDE6DD" height="16" rx="2.5" width="5" x="22" y="24" />
    <rect fill="#BA7B88" height="28" rx="2.5" width="5" x="32" y="12" />
    <rect fill="#D1A6AE" height="20" rx="2.5" width="5" x="42" y="20" />
    <rect fill="#8C3346" height="34" rx="2.5" width="5" x="52" y="6" />
    <rect fill="#6E1F2F" height="38" rx="2.5" width="5" x="62" y="2" />
  </svg>
);

const SparklineInbound = () => (
  <svg
    aria-hidden="true"
    className="h-11 w-20 shrink-0"
    fill="none"
    viewBox="0 0 84 44"
  >
    <defs>
      <linearGradient id="kpiInFill" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path
      d="M2 34C14 32 22 25 32 26C44 27 52 14 64 15C72 16 78 9 82 6V42H2V34Z"
      fill="url(#kpiInFill)"
    />
    <path
      d="M2 34C14 32 22 25 32 26C44 27 52 14 64 15C72 16 78 9 82 6"
      stroke="#10B981"
      strokeLinecap="round"
      strokeWidth="2.2"
    />
  </svg>
);

const SparklinePulse = () => (
  <svg
    aria-hidden="true"
    className="h-11 w-16 shrink-0"
    fill="none"
    viewBox="0 0 68 44"
  >
    <rect fill="#FDE6D2" height="10" rx="2" width="4" x="2" y="17" />
    <rect fill="#FDBA74" height="18" rx="2" width="4" x="10" y="13" />
    <rect fill="#FB923C" height="28" rx="2" width="4" x="18" y="8" />
    <rect fill="#FDBA74" height="14" rx="2" width="4" x="26" y="15" />
    <rect fill="#F97316" height="34" rx="2" width="4" x="34" y="5" />
    <rect fill="#FB923C" height="24" rx="2" width="4" x="42" y="10" />
    <rect fill="#F97316" height="30" rx="2" width="4" x="50" y="7" />
    <rect fill="#FDBA74" height="16" rx="2" width="4" x="58" y="14" />
  </svg>
);

const renderDeltaBadge = (delta: number | null, positifBagus: boolean) => {
  if (delta === null) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
        Periode baru
      </span>
    );
  }

  const naik = delta >= 0;
  const warnaHijau = positifBagus ? naik : !naik;
  const Icon = naik ? TrendingUp : TrendingDown;
  const tanda = delta > 0 ? "+" : "";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums",
        warnaHijau
          ? "bg-emerald-500/12 text-emerald-700"
          : "bg-rose-500/12 text-rose-700"
      )}
    >
      <Icon className="h-3 w-3" />
      <span>
        {tanda}
        {delta}%
      </span>
    </span>
  );
};

export const KpiCards = ({
  kpi,
  tampilkanNilaiModal = true,
}: KpiCardsProps) => {
  const totalPerhatian = kpi.jumlahSkuHabis + kpi.jumlahSkuMenipis;

  return (
    <section
      aria-label="Ringkasan indikator utama persediaan"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2",
        tampilkanNilaiModal ? "xl:grid-cols-4" : "xl:grid-cols-3"
      )}
    >
      <article className="glass-card glass-card-interactive animate-card-in stagger-1 p-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6E1F2F]/10 text-[#6E1F2F]">
            <Boxes className="h-3.5 w-3.5" />
          </span>
          <span>Total Stok</span>
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-2">
          <p
            className="text-[28px] leading-none font-bold tracking-tight text-[#1B1416] tabular-nums"
            data-testid="kpi-total-stok"
          >
            {formatAngka(kpi.totalStokUnit)}{" "}
            <span className="text-sm font-medium text-slate-500">unit</span>
          </p>
          <SparklineWave />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/60 pt-3 text-xs">
          <span className="text-slate-500 tabular-nums">
            {kpi.totalSkuAktif} SKU aktif
          </span>
          {totalPerhatian > 0 ? (
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 tabular-nums">
              {totalPerhatian} perlu restok
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              Semua aman
            </span>
          )}
        </div>
      </article>

      {tampilkanNilaiModal ? (
        <article className="glass-card glass-card-interactive animate-card-in stagger-2 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EDE6DD] text-[#6E1F2F]">
              <Wallet className="h-3.5 w-3.5" />
            </span>
            <span>Nilai Persediaan</span>
          </div>

          <div className="mt-3.5 flex items-end justify-between gap-2">
            <p
              className="text-[23px] leading-tight font-bold tracking-tight text-[#1B1416] tabular-nums"
              data-testid="kpi-nilai-persediaan"
            >
              {formatRupiah(kpi.nilaiPersediaan)}
            </p>
            <SparklineBars />
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/60 pt-3 text-xs">
            <span className="text-slate-500">Biaya Rata-Rata Tertimbang</span>
            <span className="rounded-full bg-[#6E1F2F]/10 px-2 py-0.5 text-[11px] font-bold text-[#6E1F2F]">
              IDR
            </span>
          </div>
        </article>
      ) : null}

      <article className="glass-card glass-card-interactive animate-card-in stagger-3 p-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600">
            <ArrowDownLeft className="h-3.5 w-3.5" />
          </span>
          <span>Barang Masuk</span>
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-2">
          <p
            className="text-[28px] leading-none font-bold tracking-tight text-[#1B1416] tabular-nums"
            data-testid="kpi-barang-masuk"
          >
            +{formatAngka(kpi.barangMasukPeriode)}{" "}
            <span className="text-sm font-medium text-slate-500">unit</span>
          </p>
          <SparklineInbound />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/60 pt-3 text-xs">
          <span className="text-slate-500">vs periode sebelumnya</span>
          {renderDeltaBadge(kpi.deltaBarangMasukPersen, true)}
        </div>
      </article>

      <article className="glass-card glass-card-interactive animate-card-in stagger-4 p-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500/12 text-orange-600">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
          <span>Barang Keluar</span>
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-2">
          <p
            className="text-[28px] leading-none font-bold tracking-tight text-[#1B1416] tabular-nums"
            data-testid="kpi-barang-keluar"
          >
            -{formatAngka(kpi.barangKeluarPeriode)}{" "}
            <span className="text-sm font-medium text-slate-500">unit</span>
          </p>
          <SparklinePulse />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/60 pt-3 text-xs">
          <span className="text-slate-500 tabular-nums">
            {formatAngka(kpi.unitKeluarPenjualanPeriode)} unit penjualan
          </span>
          {renderDeltaBadge(kpi.deltaBarangKeluarPersen, true)}
        </div>
      </article>
    </section>
  );
};
