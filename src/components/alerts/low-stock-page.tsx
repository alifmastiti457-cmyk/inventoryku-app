import {
  AlertTriangle,
  Check,
  CheckCircle2,
  MessageCircle,
  PackagePlus,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import type { ChangeEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { formatAngka, formatRupiah } from "../../domain/formatters";
import type { PeringatanStok, StatusPeringatanStok } from "../../domain/types";
import { cn } from "../../utils/cn";
import {
  buatPesanPeringatanWhatsApp,
  buatUrlWhatsApp,
} from "../../utils/whatsapp";
import { ProductThumbnail } from "../shared/product-thumbnail";

type FilterStatusAlert = StatusPeringatanStok | "semua";

interface FilterAlertButtonProps {
  aktif: boolean;
  dotClass?: string;
  id: FilterStatusAlert;
  jumlah: number;
  label: string;
  onSelect: (id: FilterStatusAlert) => void;
}

const FilterAlertButton = ({
  id,
  label,
  jumlah,
  aktif,
  dotClass,
  onSelect,
}: FilterAlertButtonProps) => {
  const handleClick = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return (
    <button
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
        aktif
          ? "border-[#6E1F2F] bg-[#6E1F2F] text-white shadow-sm shadow-[#6E1F2F]/25"
          : "glass-pill border-white/90 text-slate-700 hover:bg-white"
      )}
      onClick={handleClick}
      type="button"
    >
      {dotClass ? (
        <span
          className={cn("h-2 w-2 rounded-full", aktif ? "bg-white" : dotClass)}
        />
      ) : null}
      <span>{label}</span>
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
          aktif ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
        )}
      >
        {jumlah}
      </span>
    </button>
  );
};

interface AlertTableRowProps {
  item: PeringatanStok;
  onRestokCepat: (item: PeringatanStok) => void;
  onTogglePilih: (produkId: string) => void;
  onUbahBatasMinimum: (produkId: string, batasBaru: number) => void;
  terpilih: boolean;
}

