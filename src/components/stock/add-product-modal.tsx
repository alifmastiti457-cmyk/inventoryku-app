import { PackagePlus, X } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import type { InputProdukBaru } from "../../domain/inventory-engine";
import { useEscapeKey } from "../../hooks/use-escape-key";

interface AddProductModalProps {
  batasMinimumDefault: number;
  daftarKategori: string[];
  onSimpanProduk: (input: InputProdukBaru) => void;
  onTutup: () => void;
  terbuka: boolean;
}

export const AddProductModal = ({
  terbuka,
  batasMinimumDefault,
  daftarKategori,
  onTutup,
  onSimpanProduk,
}: AddProductModalProps) => {
  const [sku, setSku] = useState("");
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState(daftarKategori[0] ?? "Aksesoris");
  const [satuan, setSatuan] = useState("unit");
  const [stokAwalStr, setStokAwalStr] = useState("10");
  const [batasMinStr, setBatasMinStr] = useState(String(batasMinimumDefault));
  const [hargaModalStr, setHargaModalStr] = useState("15000");
  const [hargaJualStr, setHargaJualStr] = useState("20000");
  const [gambarUrl, setGambarUrl] = useState("");
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    if (!terbuka) {
      return;
    }
    setSku("");
    setNama("");
    setKategori(daftarKategori[0] ?? "Sembako");
    setSatuan("pcs");
    setStokAwalStr("10");
    setBatasMinStr(String(batasMinimumDefault));
    setHargaModalStr("15000");
    setHargaJualStr("20000");
    setGambarUrl("");
    setPesanError(null);
  }, [terbuka, batasMinimumDefault, daftarKategori]);

  const handleUbahSku = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSku(event.target.value);
  }, []);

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

  const handleUbahStokAwal = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setStokAwalStr(event.target.value);
    },
    []
  );

  const handleUbahBatasMin = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setBatasMinStr(event.target.value);
    },
    []
  );

  const handleUbahHargaModal = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setHargaModalStr(event.target.value);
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

  useEscapeKey(terbuka, onTutup);

  if (!terbuka) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPesanError(null);

    try {
      onSimpanProduk({
        sku,
        nama,
        kategori,
        satuan,
        stokAwal: Number.parseInt(stokAwalStr, 10),
        batasStokMinimum: Number.parseInt(batasMinStr, 10),
        hargaModalAwal: Number.parseInt(hargaModalStr, 10),
        hargaJual: Number.parseInt(hargaJualStr, 10),
        gambarUrl: gambarUrl.trim() || undefined,
      });
      onTutup();
    } catch (error) {
      const pesan =
        error instanceof Error ? error.message : "Gagal menambahkan produk.";
      setPesanError(pesan);
    }
  };

  return (
    <div
      aria-labelledby="judul-modal-tambah-produk"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
    >
      <button
        aria-label="Tutup modal tambah produk"
        className="fixed inset-0 bg-[#1B1416]/45 backdrop-blur-xs"
        onClick={onTutup}
        tabIndex={-1}
        type="button"
      />
      <div className="modal-glass-panel relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
              <PackagePlus className="h-4 w-4" />
            </div>
            <div>
              <h2
                className="text-lg font-bold text-[#1B1416]"
                id="judul-modal-tambah-produk"
              >
                Tambah Produk Baru
              </h2>
              <p className="text-xs text-slate-500">
                Stok awal &gt; 0 otomatis dicatat sebagai mutasi Barang Masuk
              </p>
            </div>
          </div>

          <button
            aria-label="Tutup modal tambah produk"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            onClick={onTutup}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form className="space-y-4 p-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="produk-baru-sku"
              >
                Kode SKU
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono text-sm text-slate-900 uppercase placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="produk-baru-sku"
                onChange={handleUbahSku}
                placeholder="Contoh: SPK-BT-15"
                required
                type="text"
                value={sku}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="produk-baru-kategori"
              >
                Kategori
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="produk-baru-kategori"
                list="daftar-kategori-saran"
                onChange={handleUbahKategori}
                required
                type="text"
                value={kategori}
              />
              <datalist id="daftar-kategori-saran">
                {daftarKategori.map((kat) => (
                  <option key={kat} value={kat} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-slate-700"
              htmlFor="produk-baru-nama"
            >
              Nama Produk
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="produk-baru-nama"
              onChange={handleUbahNama}
              placeholder="Contoh: Speaker Meja Bluetooth Kompak"
              required
              type="text"
              value={nama}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="produk-baru-stok"
              >
                Stok Awal
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="produk-baru-stok"
                min={0}
                onChange={handleUbahStokAwal}
                required
                type="number"
                value={stokAwalStr}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="produk-baru-batas"
              >
                Batas Minimum
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="produk-baru-batas"
                min={0}
                onChange={handleUbahBatasMin}
                required
                type="number"
                value={batasMinStr}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="produk-baru-satuan"
              >
                Satuan
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="produk-baru-satuan"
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
                htmlFor="produk-baru-modal"
              >
                Harga Modal Awal (Rp)
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="produk-baru-modal"
                min={0}
                onChange={handleUbahHargaModal}
                required
                step={1000}
                type="number"
                value={hargaModalStr}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="produk-baru-jual"
              >
                Harga Jual (Rp)
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="produk-baru-jual"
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
              htmlFor="produk-baru-gambar"
            >
              URL Foto Produk (Opsional)
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="produk-baru-gambar"
              onChange={handleUbahGambarUrl}
              placeholder="https://... (tempel link gambar produk dari Google)"
              type="url"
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
              type="submit"
            >
              Simpan Produk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
