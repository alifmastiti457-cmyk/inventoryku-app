import { ArrowDownLeft, ArrowUpRight, X } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { formatAngka, formatRupiah } from "../../domain/formatters";
import { hitungHargaModalRataRataBaru } from "../../domain/inventory-engine";
import type {
  AlasanBarangKeluar,
  AlasanBarangMasuk,
  Produk,
  TipeMutasi,
} from "../../domain/types";
import { useEscapeKey } from "../../hooks/use-escape-key";
import { cn } from "../../utils/cn";

export interface PresetModalMutasi {
  jumlah?: number;
  produkId?: string;
  tipe: TipeMutasi;
}

interface MutationModalProps {
  onSimpanKeluar: (payload: {
    produkId: string;
    jumlah: number;
    alasan: Exclude<AlasanBarangKeluar, "penjualan">;
    catatan: string;
  }) => void;
  onSimpanMasuk: (payload: {
    produkId: string;
    jumlah: number;
    hargaBeliSatuan: number;
    alasan: AlasanBarangMasuk;
    catatan: string;
  }) => void;
  onTutup: () => void;
  preset: PresetModalMutasi | null;
  produkList: Produk[];
  terbuka: boolean;
}

const ALASAN_MASUK_OPTIONS: Array<{ id: AlasanBarangMasuk; label: string }> = [
  { id: "pembelian_pemasok", label: "Pembelian Pemasok" },
  { id: "retur_pelanggan", label: "Retur Pelanggan" },
  { id: "penyesuaian_naik", label: "Penyesuaian Naik (Koreksi)" },
];

const ALASAN_KELUAR_OPTIONS: Array<{
  id: Exclude<AlasanBarangKeluar, "penjualan">;
  label: string;
}> = [
  { id: "rusak", label: "Barang Rusak" },
  { id: "hilang", label: "Barang Hilang" },
  { id: "retur_pemasok", label: "Retur ke Pemasok" },
  { id: "penyesuaian_turun", label: "Penyesuaian Turun (Koreksi)" },
];