const AlertTableRow = ({
  item,
  terpilih,
  onTogglePilih,
  onRestokCepat,
  onUbahBatasMinimum,
}: AlertTableRowProps) => {
  const [sedangEditBatas, setSedangEditBatas] = useState(false);
  const [draftBatas, setDraftBatas] = useState(
    String(item.produk.batasStokMinimum)
  );

  const habis = item.status === "habis";
  const persenStok =
    item.produk.batasStokMinimum > 0
      ? Math.min(
          Math.round((item.produk.stok / item.produk.batasStokMinimum) * 100),
          100
        )
      : 0;

  const handleToggleCheckbox = useCallback(() => {
    onTogglePilih(item.produk.id);
  }, [item.produk.id, onTogglePilih]);

  const handleRestok = useCallback(() => {
    onRestokCepat(item);
  }, [item, onRestokCepat]);

  const handleMulaiEditBatas = useCallback(() => {
    setDraftBatas(String(item.produk.batasStokMinimum));
    setSedangEditBatas(true);
  }, [item.produk.batasStokMinimum]);

  const handleBatalEditBatas = useCallback(() => {
    setSedangEditBatas(false);
  }, []);

  const handleUbahDraftBatas = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraftBatas(event.target.value);
    },
    []
  );

  const handleSimpanBatas = useCallback(() => {
    const nilaiBaru = Number.parseInt(draftBatas, 10);
    if (Number.isInteger(nilaiBaru) && nilaiBaru >= 0) {
      onUbahBatasMinimum(item.produk.id, nilaiBaru);
      setSedangEditBatas(false);
    }
  }, [draftBatas, item.produk.id, onUbahBatasMinimum]);

  return (
    <tr
      className={cn(
        "transition-colors hover:bg-[#F8F5F0]/70",
        terpilih ? "bg-[#F6EBEE]/40" : ""
      )}
      data-testid={`peringatan-row-${item.produk.sku}`}
    >
      <td className="px-5 py-4 align-middle">
        <input
          aria-label={`Pilih ${item.produk.nama} untuk restok massal`}
          checked={terpilih}
          className="h-4 w-4 rounded border-slate-300 accent-[#6E1F2F]"
          onChange={handleToggleCheckbox}
          type="checkbox"
        />
      </td>

      <td className="px-4 py-4 align-middle">
        <div className="flex items-center gap-3">
          <ProductThumbnail
            alt={item.produk.nama}
            src={item.produk.gambarUrl}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap",
                  habis
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : "border-amber-200 bg-amber-50 text-amber-800"
                )}
              >
                {habis ? "Habis" : "Menipis"}
              </span>
              <span className="font-mono text-xs text-slate-500">
                {item.produk.sku}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {item.produk.nama}
            </p>
            <p className="text-xs text-slate-500">{item.produk.kategori}</p>
          </div>
        </div>
      </td>

      <td className="px-4 py-4 align-middle">
        <p className="text-sm font-bold text-[#1B1416] tabular-nums">
          <span className={habis ? "text-rose-600" : "text-amber-700"}>
            {formatAngka(item.produk.stok)}
          </span>{" "}
          <span className="text-xs font-medium text-slate-500">
            {item.produk.satuan}
          </span>
        </p>
        <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-slate-200">
          <div
            className={cn(
              "h-full rounded-full",
              habis ? "bg-rose-500" : "bg-amber-500"
            )}
            style={{ width: `${Math.max(persenStok, habis ? 0 : 10)}%` }}
          />
        </div>
      </td>

      <td className="px-4 py-4 align-middle whitespace-nowrap">
        {sedangEditBatas ? (
          <div className="flex items-center gap-1.5">
            <label
              className="sr-only"
              htmlFor={`edit-batas-${item.produk.sku}`}
            >
              Batas minimum {item.produk.nama}
            </label>
            <input
              className="w-16 rounded-lg border border-[#6E1F2F] bg-white px-2 py-1 text-xs font-semibold text-[#1B1416] tabular-nums focus:outline-none"
              id={`edit-batas-${item.produk.sku}`}
              min={0}
              onChange={handleUbahDraftBatas}
              type="number"
              value={draftBatas}
            />
            <button
              aria-label={`Simpan batas minimum ${item.produk.nama}`}
              className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
              onClick={handleSimpanBatas}
              type="button"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              aria-label="Batal ubah batas minimum"
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100"
              onClick={handleBatalEditBatas}
              type="button"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            aria-label={`Ubah batas minimum ${item.produk.nama}`}
            className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8F5F0] px-2.5 py-1.5 text-xs font-semibold text-slate-700 tabular-nums transition-colors hover:border-[#6E1F2F]/40 hover:bg-white hover:text-[#6E1F2F]"
            onClick={handleMulaiEditBatas}
            title="Klik untuk mengubah batas stok minimum"
            type="button"
          >
            <span>
              {formatAngka(item.produk.batasStokMinimum)} {item.produk.satuan}
            </span>
            <Pencil className="h-3 w-3 text-slate-500 group-hover:text-[#6E1F2F]" />
          </button>
        )}
      </td>

      <td className="px-4 py-4 text-right align-middle whitespace-nowrap">
        <p className="text-sm font-bold text-[#6E1F2F] tabular-nums">
          +{formatAngka(item.rekomendasiRestok)} {item.produk.satuan}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
          Est.{" "}
          {formatRupiah(
            item.rekomendasiRestok * item.produk.hargaModalRataRata
          )}
        </p>
      </td>

      <td className="px-5 py-4 text-right align-middle whitespace-nowrap">
        <button
          className="inline-flex items-center gap-1 rounded-lg bg-[#6E1F2F] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#571724]"
          onClick={handleRestok}
          type="button"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Restok Cepat</span>
        </button>
      </td>
    </tr>
  );
};

const AlertMobileCard = ({
  item,
  terpilih,
  onTogglePilih,
  onRestokCepat,
}: Omit<AlertTableRowProps, "onUbahBatasMinimum">) => {
  const habis = item.status === "habis";

  const handleToggleCheckbox = useCallback(() => {
    onTogglePilih(item.produk.id);
  }, [item.produk.id, onTogglePilih]);

  const handleRestok = useCallback(() => {
    onRestokCepat(item);
  }, [item, onRestokCepat]);

  return (
    <article className={cn("space-y-3 p-4", terpilih ? "bg-[#F6EBEE]/45" : "")}>
      <div className="flex items-start gap-3">
        <input
          aria-label={`Pilih ${item.produk.nama} untuk restok massal`}
          checked={terpilih}
          className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#6E1F2F]"
          onChange={handleToggleCheckbox}
          type="checkbox"
        />
        <ProductThumbnail alt={item.produk.nama} src={item.produk.gambarUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                habis
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              )}
            >
              {habis ? "Habis" : "Menipis"}
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {item.produk.sku}
            </span>
          </div>
          <p className="mt-1 truncate text-sm font-bold text-[#1B1416]">
            {item.produk.nama}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#EDE6DD] bg-[#F8F5F0]/80 px-3 py-2 text-xs">
        <div>
          <p className="text-[10px] font-semibold text-slate-500 uppercase">
            Stok / Batas Min.
          </p>
          <p className="font-bold text-[#1B1416] tabular-nums">
            <span className={habis ? "text-rose-600" : "text-amber-700"}>
              {formatAngka(item.produk.stok)}
            </span>{" "}
            / {formatAngka(item.produk.batasStokMinimum)} {item.produk.satuan}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold text-slate-500 uppercase">
            Saran Restok
          </p>
          <p className="font-bold text-[#6E1F2F] tabular-nums">
            +{formatAngka(item.rekomendasiRestok)} {item.produk.satuan}
          </p>
        </div>
      </div>

      <button
        className="btn-royal-glow inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-white"
        onClick={handleRestok}
        type="button"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Restok Cepat</span>
      </button>
    </article>
  );
};

