import { AlertTriangle, Trash2, X } from "lucide-react";
import { useCallback } from "react";
import { formatAngka, formatRupiah } from "../../domain/formatters";
import type { Produk } from "../../domain/types";
import { useEscapeKey } from "../../hooks/use-escape-key";

interface DeleteProductModalProps {
  onBatal: () => void;
  onKonfirmasiHapus: (produkId: string) => void;
  produk: Produk | null;
}

export const DeleteProductModal = ({
  produk,
  onBatal,
  onKonfirmasiHapus,
}: DeleteProductModalProps) => {
  const handleKonfirmasi = useCallback(() => {
    if (produk) {
      onKonfirmasiHapus(produk.id);
    }
  }, [produk, onKonfirmasiHapus]);

  useEscapeKey(produk !== null, onBatal);

  if (!produk) {
    return null;
  }

  return (
    <div
      aria-labelledby="judul-modal-hapus-produk"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
    >
      <button
        aria-label="Tutup dialog hapus produk"
        className="fixed inset-0 bg-[#1B1416]/45 backdrop-blur-xs"
        onClick={onBatal}
        tabIndex={-1}
        type="button"
      />
      <div className="modal-glass-panel relative z-10 w-full max-w-md">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2
                className="text-base font-bold text-[#1B1416]"
                id="judul-modal-hapus-produk"
              >
                Hapus Item dari Daftar Stok?
              </h2>
              <p className="text-xs text-slate-500">
                Tindakan ini menghapus produk dari daftar aktif
              </p>
            </div>
          </div>

          <button
            aria-label="Tutup dialog hapus produk"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            onClick={onBatal}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-slate-200 bg-[#F8F5F0] p-3.5 text-xs">
            <p className="font-mono font-semibold text-slate-500">
              {produk.sku}
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#1B1416]">
              {produk.nama}
            </p>
            <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/80 pt-2 text-slate-600">
              <span>Sisa stok aktif</span>
              <span className="font-semibold text-[#1B1416] tabular-nums">
                {formatAngka(produk.stok)} {produk.satuan} (
                {formatRupiah(produk.stok * produk.hargaModalRataRata)})
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-600">
            Produk akan dihapus dari <strong>Daftar Stok</strong> aktif dan
            nilai persediaan. Catatan riwayat pada <strong>Log Mutasi</strong>{" "}
            tetap dipertahankan secara permanen untuk keperluan audit.
          </p>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              onClick={onBatal}
              type="button"
            >
              Batal
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-rose-700"
              onClick={handleKonfirmasi}
              type="button"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Item</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
