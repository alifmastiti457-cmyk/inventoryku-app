import { Activity, CheckCircle2, Plus } from "lucide-react";
import { useCallback } from "react";
import { formatAngka } from "../../domain/formatters";
import type { PeringatanStok } from "../../domain/types";
import { cn } from "../../utils/cn";

interface LowStockAlertRowProps {
  item: PeringatanStok;
  onRestokCepat: (item: PeringatanStok) => void;
}

const LowStockAlertRow = ({ item, onRestokCepat }: LowStockAlertRowProps) => {
  const habis = item.status === "habis";
  const persen =
    item.produk.batasStokMinimum > 0
      ? Math.min(
          Math.round((item.produk.stok / item.produk.batasStokMinimum) * 100),
          100
        )
      : 0;

  const handleClick = useCallback(() => {
    onRestokCepat(item);
  }, [item, onRestokCepat]);

  return (
    <div
      className="rounded-2xl border border-white/10 bg-white/6 p-3 backdrop-blur-md transition-colors hover:border-white/20 hover:bg-white/10"
      data-testid={`alert-row-${item.produk.sku}`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase",
                habis
                  ? "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/40"
                  : "bg-amber-400/20 text-amber-200 ring-1 ring-amber-300/35"
              )}
            >
              {habis ? "Habis" : "Menipis"}
            </span>
            <span className="truncate font-mono text-[11px] text-[#EDE6DD]/75">
              {item.produk.sku}
            </span>
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-white">
            {item.produk.nama}
          </p>
        </div>

        <button
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#1B1416] shadow-sm transition-transform hover:scale-[1.03] hover:bg-[#F6EBEE]"
          onClick={handleClick}
          type="button"
        >
          <Plus className="h-3.5 w-3.5 text-[#6E1F2F]" />
          <span>Restok</span>
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="text-[#F8F5F0]/80 tabular-nums">
          Sisa{" "}
          <strong className={habis ? "text-rose-300" : "text-amber-300"}>
            {formatAngka(item.produk.stok)}
          </strong>{" "}
          / min {formatAngka(item.produk.batasStokMinimum)} {item.produk.satuan}
        </span>
        <span className="text-[11px] text-[#EDE6DD]/65 tabular-nums">
          Saran +{formatAngka(item.rekomendasiRestok)}
        </span>
      </div>

      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            habis
              ? "bg-rose-400"
              : "bg-gradient-to-r from-amber-400 to-orange-300"
          )}
          style={{ width: `${Math.max(persen, habis ? 0 : 10)}%` }}
        />
      </div>
    </div>
  );
};

interface LowStockAlertsProps {
  onRestokCepat: (item: PeringatanStok) => void;
  peringatan: PeringatanStok[];
  sedangMencari: boolean;
}

export const LowStockAlerts = ({
  peringatan,
  sedangMencari,
  onRestokCepat,
}: LowStockAlertsProps) => {
  let jumlahHabis = 0;
  let jumlahMenipis = 0;
  for (const item of peringatan) {
    if (item.status === "habis") {
      jumlahHabis += 1;
    } else {
      jumlahMenipis += 1;
    }
  }

  return (
    <section
      aria-label="Daftar peringatan stok menipis"
      className="dark-glass-card animate-card-in stagger-4 flex h-full flex-col p-5 text-white"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#EDE6DD]/80 uppercase">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            <span>Monitor Stok Kritis</span>
          </p>
          <h2 className="mt-1 text-base font-bold tracking-tight text-white">
            Peringatan Stok Menipis
          </h2>
        </div>

        <span
          className={cn(
            "shrink-0 rounded-full px-3 py-1 text-xs font-bold tabular-nums",
            peringatan.length > 0
              ? "bg-amber-400/20 text-amber-200 ring-1 ring-amber-300/35"
              : "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/35"
          )}
          data-testid="low-stock-count"
        >
          {peringatan.length} SKU
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-white/10 bg-white/6 px-3.5 py-2.5">
          <p className="text-[10px] font-semibold tracking-wider text-rose-200/80 uppercase">
            Stok Habis
          </p>
          <p className="mt-0.5 text-xl font-bold text-rose-300 tabular-nums">
            {jumlahHabis}{" "}
            <span className="text-xs font-normal text-[#EDE6DD]/75">SKU</span>
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/6 px-3.5 py-2.5">
          <p className="text-[10px] font-semibold tracking-wider text-amber-200/80 uppercase">
            Menipis
          </p>
          <p className="mt-0.5 text-xl font-bold text-amber-300 tabular-nums">
            {jumlahMenipis}{" "}
            <span className="text-xs font-normal text-[#EDE6DD]/75">SKU</span>
          </p>
        </div>
      </div>

      <div className="mt-3.5 max-h-[250px] flex-1 space-y-2.5 overflow-y-auto pr-1">
        {peringatan.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/5 px-4 text-center">
            <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            <p className="mt-2 text-sm font-semibold text-white">
              {sedangMencari
                ? "Tidak ada peringatan yang cocok"
                : "Semua stok dalam batas aman"}
            </p>
            <p className="mt-1 text-xs text-[#EDE6DD]/75">
              {sedangMencari
                ? "Coba ubah kata kunci pencarian produk di header."
                : "Tidak ada produk yang menyentuh batas minimum saat ini."}
            </p>
          </div>
        ) : (
          peringatan.map((item) => (
            <LowStockAlertRow
              item={item}
              key={item.produk.id}
              onRestokCepat={onRestokCepat}
            />
          ))
        )}
      </div>
    </section>
  );
};