interface LowStockPageProps {
  namaGudang: string;
  nomorWhatsApp?: string;
  onRestokCepat: (item: PeringatanStok) => void;
  onRestokMassal: (items: Array<{ produkId: string; jumlah: number }>) => void;
  onUbahBatasMinimum: (produkId: string, batasBaru: number) => void;
  peringatanList: PeringatanStok[];
}

export const LowStockPage = ({
  namaGudang,
  nomorWhatsApp,
  peringatanList,
  onRestokCepat,
  onRestokMassal,
  onUbahBatasMinimum,
}: LowStockPageProps) => {
  const [filterStatus, setFilterStatus] = useState<FilterStatusAlert>("semua");
  const [terpilihIds, setTerpilihIds] = useState<string[]>([]);

  const ringkasan = useMemo(() => {
    let jumlahHabis = 0;
    let jumlahMenipis = 0;
    let estimasiBiaya = 0;

    for (const item of peringatanList) {
      if (item.status === "habis") {
        jumlahHabis += 1;
      } else {
        jumlahMenipis += 1;
      }
      estimasiBiaya += item.rekomendasiRestok * item.produk.hargaModalRataRata;
    }

    return { jumlahHabis, jumlahMenipis, estimasiBiaya };
  }, [peringatanList]);

  const daftarTerfilter = useMemo(() => {
    if (filterStatus === "semua") {
      return peringatanList;
    }
    return peringatanList.filter((item) => item.status === filterStatus);
  }, [peringatanList, filterStatus]);

  const idAktifSet = useMemo(
    () => new Set(daftarTerfilter.map((item) => item.produk.id)),
    [daftarTerfilter]
  );

  const terpilihValid = useMemo(
    () => terpilihIds.filter((id) => idAktifSet.has(id)),
    [terpilihIds, idAktifSet]
  );

  const semuaTerpilih =
    daftarTerfilter.length > 0 &&
    terpilihValid.length === daftarTerfilter.length;

  const handleTogglePilih = useCallback((produkId: string) => {
    setTerpilihIds((prev) =>
      prev.includes(produkId)
        ? prev.filter((id) => id !== produkId)
        : [...prev, produkId]
    );
  }, []);

  const handleToggleSemua = useCallback(() => {
    if (semuaTerpilih) {
      setTerpilihIds([]);
    } else {
      setTerpilihIds(daftarTerfilter.map((item) => item.produk.id));
    }
  }, [semuaTerpilih, daftarTerfilter]);

  const handleRestokMassal = useCallback(() => {
    const items = daftarTerfilter
      .filter((item) => terpilihValid.includes(item.produk.id))
      .map((item) => ({
        produkId: item.produk.id,
        jumlah: item.rekomendasiRestok,
      }));
    if (items.length === 0) {
      return;
    }
    onRestokMassal(items);
    setTerpilihIds([]);
  }, [daftarTerfilter, terpilihValid, onRestokMassal]);

  const handleKirimWhatsApp = useCallback(() => {
    if (daftarTerfilter.length === 0) {
      return;
    }
    const pesan = buatPesanPeringatanWhatsApp({
      namaGudang,
      peringatanList: daftarTerfilter,
    });
    const url = buatUrlWhatsApp(pesan, nomorWhatsApp);
    window.open(url, "_blank", "noopener,noreferrer");
  }, [daftarTerfilter, namaGudang, nomorWhatsApp]);

  return (
    <div className="space-y-6">
      <div className="animate-hero-in flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-[#1B1416] sm:text-4xl">
            Peringatan{" "}
            <span className="font-editorial-accent text-[38px] sm:text-[44px]">
              Stok
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau produk habis dan menipis, sesuaikan batas stok minimum, atau
            lakukan restok massal sekaligus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterAlertButton
            aktif={filterStatus === "semua"}
            id="semua"
            jumlah={peringatanList.length}
            label="Semua"
            onSelect={setFilterStatus}
          />
          <FilterAlertButton
            aktif={filterStatus === "habis"}
            dotClass="bg-rose-500"
            id="habis"
            jumlah={ringkasan.jumlahHabis}
            label="Habis"
            onSelect={setFilterStatus}
          />
          <FilterAlertButton
            aktif={filterStatus === "menipis"}
            dotClass="bg-amber-500"
            id="menipis"
            jumlah={ringkasan.jumlahMenipis}
            label="Menipis"
            onSelect={setFilterStatus}
          />
        </div>
      </div>

      <section
        aria-label="Ringkasan peringatan stok"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <article className="dark-glass-card animate-card-in stagger-1 p-5 text-white">
          <p className="text-xs font-semibold tracking-wider text-rose-300 uppercase">
            Stok Habis (Prioritas)
          </p>
          <p
            className="mt-2 text-2xl font-bold text-white tabular-nums"
            data-testid="alert-page-habis"
          >
            {ringkasan.jumlahHabis}{" "}
            <span className="text-sm font-medium text-[#EDE6DD]/75">SKU</span>
          </p>
          <p className="mt-2 text-xs text-[#EDE6DD]/75">
            Saldo stok 0 unit dan tidak bisa didistribusikan sebelum direstok
          </p>
        </article>

        <article className="glass-card glass-card-interactive animate-card-in stagger-2 p-5">
          <p className="text-xs font-medium tracking-wider text-amber-700 uppercase">
            Stok Menipis
          </p>
          <p
            className="mt-2 text-2xl font-bold text-[#1B1416] tabular-nums"
            data-testid="alert-page-menipis"
          >
            {ringkasan.jumlahMenipis}{" "}
            <span className="text-sm font-medium text-slate-500">SKU</span>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Jumlah stok berada pada atau di bawah batas minimum
          </p>
        </article>

        <article className="glass-card glass-card-interactive animate-card-in stagger-3 p-5">
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            Estimasi Anggaran Restok
          </p>
          <p className="mt-2 text-2xl font-bold text-[#6E1F2F] tabular-nums">
            {formatRupiah(ringkasan.estimasiBiaya)}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Berdasarkan saran restok × HPP rata-rata saat ini
          </p>
        </article>
      </section>

      <section
        aria-label="Daftar produk perlu pengadaan ulang"
        className="glass-card animate-card-in stagger-4 overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#1B1416]">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <span>Daftar Pengadaan Ulang</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Centang beberapa SKU untuk restok sekaligus sesuai saran jumlah,
              atau klik kolom batas minimum untuk menyesuaikannya
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              data-testid="btn-kirim-wa-peringatan"
              disabled={daftarTerfilter.length === 0}
              onClick={handleKirimWhatsApp}
              type="button"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Kirim ke WhatsApp</span>
            </button>

            <button
              className="btn-royal-glow inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-200 disabled:bg-none disabled:text-slate-500 disabled:shadow-none"
              data-testid="btn-restok-massal"
              disabled={terpilihValid.length === 0}
              onClick={handleRestokMassal}
              type="button"
            >
              <PackagePlus className="h-4 w-4" />
              <span>
                {terpilihValid.length > 0
                  ? `Restok Terpilih (${terpilihValid.length} SKU)`
                  : "Restok Terpilih"}
              </span>
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#EDE6DD] md:hidden">
          {daftarTerfilter.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Semua stok dalam kondisi aman
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Tidak ada SKU yang berstatus habis atau menipis pada filter ini.
              </p>
            </div>
          ) : (
            daftarTerfilter.map((item) => (
              <AlertMobileCard
                item={item}
                key={item.produk.id}
                onRestokCepat={onRestokCepat}
                onTogglePilih={handleTogglePilih}
                terpilih={terpilihValid.includes(item.produk.id)}
              />
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F8F5F0]/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="w-12 px-5 py-3">
                  <input
                    aria-label="Pilih semua produk peringatan"
                    checked={semuaTerpilih}
                    className="h-4 w-4 rounded border-slate-300 accent-[#6E1F2F]"
                    disabled={daftarTerfilter.length === 0}
                    onChange={handleToggleSemua}
                    type="checkbox"
                  />
                </th>
                <th className="px-4 py-3">Produk & Status</th>
                <th className="px-4 py-3">Stok Tersisa</th>
                <th className="px-4 py-3">Batas Minimum</th>
                <th className="px-4 py-3 text-right">Saran Restok</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {daftarTerfilter.length === 0 ? (
                <tr>
                  <td className="px-5 py-14 text-center" colSpan={6}>
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                      <p className="mt-3 text-sm font-semibold text-slate-800">
                        Semua stok dalam kondisi aman
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Tidak ada SKU yang berstatus habis atau menipis pada
                        filter ini.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                daftarTerfilter.map((item) => (
                  <AlertTableRow
                    item={item}
                    key={item.produk.id}
                    onRestokCepat={onRestokCepat}
                    onTogglePilih={handleTogglePilih}
                    onUbahBatasMinimum={onUbahBatasMinimum}
                    terpilih={terpilihValid.includes(item.produk.id)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
