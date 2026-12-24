import {
  Banknote,
  CreditCard,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { formatAngka, formatRupiah } from "../../domain/formatters";
import type {
  KanalNonTunai,
  MetodePembayaran,
  Produk,
} from "../../domain/types";
import { LABEL_KANAL_NON_TUNAI } from "../../domain/types";
import { useEscapeKey } from "../../hooks/use-escape-key";
import { cn } from "../../utils/cn";

export interface DraftItemPenjualan {
  hargaJualStr: string;
  jumlahStr: string;
  key: string;
  produkId: string;
}

interface SaleModalProps {
  onSimpanPenjualan: (payload: {
    pelanggan: string;
    items: Array<{
      produkId: string;
      jumlah: number;
      hargaJualSatuan: number;
    }>;
    metodePembayaran: MetodePembayaran;
    kanalPembayaran?: KanalNonTunai;
    uangDiterima?: number;
    referensiPembayaran?: string;
    catatan: string;
  }) => void;
  onTutup: () => void;
  produkList: Produk[];
  terbuka: boolean;
}

const DAFTAR_KANAL_NON_TUNAI = Object.keys(
  LABEL_KANAL_NON_TUNAI
) as KanalNonTunai[];

const buatBarisDraft = (
  produk: Produk | undefined,
  urutan: number
): DraftItemPenjualan => ({
  key: `cart-${urutan}-${Date.now()}`,
  produkId: produk?.id ?? "",
  jumlahStr: "1",
  hargaJualStr: String(produk?.hargaJual ?? 0),
});

interface SaleCartRowProps {
  baris: DraftItemPenjualan;
  bisaHapus: boolean;
  indeks: number;
  onHapus: (key: string) => void;
  onUbahHarga: (key: string, hargaStr: string) => void;
  onUbahJumlah: (key: string, jumlahStr: string) => void;
  onUbahProduk: (key: string, produkId: string) => void;
  produkList: Produk[];
}

const SaleCartRow = ({
  baris,
  indeks,
  bisaHapus,
  produkList,
  onUbahProduk,
  onUbahJumlah,
  onUbahHarga,
  onHapus,
}: SaleCartRowProps) => {
  const produk = produkList.find((item) => item.id === baris.produkId);
  const jumlah = Number.parseInt(baris.jumlahStr, 10);
  const harga = Number.parseInt(baris.hargaJualStr, 10);
  const subtotal =
    Number.isInteger(jumlah) &&
    jumlah > 0 &&
    Number.isFinite(harga) &&
    harga >= 0
      ? jumlah * harga
      : 0;

  const handleProduk = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      onUbahProduk(baris.key, event.target.value);
    },
    [baris.key, onUbahProduk]
  );

  const handleJumlah = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onUbahJumlah(baris.key, event.target.value);
    },
    [baris.key, onUbahJumlah]
  );

  const handleHarga = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onUbahHarga(baris.key, event.target.value);
    },
    [baris.key, onUbahHarga]
  );

  const handleHapus = useCallback(() => {
    onHapus(baris.key);
  }, [baris.key, onHapus]);

  return (
    <div
      className="space-y-2.5 rounded-xl border border-slate-200/90 bg-white p-3"
      data-testid={`sale-cart-row-${indeks}`}
    >
      <div className="flex items-center gap-2">
        <select
          aria-label={`Pilih produk baris ${indeks + 1}`}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
          onChange={handleProduk}
          value={baris.produkId}
        >
          {produkList.map((item) => (
            <option key={item.id} value={item.id}>
              {item.sku} — {item.nama} (Stok: {item.stok} {item.satuan})
            </option>
          ))}
        </select>

        {bisaHapus ? (
          <button
            aria-label={`Hapus produk baris ${indeks + 1}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            onClick={handleHapus}
            type="button"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-12 items-end gap-2">
        <div className="col-span-4">
          <label
            className="mb-1 block text-[11px] font-medium text-slate-500"
            htmlFor={`cart-qty-${baris.key}`}
          >
            Jumlah ({produk?.satuan ?? "unit"})
          </label>
          <input
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:outline-none"
            id={`cart-qty-${baris.key}`}
            min={1}
            onChange={handleJumlah}
            required
            type="number"
            value={baris.jumlahStr}
          />
        </div>

        <div className="col-span-4">
          <label
            className="mb-1 block text-[11px] font-medium text-slate-500"
            htmlFor={`cart-price-${baris.key}`}
          >
            Harga Jual (Rp)
          </label>
          <input
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:outline-none"
            id={`cart-price-${baris.key}`}
            min={0}
            onChange={handleHarga}
            required
            step={500}
            type="number"
            value={baris.hargaJualStr}
          />
        </div>

        <div className="col-span-4 text-right">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">
            Subtotal
          </p>
          <p className="py-1 text-xs font-bold text-[#1B1416] tabular-nums">
            {formatRupiah(subtotal)}
          </p>
        </div>
      </div>
    </div>
  );
};

interface PaymentMethodFieldsProps {
  estimasiTotal: number;
  kanalPembayaran: KanalNonTunai;
  metodePembayaran: MetodePembayaran;
  onPilihNonTunai: () => void;
  onPilihTunai: () => void;
  onUbahKanal: (event: ChangeEvent<HTMLSelectElement>) => void;
  onUbahReferensi: (event: ChangeEvent<HTMLInputElement>) => void;
  onUbahUangDiterima: (event: ChangeEvent<HTMLInputElement>) => void;
  referensiPembayaran: string;
  uangDiterimaStr: string;
}

const PaymentMethodFields = ({
  metodePembayaran,
  kanalPembayaran,
  uangDiterimaStr,
  referensiPembayaran,
  estimasiTotal,
  onPilihTunai,
  onPilihNonTunai,
  onUbahKanal,
  onUbahUangDiterima,
  onUbahReferensi,
}: PaymentMethodFieldsProps) => (
  <>
    <div>
      <p className="mb-1.5 block text-xs font-semibold text-slate-700">
        Metode Pembayaran
      </p>
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F8F5F0] p-1">
        <button
          aria-pressed={metodePembayaran === "tunai"}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors",
            metodePembayaran === "tunai"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          )}
          data-testid="btn-metode-tunai"
          onClick={onPilihTunai}
          type="button"
        >
          <Banknote className="h-4 w-4" />
          <span>Tunai</span>
        </button>
        <button
          aria-pressed={metodePembayaran === "non_tunai"}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors",
            metodePembayaran === "non_tunai"
              ? "bg-[#6E1F2F] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          )}
          data-testid="btn-metode-non-tunai"
          onClick={onPilihNonTunai}
          type="button"
        >
          <CreditCard className="h-4 w-4" />
          <span>Non-Tunai</span>
        </button>
      </div>
    </div>

    {metodePembayaran === "tunai" ? (
      <div>
        <label
          className="mb-1.5 block text-xs font-semibold text-slate-700"
          htmlFor="penjualan-uang-diterima"
        >
          Uang Tunai Diterima (Rp — Opsional)
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
          id="penjualan-uang-diterima"
          min={0}
          onChange={onUbahUangDiterima}
          placeholder={`Minimal ${formatRupiah(estimasiTotal)}`}
          step={1000}
          type="number"
          value={uangDiterimaStr}
        />
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            className="mb-1.5 block text-xs font-semibold text-slate-700"
            htmlFor="penjualan-kanal-bayar"
          >
            Kanal Non-Tunai
          </label>
          <select
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
            id="penjualan-kanal-bayar"
            onChange={onUbahKanal}
            value={kanalPembayaran}
          >
            {DAFTAR_KANAL_NON_TUNAI.map((kanal) => (
              <option key={kanal} value={kanal}>
                {LABEL_KANAL_NON_TUNAI[kanal]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            className="mb-1.5 block text-xs font-semibold text-slate-700"
            htmlFor="penjualan-referensi-bayar"
          >
            Referensi Bayar (Opsional)
          </label>
          <input
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
            id="penjualan-referensi-bayar"
            onChange={onUbahReferensi}
            placeholder="Contoh: QRIS-8821 / TRF-BCA"
            type="text"
            value={referensiPembayaran}
          />
        </div>
      </div>
    )}
  </>
);

interface SalePreviewBoxProps {
  estimasiKembalian: number | null;
  estimasiTotal: number;
  jumlahBaris: number;
  totalUnit: number;
}

const SalePreviewBox = ({
  jumlahBaris,
  totalUnit,
  estimasiTotal,
  estimasiKembalian,
}: SalePreviewBoxProps) => (
  <div className="rounded-xl border border-slate-200 bg-[#F8F5F0] p-3.5 text-xs">
    <div className="flex items-center justify-between">
      <span className="text-slate-500">Ringkasan Keranjang</span>
      <span className="font-bold text-[#1B1416] tabular-nums">
        {jumlahBaris} produk • {formatAngka(totalUnit)} unit
      </span>
    </div>
    <div className="mt-1.5 flex items-center justify-between">
      <span className="text-slate-500">Total Nilai Penjualan</span>
      <span
        className="font-bold text-[#6E1F2F] tabular-nums"
        data-testid="sale-modal-total"
      >
        {formatRupiah(estimasiTotal)}
      </span>
    </div>
    {estimasiKembalian === null ? null : (
      <div className="mt-1.5 flex items-center justify-between border-t border-slate-200/80 pt-1.5">
        <span className="text-slate-500">
          {estimasiKembalian >= 0 ? "Kembalian Tunai" : "Kekurangan"}
        </span>
        <span
          className={cn(
            "font-bold tabular-nums",
            estimasiKembalian >= 0 ? "text-emerald-700" : "text-rose-600"
          )}
        >
          {formatRupiah(Math.abs(estimasiKembalian))}
        </span>
      </div>
    )}
  </div>
);

const hitungRingkasanKeranjang = (params: {
  keranjang: DraftItemPenjualan[];
  produkList: Produk[];
  metodePembayaran: MetodePembayaran;
  uangDiterimaStr: string;
}) => {
  let totalUnit = 0;
  let estimasiTotal = 0;

  for (const baris of params.keranjang) {
    const jumlah = Number.parseInt(baris.jumlahStr, 10);
    const harga = Number.parseInt(baris.hargaJualStr, 10);
    const produk = params.produkList.find((p) => p.id === baris.produkId);
    const hargaValid =
      Number.isFinite(harga) && harga >= 0 ? harga : (produk?.hargaJual ?? 0);
    if (Number.isInteger(jumlah) && jumlah > 0) {
      totalUnit += jumlah;
      estimasiTotal += jumlah * hargaValid;
    }
  }

  const uangTrim = params.uangDiterimaStr.trim();
  const uangDiterimaAngka =
    uangTrim.length > 0 ? Number.parseInt(uangTrim, 10) : undefined;
  const estimasiKembalian =
    params.metodePembayaran === "tunai" &&
    uangDiterimaAngka !== undefined &&
    Number.isFinite(uangDiterimaAngka)
      ? uangDiterimaAngka - estimasiTotal
      : null;

  return { totalUnit, estimasiTotal, uangDiterimaAngka, estimasiKembalian };
};

export const SaleModal = ({
  terbuka,
  produkList,
  onTutup,
  onSimpanPenjualan,
}: SaleModalProps) => {
  const produkTersediaPertama =
    produkList.find((item) => item.stok > 0) ?? produkList[0];

  const [pelanggan, setPelanggan] = useState("");
  const [keranjang, setKeranjang] = useState<DraftItemPenjualan[]>(() => [
    buatBarisDraft(produkTersediaPertama, 1),
  ]);
  const [metodePembayaran, setMetodePembayaran] =
    useState<MetodePembayaran>("tunai");
  const [kanalPembayaran, setKanalPembayaran] = useState<KanalNonTunai>("qris");
  const [uangDiterimaStr, setUangDiterimaStr] = useState("");
  const [referensiPembayaran, setReferensiPembayaran] = useState("");
  const [catatan, setCatatan] = useState("");
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    if (!terbuka) {
      return;
    }
    const defaultItem =
      produkList.find((item) => item.stok > 0) ?? produkList[0];
    setPelanggan("");
    setKeranjang([buatBarisDraft(defaultItem, 1)]);
    setMetodePembayaran("tunai");
    setKanalPembayaran("qris");
    setUangDiterimaStr("");
    setReferensiPembayaran("");
    setCatatan("");
    setPesanError(null);
  }, [terbuka, produkList]);

  const handleUbahPelanggan = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setPelanggan(event.target.value);
    },
    []
  );

  const handleTambahBaris = useCallback(() => {
    setKeranjang((prev) => {
      const dipakai = new Set(prev.map((row) => row.produkId));
      const kandidat =
        produkList.find((p) => p.stok > 0 && !dipakai.has(p.id)) ??
        produkList.find((p) => p.stok > 0) ??
        produkList[0];
      return [...prev, buatBarisDraft(kandidat, prev.length + 1)];
    });
    setPesanError(null);
  }, [produkList]);

  const handleHapusBaris = useCallback((key: string) => {
    setKeranjang((prev) => prev.filter((row) => row.key !== key));
    setPesanError(null);
  }, []);

  const handleUbahProdukBaris = useCallback(
    (key: string, produkIdBaru: string) => {
      const target = produkList.find((item) => item.id === produkIdBaru);
      setKeranjang((prev) =>
        prev.map((row) =>
          row.key === key
            ? {
                ...row,
                produkId: produkIdBaru,
                hargaJualStr: String(target?.hargaJual ?? 0),
              }
            : row
        )
      );
      setPesanError(null);
    },
    [produkList]
  );

  const handleUbahJumlahBaris = useCallback(
    (key: string, jumlahStr: string) => {
      setKeranjang((prev) =>
        prev.map((row) => (row.key === key ? { ...row, jumlahStr } : row))
      );
      setPesanError(null);
    },
    []
  );

  const handleUbahHargaBaris = useCallback(
    (key: string, hargaJualStr: string) => {
      setKeranjang((prev) =>
        prev.map((row) => (row.key === key ? { ...row, hargaJualStr } : row))
      );
    },
    []
  );

  const handlePilihTunai = useCallback(() => {
    setMetodePembayaran("tunai");
    setPesanError(null);
  }, []);

  const handlePilihNonTunai = useCallback(() => {
    setMetodePembayaran("non_tunai");
    setPesanError(null);
  }, []);

  const handleUbahKanal = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      setKanalPembayaran(event.target.value as KanalNonTunai);
    },
    []
  );

  const handleUbahUangDiterima = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setUangDiterimaStr(event.target.value);
      setPesanError(null);
    },
    []
  );

  const handleUbahReferensi = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setReferensiPembayaran(event.target.value);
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

  const { totalUnit, estimasiTotal, uangDiterimaAngka, estimasiKembalian } =
    hitungRingkasanKeranjang({
      keranjang,
      produkList,
      metodePembayaran,
      uangDiterimaStr,
    });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPesanError(null);

    const itemsPayload = keranjang.map((baris) => ({
      produkId: baris.produkId,
      jumlah: Number.parseInt(baris.jumlahStr, 10),
      hargaJualSatuan: Number.parseInt(baris.hargaJualStr, 10),
    }));

    if (itemsPayload.length === 0 || itemsPayload.some((i) => !i.produkId)) {
      setPesanError("Pilih minimal satu produk terlebih dahulu.");
      return;
    }

    const adalahNonTunai = metodePembayaran === "non_tunai";
    try {
      onSimpanPenjualan({
        pelanggan,
        items: itemsPayload,
        metodePembayaran,
        kanalPembayaran: adalahNonTunai ? kanalPembayaran : undefined,
        uangDiterima: adalahNonTunai ? undefined : uangDiterimaAngka,
        referensiPembayaran: adalahNonTunai
          ? referensiPembayaran.trim() || undefined
          : undefined,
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
      <div className="modal-glass-panel relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto">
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
                Catat Penjualan
              </h2>
              <p className="text-xs text-slate-500">
                Mendukung multi-item dalam 1 nota • Stok terpotong otomatis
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
              placeholder="Contoh: PT Maju Bersama atau Pelanggan Kasir"
              required
              type="text"
              value={pelanggan}
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700">
                Daftar Produk ({keranjang.length} item)
              </p>
              <button
                className="inline-flex items-center gap-1 rounded-full border border-[#6E1F2F]/30 bg-[#F6EBEE]/70 px-3 py-1 text-[11px] font-semibold text-[#6E1F2F] transition-colors hover:bg-[#6E1F2F] hover:text-white"
                data-testid="btn-tambah-item-keranjang"
                onClick={handleTambahBaris}
                type="button"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Produk</span>
              </button>
            </div>

            <div className="space-y-2">
              {keranjang.map((baris, idx) => (
                <SaleCartRow
                  baris={baris}
                  bisaHapus={keranjang.length > 1}
                  indeks={idx}
                  key={baris.key}
                  onHapus={handleHapusBaris}
                  onUbahHarga={handleUbahHargaBaris}
                  onUbahJumlah={handleUbahJumlahBaris}
                  onUbahProduk={handleUbahProdukBaris}
                  produkList={produkList}
                />
              ))}
            </div>
          </div>

          <PaymentMethodFields
            estimasiTotal={estimasiTotal}
            kanalPembayaran={kanalPembayaran}
            metodePembayaran={metodePembayaran}
            onPilihNonTunai={handlePilihNonTunai}
            onPilihTunai={handlePilihTunai}
            onUbahKanal={handleUbahKanal}
            onUbahReferensi={handleUbahReferensi}
            onUbahUangDiterima={handleUbahUangDiterima}
            referensiPembayaran={referensiPembayaran}
            uangDiterimaStr={uangDiterimaStr}
          />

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

          {totalUnit > 0 ? (
            <SalePreviewBox
              estimasiKembalian={estimasiKembalian}
              estimasiTotal={estimasiTotal}
              jumlahBaris={keranjang.length}
              totalUnit={totalUnit}
            />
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
