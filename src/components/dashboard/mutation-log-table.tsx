import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Lock,
} from "lucide-react";
import { useCallback, useState } from "react";
import {
  formatAngka,
  formatRupiah,
  formatWaktuMutasi,
} from "../../domain/formatters";
import type { MutasiStok, TipeMutasi } from "../../domain/types";
import { LABEL_ALASAN_MUTASI } from "../../domain/types";
import { cn } from "../../utils/cn";

type FilterTipeOptionId = TipeMutasi | "semua";

interface FilterTipeButtonProps {
  aktif: boolean;
  id: FilterTipeOptionId;
  label: string;
  onSelect: (tipe: FilterTipeOptionId) => void;
}

const FilterTipeButton = ({
  id,
  label,
  aktif,
  onSelect,
}: FilterTipeButtonProps) => {
  const handleClick = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return (
    <button
      className={cn(
        "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
        aktif
          ? "bg-white text-[#1B1416] shadow-sm"
          : "text-slate-600 hover:text-[#1B1416]"
      )}
      onClick={handleClick}
      type="button"
    >
      {label}
    </button>
  );
};

interface MutationLogTableProps {
  filterTipe: FilterTipeOptionId;
  mutasi: MutasiStok[];
  onUbahFilterTipe: (tipe: FilterTipeOptionId) => void;
}

const BARIS_PER_HALAMAN = 8;

const FILTER_TIPE_OPTIONS: Array<{ id: FilterTipeOptionId; label: string }> = [
  { id: "semua", label: "Semua" },
  { id: "masuk", label: "Barang Masuk" },
  { id: "keluar", label: "Barang Keluar" },
];