export const MutationModal = ({
  terbuka,
  preset,
  produkList,
  onTutup,
  onSimpanMasuk,
  onSimpanKeluar,
}: MutationModalProps) => {
  const [produkDefault] = produkList;

  const [tipe, setTipe] = useState<TipeMutasi>("masuk");
  const [produkId, setProdukId] = useState(produkDefault?.id ?? "");
  const [jumlahStr, setJumlahStr] = useState("10");
  const [hargaBeliStr, setHargaBeliStr] = useState(
    String(produkDefault?.hargaModalRataRata ?? 0)
  );
  const [alasanMasuk, setAlasanMasuk] =
    useState<AlasanBarangMasuk>("pembelian_pemasok");
  const [alasanKeluar, setAlasanKeluar] =
    useState<Exclude<AlasanBarangKeluar, "penjualan">>("rusak");
  const [catatan, setCatatan] = useState("");
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    if (!terbuka) {
      return;
    }
    const tipeAwal = preset?.tipe ?? "masuk";
    const targetId = preset?.produkId ?? produkList[0]?.id ?? "";
    const targetProduk = produkList.find((item) => item.id === targetId);

    setTipe(tipeAwal);
    setProdukId(targetId);
    setJumlahStr(String(preset?.jumlah ?? (tipeAwal === "masuk" ? 10 : 1)));
    setHargaBeliStr(String(targetProduk?.hargaModalRataRata ?? 0));
    setAlasanMasuk("pembelian_pemasok");
    setAlasanKeluar("rusak");
    setCatatan("");
    setPesanError(null);
  }, [terbuka, preset, produkList]);

  const handlePilihTipeMasuk = useCallback(() => {
    setTipe("masuk");
    setPesanError(null);
  }, []);

  const handlePilihTipeKeluar = useCallback(() => {
    setTipe("keluar");
    setPesanError(null);
  }, []);

  const handleGantiProduk = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const idBaru = event.target.value;
      setProdukId(idBaru);
      const ditemukan = produkList.find((item) => item.id === idBaru);
      if (ditemukan) {
        setHargaBeliStr(String(ditemukan.hargaModalRataRata));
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

  const handleUbahHargaBeli = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setHargaBeliStr(event.target.value);
    },
    []
  );

  const handleUbahAlasanMasuk = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      setAlasanMasuk(event.target.value as AlasanBarangMasuk);
    },
    []
  );

  const handleUbahAlasanKeluar = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      setAlasanKeluar(
        event.target.value as Exclude<AlasanBarangKeluar, "penjualan">
      );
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
  const hargaBeliAngka = Number.parseInt(hargaBeliStr, 10);

  let estimasiHargaModalBaru: number | null = null;
  if (
    tipe === "masuk" &&
    produkTerpilih &&
    Number.isInteger(jumlahAngka) &&
    jumlahAngka > 0 &&
    Number.isFinite(hargaBeliAngka) &&
    hargaBeliAngka >= 0
  ) {
    estimasiHargaModalBaru = hitungHargaModalRataRataBaru(
      produkTerpilih.stok,
      produkTerpilih.hargaModalRataRata,
      jumlahAngka,
      hargaBeliAngka
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPesanError(null);

    if (!produkTerpilih) {
      setPesanError("Pilih produk terlebih dahulu.");
      return;
    }

    try {
      if (tipe === "masuk") {
        onSimpanMasuk({
          produkId: produkTerpilih.id,
          jumlah: jumlahAngka,
          hargaBeliSatuan: hargaBeliAngka,
          alasan: alasanMasuk,
          catatan,
        });
      } else {
        onSimpanKeluar({
          produkId: produkTerpilih.id,
          jumlah: jumlahAngka,
          alasan: alasanKeluar,
          catatan,
        });
      }
      onTutup();
    } catch (error) {
      const pesan =
        error instanceof Error ? error.message : "Gagal menyimpan mutasi stok.";
      setPesanError(pesan);
    }
  };

  return (
    <div
      aria-labelledby="judul-modal-mutasi"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
    >
      <button
        aria-label="Tutup modal mutasi"
        className="fixed inset-0 bg-[#1B1416]/45 backdrop-blur-xs"
        onClick={onTutup}
        tabIndex={-1}
        type="button"
      />
      <div className="modal-glass-panel relative z-10 w-full max-w-lg">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              className="text-lg font-bold text-[#1B1416]"
              id="judul-modal-mutasi"
            >
              Catat Mutasi Stok
            </h2>
            <p className="text-xs text-slate-500">
              Catatan mutasi bersifat permanen dan langsung memperbarui saldo
              stok
            </p>
          </div>
          <button
            aria-label="Tutup modal mutasi"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            onClick={onTutup}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form className="space-y-4 p-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F8F5F0] p-1">
            <button
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors",
                tipe === "masuk"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
              onClick={handlePilihTipeMasuk}
              type="button"
            >
              <ArrowDownLeft className="h-4 w-4" />
              <span>Barang Masuk</span>
            </button>
            <button
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors",
                tipe === "keluar"
                  ? "bg-orange-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
              onClick={handlePilihTipeKeluar}
              type="button"
            >
              <ArrowUpRight className="h-4 w-4" />
              <span>Barang Keluar (Non-Penjualan)</span>
            </button>
          </div>

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-slate-700"
              htmlFor="mutasi-produk"
            >
              Produk
            </label>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="mutasi-produk"
              onChange={handleGantiProduk}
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
                htmlFor="mutasi-jumlah"
              >
                Jumlah ({produkTerpilih?.satuan ?? "unit"})
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="mutasi-jumlah"
                min={1}
                onChange={handleUbahJumlah}
                required
                type="number"
                value={jumlahStr}
              />
            </div>

            {tipe === "masuk" ? (
              <div>
                <label
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                  htmlFor="mutasi-harga-beli"
                >
                  Harga Beli Satuan (Rp)
                </label>
                <input
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                  id="mutasi-harga-beli"
                  min={0}
                  onChange={handleUbahHargaBeli}
                  required
                  step={1000}
                  type="number"
                  value={hargaBeliStr}
                />
              </div>
            ) : (
              <div>
                <label
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                  htmlFor="mutasi-alasan-keluar"
                >
                  Alasan Barang Keluar
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                  id="mutasi-alasan-keluar"
                  onChange={handleUbahAlasanKeluar}
                  value={alasanKeluar}
                >
                  {ALASAN_KELUAR_OPTIONS.map((opsi) => (
                    <option key={opsi.id} value={opsi.id}>
                      {opsi.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {tipe === "masuk" ? (
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="mutasi-alasan-masuk"
              >
                Alasan Barang Masuk
              </label>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="mutasi-alasan-masuk"
                onChange={handleUbahAlasanMasuk}
                value={alasanMasuk}
              >
                {ALASAN_MASUK_OPTIONS.map((opsi) => (
                  <option key={opsi.id} value={opsi.id}>
                    {opsi.label}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-slate-700"
              htmlFor="mutasi-catatan"
            >
              Catatan (Opsional)
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="mutasi-catatan"
              onChange={handleUbahCatatan}
              placeholder={
                tipe === "masuk"
                  ? "Contoh: Restok PO-2026-140 dari distributor"
                  : "Contoh: Kemasan rusak saat bongkar muat"
              }
              type="text"
              value={catatan}
            />
          </div>

          {produkTerpilih &&
          Number.isInteger(jumlahAngka) &&
          jumlahAngka > 0 ? (
            <div className="rounded-xl border border-slate-200 bg-[#F8F5F0] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Proyeksi Saldo Stok</span>
                <span className="font-bold text-[#1B1416] tabular-nums">
                  {formatAngka(produkTerpilih.stok)} →{" "}
                  {formatAngka(
                    tipe === "masuk"
                      ? produkTerpilih.stok + jumlahAngka
                      : produkTerpilih.stok - jumlahAngka
                  )}{" "}
                  {produkTerpilih.satuan}
                </span>
              </div>
              {tipe === "masuk" && estimasiHargaModalBaru !== null ? (
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-slate-500">
                    Harga Modal Rata-Rata Baru
                  </span>
                  <span className="font-bold text-[#6E1F2F] tabular-nums">
                    {formatRupiah(produkTerpilih.hargaModalRataRata)} →{" "}
                    {formatRupiah(estimasiHargaModalBaru)}
                  </span>
                </div>
              ) : null}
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
              Simpan Mutasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
