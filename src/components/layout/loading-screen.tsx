import { Boxes } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../../utils/cn";

interface LoadingScreenProps {
  namaGudang: string;
  onSelesai: () => void;
  totalSku: number;
}

export const LoadingScreen = ({
  namaGudang,
  totalSku,
  onSelesai,
}: LoadingScreenProps) => {
  const [progres, setProgres] = useState(14);
  const [keluar, setKeluar] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setProgres(56);
    }, 260);
    const t2 = window.setTimeout(() => {
      setProgres(88);
    }, 640);
    const t3 = window.setTimeout(() => {
      setProgres(100);
    }, 960);
    const t4 = window.setTimeout(() => {
      setKeluar(true);
    }, 1160);
    const t5 = window.setTimeout(() => {
      onSelesai();
    }, 1520);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [onSelesai]);

  let labelStatus = "Menyiapkan ruang kerja persediaan...";
  if (progres >= 88) {
    labelStatus = `Membuka ${namaGudang}...`;
  } else if (progres >= 56) {
    labelStatus = `Menyelaraskan ${totalSku} SKU & valuasi stok...`;
  }

  return (
    <main
      className={cn(
        "ambient-canvas fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-all duration-350 ease-out",
        keluar ? "pointer-events-none scale-[1.015] opacity-0" : "opacity-100"
      )}
      data-testid="loading-screen"
    >
      <div
        aria-busy="true"
        aria-label="Memuat aplikasi InventoriKu"
        className="glass-card animate-hero-in flex w-full max-w-sm flex-col items-center px-8 py-9 text-center"
        role="status"
      >
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute h-20 w-20 animate-ping rounded-3xl bg-[#6E1F2F]/12 [animation-duration:1.8s]"
          />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#832639] to-[#6E1F2F] text-white shadow-xl ring-1 shadow-[#6E1F2F]/30 ring-white/25">
            <Boxes className="h-8 w-8" />
          </div>
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#1B1416]">
          Inventori
          <span className="font-editorial-accent text-[34px]">Ku</span>
        </h1>
        <p className="mt-1 text-xs font-medium tracking-wide text-[#6D625D]">
          Manajemen Persediaan • {namaGudang}
        </p>

        <div className="mt-7 w-full">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDE6DD]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#832639] to-[#6E1F2F] transition-all duration-300 ease-out"
              style={{ width: `${progres}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#6D625D]">
            <span>{labelStatus}</span>
            <span className="font-semibold text-[#6E1F2F] tabular-nums">
              {progres}%
            </span>
          </div>
        </div>
      </div>
    </main>
  );
};
