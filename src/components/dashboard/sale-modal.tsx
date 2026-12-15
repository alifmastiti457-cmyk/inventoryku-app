import { ShoppingBag, X } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { formatAngka, formatRupiah } from "../../domain/formatters";
import type { Produk } from "../../domain/types";
import { useEscapeKey } from "../../hooks/use-escape-key";

interface SaleModalProps {
  onSimpanPenjualan: (payload: {
    pelanggan: string;
    produkId: string;
    jumlah: number;
    hargaJualSatuan: number;
    catatan: string;
  }) => void;
  onTutup: () => void;
  produkList: Produk[];
  terbuka: boolean;
}

export const SaleModal = ({
  terbuka,
  produkList,
  onTutup,
  onSimpanPenjualan,
}: SaleModalProps) => {
  const produkTersediaPertama =
    produkList.find((item) => item.stok > 0) ?? produkList[0];

  const [pelanggan, setPelanggan] = useState("");
  const [produkId, setProdukId] = useState(produkTersediaPertama?.id ?? "");
  const [jumlahStr, setJumlahStr] = useState("2");
  const [hargaJualStr, setHargaJualStr] = useState(
    String(produkTersediaPertama?.hargaJual ?? 0)
  );
  const [catatan, setCatatan] = useState("");
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    if (!terbuka) {
      return;
    }
    const defaultItem =
      produkList.find((item) => item.stok > 0) ?? produkList[0];
    setPelanggan("");
    setProdukId(defaultItem?.id ?? "");
    setJumlahStr("2");
    setHargaJualStr(String(defaultItem?.hargaJual ?? 0));
    setCatatan("");
    setPesanError(null);
  }, [terbuka, produkList]);

  const handleUbahPelanggan = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setPelanggan(event.target.value);
    },
    []
  );

  const handleUbahProduk = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const idBaru = event.target.value;
      setProdukId(idBaru);
      const target = produkList.find((item) => item.id === idBaru);
      if (target) {
        setHargaJualStr(String(target.hargaJual));
      }
      setPesanError(null);
    },
    [produkList]
  );

  const handleUbahJumlah = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setJumlahStr(event.target.value);
    },
    []
  );

  const handleUbahHargaJual = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setHargaJualStr(event.target.value);
    },
    []
  );

  const handleUbahCatatan = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setCatatan(event.target.value);
    },
    []
  );

  useEscapeKey(terbuka, onTutup);

  if (!terbuka) {
    return null;
  }

  const produkTerpilih = produkList.find((item) => item.id === produkId);
  const jumlahAngka = Number.parseInt(jumlahStr, 10);
  const hargaJualAngka = Number.parseInt(hargaJualStr, 10);
  const hargaJualValid =
    Number.isFinite(hargaJualAngka) && hargaJualAngka >= 0
      ? hargaJualAngka
      : (produkTerpilih?.hargaJual ?? 0);
  const estimasiTotal =
    produkTerpilih && Number.isInteger(jumlahAngka) && jumlahAngka > 0
      ? hargaJualValid * jumlahAngka
      : 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPesanError(null);

    if (!produkTerpilih) {
      setPesanError("Pilih produk terlebih dahulu.");
      return;
    }

    try {
      onSimpanPenjualan({
        pelanggan,
        produkId: produkTerpilih.id,
        jumlah: jumlahAngka,
        hargaJualSatuan: hargaJualValid,
        catatan,
      });
      onTutup();
    } catch (error) {
      const pesan =
        error instanceof Error ? error.message : "Gagal mencatat penjualan.";
      setPesanError(pesan);
    }
  };

  return (
    <div
      aria-labelledby="judul-modal-penjualan"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
    >
      <button
        aria-label="Tutup modal penjualan"
        className="fixed inset-0 bg-[#1B1416]/45 backdrop-blur-xs"
        onClick={onTutup}
        tabIndex={-1}
        type="button"
      />
      <div className="modal-glass-panel relative z-10 w-full max-w-lg">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2
                className="text-lg font-bold text-[#1B1416]"
                id="judul-modal-penjualan"
              >
                Catat Penjualan Cepat
              </h2>
              <p className="text-xs text-slate-500">
                Otomatis memotong stok & membuat Mutasi Keluar bertipe Penjualan
              </p>
            </div>
          </div>

          <button
            aria-label="Tutup modal penjualan"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            onClick={onTutup}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form className="space-y-4 p-6" onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-slate-700"
              htmlFor="penjualan-pelanggan"
            >
              Nama Pelanggan / Kanal Penjualan
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="penjualan-pelanggan"
              onChange={handleUbahPelanggan}
              placeholder="Contoh: PT Maju Bersama atau Marketplace Resmi"
              required
              type="text"
              value={pelanggan}
            />
          </div>

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-slate-700"
              htmlFor="penjualan-produk"
            >
              Produk Terjual
            </label>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="penjualan-produk"
              onChange={handleUbahProduk}
              value={produkId}
            >
              {produkList.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sku} — {item.nama} (Stok: {item.stok} {item.satuan})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="penjualan-jumlah"
              >
                Jumlah Terjual ({produkTerpilih?.satuan ?? "unit"})
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="penjualan-jumlah"
                min={1}
                onChange={handleUbahJumlah}
                required
                type="number"
                value={jumlahStr}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="penjualan-harga-jual"
              >
                Harga Jual Satuan (Rp)
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="penjualan-harga-jual"
                min={0}
                onChange={handleUbahHargaJual}
                required
                step={1000}
                type="number"
                value={hargaJualStr}
              />
            </div>
          </div>

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-slate-700"
              htmlFor="penjualan-catatan"
            >
              Catatan (Opsional)
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="penjualan-catatan"
              onChange={handleUbahCatatan}
              placeholder="No. invoice, diskon khusus, atau info kurir"
              type="text"
              value={catatan}
            />
          </div>

          {produkTerpilih &&
          Number.isInteger(jumlahAngka) &&
          jumlahAngka > 0 ? (
            <div className="rounded-xl border border-slate-200 bg-[#F8F5F0] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Pembaruan Stok Otomatis</span>
                <span className="font-bold text-[#1B1416] tabular-nums">
                  {formatAngka(produkTerpilih.stok)} →{" "}
                  {formatAngka(produkTerpilih.stok - jumlahAngka)}{" "}
                  {produkTerpilih.satuan}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-slate-500">Total Nilai Penjualan</span>
                <span className="font-bold text-[#6E1F2F] tabular-nums">
                  {formatRupiah(estimasiTotal)}
                </span>
              </div>
            </div>
          ) : null}

          {pesanError ? (
            <div
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              role="alert"
            >
              {pesanError}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              onClick={onTutup}
              type="button"
            >
              Batal
            </button>
            <button
              className="btn-royal-glow rounded-full px-5 py-2 text-xs font-semibold text-white"
              type="submit"
            >
              Catat Penjualan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