export const MutationLogTable = ({
  mutasi,
  filterTipe,
  onUbahFilterTipe,
}: MutationLogTableProps) => {
  const [halaman, setHalaman] = useState(1);

  const totalHalaman = Math.max(
    1,
    Math.ceil(mutasi.length / BARIS_PER_HALAMAN)
  );
  const halamanAktif = Math.min(halaman, totalHalaman);
  const indeksAwal = (halamanAktif - 1) * BARIS_PER_HALAMAN;
  const barisTampil = mutasi.slice(indeksAwal, indeksAwal + BARIS_PER_HALAMAN);

  const handlePilihFilterTipe = useCallback(
    (tipe: FilterTipeOptionId) => {
      setHalaman(1);
      onUbahFilterTipe(tipe);
    },
    [onUbahFilterTipe]
  );

  const handleHalamanSebelumnya = useCallback(() => {
    setHalaman((prev) => Math.max(1, prev - 1));
  }, []);

  const handleHalamanBerikutnya = useCallback(() => {
    setHalaman((prev) => Math.min(totalHalaman, prev + 1));
  }, [totalHalaman]);

  return (
    <section
      aria-label="Tabel log mutasi barang masuk dan keluar"
      className="glass-card animate-card-in stagger-5 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold tracking-tight text-[#1B1416]">
              Log Mutasi Barang Masuk & Keluar
            </h2>
            <span className="rounded-full bg-[#6E1F2F]/10 px-2.5 py-0.5 text-xs font-semibold text-[#6E1F2F] tabular-nums">
              {formatAngka(mutasi.length)} catatan
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Lock className="h-3 w-3 text-slate-500" />
            <span>
              Ledger permanen (append-only) — koreksi dilakukan melalui mutasi
              penyesuaian
            </span>
          </p>
        </div>

        <div className="inline-flex rounded-full bg-slate-200/60 p-1">
          {FILTER_TIPE_OPTIONS.map((opsi) => (
            <FilterTipeButton
              aktif={filterTipe === opsi.id}
              id={opsi.id}
              key={opsi.id}
              label={opsi.label}
              onSelect={handlePilihFilterTipe}
            />
          ))}
        </div>
      </div>

      <div className="divide-y divide-[#EDE6DD] md:hidden">
        {barisTampil.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">
            Tidak ada log mutasi pada rentang tanggal dan filter yang dipilih.
          </div>
        ) : (
          barisTampil.map((baris) => {
            const masuk = baris.tipe === "masuk";
            return (
              <article className="space-y-2.5 p-4" key={baris.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#1B1416]">
                      {baris.namaProduk}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {baris.kodeReferensi} •{" "}
                      {formatWaktuMutasi(baris.dibuatPada)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      masuk
                        ? "bg-emerald-500/12 text-emerald-700"
                        : "bg-orange-500/12 text-orange-700"
                    )}
                  >
                    {masuk ? (
                      <ArrowDownLeft className="h-3 w-3" />
                    ) : (
                      <ArrowUpRight className="h-3 w-3" />
                    )}
                    <span>
                      {masuk ? "+" : "-"}
                      {formatAngka(baris.jumlah)}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#EDE6DD] bg-[#F8F5F0]/80 px-3 py-2 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-500 uppercase">
                      Stok Sesudah
                    </p>
                    <p className="font-bold text-[#1B1416] tabular-nums">
                      {formatAngka(baris.stokSesudah)}{" "}
                      <span className="font-normal text-slate-500">
                        (dari {formatAngka(baris.stokSebelum)})
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase">
                      Nilai Modal
                    </p>
                    <p className="font-bold text-[#1B1416] tabular-nums">
                      {formatRupiah(baris.totalNilaiModal)}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-500">
                  {LABEL_ALASAN_MUTASI[baris.alasan]}
                  {baris.catatan ? ` • ${baris.catatan}` : ""}
                </p>
              </article>
            );
          })
        )}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/60 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <th className="px-5 py-3">Waktu & Referensi</th>
              <th className="px-4 py-3">Produk & SKU</th>
              <th className="px-4 py-3">Tipe & Alasan</th>
              <th className="px-4 py-3 text-right">Jumlah</th>
              <th className="px-4 py-3 text-right">Stok Sesudah</th>
              <th className="px-5 py-3 text-right">Nilai Modal (HPP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/50 text-sm">
            {barisTampil.length === 0 ? (
              <tr>
                <td
                  className="px-5 py-12 text-center text-sm text-slate-500"
                  colSpan={6}
                >
                  Tidak ada log mutasi pada rentang tanggal dan filter yang
                  dipilih.
                </td>
              </tr>
            ) : (
              barisTampil.map((baris) => {
                const masuk = baris.tipe === "masuk";
                return (
                  <tr
                    className="transition-colors hover:bg-[#F6EBEE]/40"
                    key={baris.id}
                  >
                    <td className="px-5 py-3.5 align-top whitespace-nowrap">
                      <p className="font-mono text-xs font-semibold text-[#1B1416]">
                        {baris.kodeReferensi}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {formatWaktuMutasi(baris.dibuatPada)}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <p className="text-sm font-semibold text-slate-900">
                        {baris.namaProduk}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-slate-500">
                        {baris.sku}
                        {baris.catatan ? (
                          <span className="font-sans text-slate-500">
                            {" "}
                            • {baris.catatan}
                          </span>
                        ) : null}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
                          masuk
                            ? "bg-emerald-500/12 text-emerald-700"
                            : "bg-orange-500/12 text-orange-700"
                        )}
                      >
                        {masuk ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                        <span>{masuk ? "Barang Masuk" : "Barang Keluar"}</span>
                      </span>
                      <p className="mt-1 text-xs text-slate-500">
                        {LABEL_ALASAN_MUTASI[baris.alasan]}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                      <span
                        className={cn(
                          "text-sm font-bold tabular-nums",
                          masuk ? "text-emerald-600" : "text-rose-600"
                        )}
                      >
                        {masuk ? "+" : "-"}
                        {formatAngka(baris.jumlah)}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                      <p className="text-sm font-semibold text-slate-900 tabular-nums">
                        {formatAngka(baris.stokSesudah)}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        dari {formatAngka(baris.stokSebelum)}
                      </p>
                    </td>

                    <td className="px-5 py-3.5 text-right align-top whitespace-nowrap">
                      <p className="text-sm font-semibold text-[#1B1416] tabular-nums">
                        {formatRupiah(baris.totalNilaiModal)}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        @ {formatRupiah(baris.hargaModalSatuan)}
                      </p>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {mutasi.length > BARIS_PER_HALAMAN ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 px-5 py-3.5 text-xs">
          <p className="text-slate-500 tabular-nums">
            Menampilkan {indeksAwal + 1}–
            {Math.min(indeksAwal + BARIS_PER_HALAMAN, mutasi.length)} dari{" "}
            {formatAngka(mutasi.length)} mutasi
          </p>

          <div className="flex items-center gap-1.5">
            <button
              aria-label="Halaman sebelumnya"
              className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
              disabled={halamanAktif <= 1}
              onClick={handleHalamanSebelumnya}
              type="button"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Sebelumnya</span>
            </button>

            <span className="px-2 font-semibold text-slate-700 tabular-nums">
              {halamanAktif} / {totalHalaman}
            </span>

            <button
              aria-label="Halaman berikutnya"
              className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
              disabled={halamanAktif >= totalHalaman}
              onClick={handleHalamanBerikutnya}
              type="button"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
};
