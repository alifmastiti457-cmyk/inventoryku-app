import { Pencil, X } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import type { InputEditProduk } from "../../domain/inventory-engine";
import type { Produk } from "../../domain/types";
import { useEscapeKey } from "../../hooks/use-escape-key";

interface EditProductModalProps {
  daftarKategori: string[];
  onSimpanPerubahan: (input: InputEditProduk) => void;
  onTutup: () => void;
  produk: Produk | null;
}

export const EditProductModal = ({
  produk,
  daftarKategori,
  onTutup,
  onSimpanPerubahan,
}: EditProductModalProps) => {
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState("");
  const [satuan, setSatuan] = useState("unit");
  const [batasMinStr, setBatasMinStr] = useState("10");
  const [hargaJualStr, setHargaJualStr] = useState("0");
  const [gambarUrl, setGambarUrl] = useState("");
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    if (!produk) {
      return;
    }
    setNama(produk.nama);
    setKategori(produk.kategori);
    setSatuan(produk.satuan);
    setBatasMinStr(String(produk.batasStokMinimum));
    setHargaJualStr(String(produk.hargaJual));
    setGambarUrl(produk.gambarUrl ?? "");
    setPesanError(null);
  }, [produk]);

  const handleUbahNama = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setNama(event.target.value);
  }, []);

  const handleUbahKategori = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setKategori(event.target.value);
    },
    []
  );

  const handleUbahSatuan = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setSatuan(event.target.value);
    },
    []
  );

  const handleUbahBatasMin = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setBatasMinStr(event.target.value);
    },
    []
  );

  const handleUbahHargaJual = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setHargaJualStr(event.target.value);
    },
    []
  );

  const handleUbahGambarUrl = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setGambarUrl(event.target.value);
    },
    []
  );

  useEscapeKey(produk !== null, onTutup);

  if (!produk) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPesanError(null);

    try {
      onSimpanPerubahan({
        produkId: produk.id,
        nama,
        kategori,
        satuan,
        batasStokMinimum: Number.parseInt(batasMinStr, 10),
        hargaJual: Number.parseInt(hargaJualStr, 10),
        gambarUrl: gambarUrl.trim() || undefined,
      });
      onTutup();
    } catch (error) {
      const pesan =
        error instanceof Error ? error.message : "Gagal menyimpan perubahan.";
      setPesanError(pesan);
    }
  };

  return (
    <div
      aria-labelledby="judul-modal-edit-produk"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
    >
      <button
        aria-label="Tutup modal edit produk"
        className="fixed inset-0 bg-[#1B1416]/45 backdrop-blur-xs"
        onClick={onTutup}
        tabIndex={-1}
        type="button"
      />
      <div className="modal-glass-panel relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
              <Pencil className="h-4 w-4" />
            </div>
            <div>
              <h2
                className="text-lg font-bold text-[#1B1416]"
                id="judul-modal-edit-produk"
              >
                Edit Detail Produk
              </h2>
              <p className="font-mono text-xs text-slate-500">
                SKU {produk.sku} • Stok & HPP rata-rata tetap mengikuti mutasi
              </p>
            </div>
          </div>

          <button
            aria-label="Tutup modal edit produk"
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
              htmlFor="edit-produk-nama"
            >
              Nama Produk
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="edit-produk-nama"
              onChange={handleUbahNama}
              required
              type="text"
              value={nama}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="edit-produk-kategori"
              >
                Kategori
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="edit-produk-kategori"
                list="daftar-kategori-edit"
                onChange={handleUbahKategori}
                required
                type="text"
                value={kategori}
              />
              <datalist id="daftar-kategori-edit">
                {daftarKategori.map((kat) => (
                  <option key={kat} value={kat} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="edit-produk-satuan"
              >
                Satuan
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="edit-produk-satuan"
                onChange={handleUbahSatuan}
                required
                type="text"
                value={satuan}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="edit-produk-harga-jual"
              >
                Harga Jual (Rp)
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="edit-produk-harga-jual"
                min={0}
                onChange={handleUbahHargaJual}
                required
                step={500}
                type="number"
                value={hargaJualStr}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="edit-produk-batas"
              >
                Batas Stok Minimum
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="edit-produk-batas"
                min={0}
                onChange={handleUbahBatasMin}
                required
                type="number"
                value={batasMinStr}
              />
            </div>
          </div>

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-slate-700"
              htmlFor="edit-produk-gambar"
            >
              URL Foto Produk (Opsional)
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="edit-produk-gambar"
              onChange={handleUbahGambarUrl}
              placeholder="/products/prd-01.jpg atau https://..."
              type="text"
              value={gambarUrl}
            />
          </div>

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
              data-testid="btn-simpan-edit-produk"
              type="submit"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
