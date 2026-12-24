import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Lock,
  Save,
} from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import {
  formatAngka,
  formatRupiah,
  formatWaktuMutasi,
  parseDateKey,
  toDateKey,
} from "../../domain/formatters";
import {
  hitungHargaModalRataRataBaru,
  tentukanStatusStok,
} from "../../domain/inventory-engine";
import type {
  AlasanBarangMasuk,
  MutasiStok,
  Produk,
  StatusStokProduk,
  TipeMutasi,
} from "../../domain/types";
import { LABEL_ALASAN_MUTASI } from "../../domain/types";
import { cn } from "../../utils/cn";

type FilterRiwayatTipe = TipeMutasi | "semua";

const ALASAN_MASUK_OPTIONS: Array<{ id: AlasanBarangMasuk; label: string }> = [
  { id: "pembelian_pemasok", label: "Pembelian Pemasok" },
  { id: "retur_pelanggan", label: "Retur Pelanggan" },
  { id: "penyesuaian_naik", label: "Penyesuaian Naik (Koreksi)" },
];

const FILTER_RIWAYAT_OPTIONS: Array<{ id: FilterRiwayatTipe; label: string }> =
  [
    { id: "semua", label: "Semua" },
    { id: "masuk", label: "Barang Masuk" },
    { id: "keluar", label: "Barang Keluar" },
  ];

const STATUS_BADGE_CONFIG: Record<
  StatusStokProduk,
  { label: string; className: string }
> = {
  aman: {
    label: "Aman",
    className: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
  },
  menipis: {
    label: "Menipis",
    className: "border-amber-200/80 bg-amber-50 text-amber-800",
  },
  habis: {
    label: "Habis",
    className: "border-rose-200/80 bg-rose-50 text-rose-700",
  },
};

const MAKS_RIWAYAT_TERBARU = 12;

const buatIsoDariTanggalInput = (tanggalKey: string): string => {
  const sekarang = new Date();
  if (tanggalKey === toDateKey(sekarang)) {
    return sekarang.toISOString();
  }
  const tanggal = parseDateKey(tanggalKey);
  tanggal.setHours(12, 0, 0, 0);
  return tanggal.toISOString();
};

const saringRiwayatTerbaru = (
  mutasiList: MutasiStok[],
  filterRiwayat: FilterRiwayatTipe,
  kataKunci: string
): MutasiStok[] => {
  const kueri = kataKunci.trim().toLowerCase();
  const hasil: MutasiStok[] = [];

  for (const item of mutasiList) {
    if (filterRiwayat !== "semua" && item.tipe !== filterRiwayat) {
      continue;
    }
    if (kueri.length > 0) {
      const cocok =
        item.namaProduk.toLowerCase().includes(kueri) ||
        item.sku.toLowerCase().includes(kueri) ||
        item.kodeReferensi.toLowerCase().includes(kueri) ||
        item.catatan.toLowerCase().includes(kueri);
      if (!cocok) {
        continue;
      }
    }
    hasil.push(item);
  }

  return hasil
    .sort(
      (a, b) =>
        new Date(b.dibuatPada).getTime() - new Date(a.dibuatPada).getTime()
    )
    .slice(0, MAKS_RIWAYAT_TERBARU);
};

interface PratinjauBarangMasuk {
  proyeksiHargaModalBaru: number | null;
  proyeksiStokSesudah: number | null;
  statusSaatIni: StatusStokProduk;
  statusSesudah: StatusStokProduk | null;
  totalNilaiTransaksi: number;
}

const hitungPratinjauBarangMasuk = (params: {
  produk: Produk | undefined;
  jumlahAngka: number;
  hargaBeliAngka: number;
}): PratinjauBarangMasuk => {
  const { produk, jumlahAngka, hargaBeliAngka } = params;
  const jumlahValid = Number.isInteger(jumlahAngka) && jumlahAngka > 0;
  const statusSaatIni = produk ? tentukanStatusStok(produk) : "aman";

  if (!(produk && jumlahValid)) {
    return {
      proyeksiStokSesudah: null,
      proyeksiHargaModalBaru: null,
      totalNilaiTransaksi: 0,
      statusSaatIni,
      statusSesudah: null,
    };
  }

  const proyeksiStokSesudah = produk.stok + jumlahAngka;
  const hargaBeliValid =
    Number.isFinite(hargaBeliAngka) && hargaBeliAngka >= 0 ? hargaBeliAngka : 0;

  const proyeksiHargaModalBaru = hitungHargaModalRataRataBaru(
    produk.stok,
    produk.hargaModalRataRata,
    jumlahAngka,
    hargaBeliValid
  );

  const statusSesudah = tentukanStatusStok({
    ...produk,
    stok: proyeksiStokSesudah,
  });

  return {
    proyeksiStokSesudah,
    proyeksiHargaModalBaru,
    totalNilaiTransaksi: hargaBeliValid * jumlahAngka,
    statusSaatIni,
    statusSesudah,
  };
};

interface TransactionPreviewCardProps {
  pratinjau: PratinjauBarangMasuk;
  produk: Produk | undefined;
}

const TransactionPreviewCard = ({
  produk,
  pratinjau,
}: TransactionPreviewCardProps) => {
  const badgeSaatIni = STATUS_BADGE_CONFIG[pratinjau.statusSaatIni];
  const adaPerubahanStatus =
    pratinjau.statusSesudah !== null &&
    pratinjau.statusSesudah !== pratinjau.statusSaatIni;

  return (
    <aside className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8F5F0] p-5 xl:col-span-4">
      <div>
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Pratinjau Dampak Stok
        </p>

        {produk ? (
          <div className="mt-3 space-y-3.5">
            <div>
              <span className="inline-block rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1B1416]">
                {produk.sku}
              </span>
              <p className="mt-1.5 text-sm font-bold text-[#1B1416]">
                {produk.nama}
              </p>
              <p className="text-xs text-slate-500">
                {produk.kategori} • Batas min.{" "}
                {formatAngka(produk.batasStokMinimum)} {produk.satuan}
              </p>
            </div>

            <div className="space-y-2 border-t border-slate-200/80 pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Stok Saat Ini</span>
                <span className="font-semibold text-[#1B1416] tabular-nums">
                  {formatAngka(produk.stok)} {produk.satuan}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Proyeksi Sesudah</span>
                <span
                  className="font-bold text-emerald-700 tabular-nums"
                  data-testid="preview-stok-sesudah"
                >
                  {pratinjau.proyeksiStokSesudah === null
                    ? "—"
                    : `${formatAngka(pratinjau.proyeksiStokSesudah)} ${produk.satuan}`}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status Stok</span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                      badgeSaatIni.className
                    )}
                  >
                    {badgeSaatIni.label}
                  </span>
                  {adaPerubahanStatus && pratinjau.statusSesudah ? (
                    <>
                      <span className="text-slate-400">→</span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                          STATUS_BADGE_CONFIG[pratinjau.statusSesudah].className
                        )}
                      >
                        {STATUS_BADGE_CONFIG[pratinjau.statusSesudah].label}
                      </span>
                    </>
                  ) : null}
                </span>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-200/80 pt-3 text-xs">
              {pratinjau.proyeksiHargaModalBaru === null ? (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">HPP Satuan</span>
                  <span className="font-semibold text-[#1B1416] tabular-nums">
                    {formatRupiah(produk.hargaModalRataRata)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">HPP Rata-Rata</span>
                  <span className="text-right font-bold text-[#6E1F2F] tabular-nums">
                    {formatRupiah(produk.hargaModalRataRata)} →{" "}
                    {formatRupiah(pratinjau.proyeksiHargaModalBaru)}
                  </span>
                </div>
              )}

              {pratinjau.proyeksiStokSesudah === null ? null : (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Total Nilai Pengadaan</span>
                  <span className="font-bold text-[#1B1416] tabular-nums">
                    {formatRupiah(pratinjau.totalNilaiTransaksi)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs text-slate-500">
            Tidak ada produk aktif yang tersedia.
          </p>
        )}
      </div>
    </aside>
  );
};

interface FilterRiwayatButtonProps {
  aktif: boolean;
  id: FilterRiwayatTipe;
  label: string;
  onSelect: (id: FilterRiwayatTipe) => void;
}

const FilterRiwayatButton = ({
  id,
  label,
  aktif,
  onSelect,
}: FilterRiwayatButtonProps) => {
  const handleClick = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return (
    <button
      className={cn(
        "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
        aktif
          ? "bg-white text-[#1B1416] shadow-2xs"
          : "text-slate-600 hover:text-slate-900"
      )}
      onClick={handleClick}
      type="button"
    >
      {label}
    </button>
  );
};

interface RecentTransactionsTableProps {
  filterRiwayat: FilterRiwayatTipe;
  onUbahFilterRiwayat: (filter: FilterRiwayatTipe) => void;
  riwayat: MutasiStok[];
}

const RecentTransactionsTable = ({
  riwayat,
  filterRiwayat,
  onUbahFilterRiwayat,
}: RecentTransactionsTableProps) => (
  <section
    aria-label="Tabel riwayat transaksi terbaru"
    className="glass-card animate-card-in stagger-3 overflow-hidden"
  >
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold tracking-tight text-[#1B1416]">
            Riwayat Mutasi Terbaru
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
            {riwayat.length} terbaru
          </span>
        </div>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
          <Lock className="h-3 w-3 text-slate-400" />
          <span>
            Tercatat permanen secara kronologis setiap kali barang masuk atau
            penjualan dicatat
          </span>
        </p>
      </div>

      <div className="inline-flex rounded-xl bg-[#F8F5F0] p-1">
        {FILTER_RIWAYAT_OPTIONS.map((opsi) => (
          <FilterRiwayatButton
            aktif={filterRiwayat === opsi.id}
            id={opsi.id}
            key={opsi.id}
            label={opsi.label}
            onSelect={onUbahFilterRiwayat}
          />
        ))}
      </div>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-100 bg-[#F8F5F0]/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            <th className="px-5 py-3">Waktu & Referensi</th>
            <th className="px-4 py-3">Produk & SKU</th>
            <th className="px-4 py-3">Tipe & Alasan</th>
            <th className="px-4 py-3 text-right">Jumlah</th>
            <th className="px-4 py-3 text-right">Stok Sesudah</th>
            <th className="px-5 py-3 text-right">Nilai Modal (HPP)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {riwayat.length === 0 ? (
            <tr>
              <td
                className="px-5 py-12 text-center text-sm text-slate-500"
                colSpan={6}
              >
                Belum ada riwayat transaksi yang cocok dengan filter saat ini.
              </td>
            </tr>
          ) : (
            riwayat.map((baris) => {
              const masuk = baris.tipe === "masuk";
              return (
                <tr
                  className="transition-colors hover:bg-[#F8F5F0]/60"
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
                        <span className="font-sans text-slate-400">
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
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-orange-50 text-orange-700"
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
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      dari {formatAngka(baris.stokSebelum)}
                    </p>
                  </td>

                  <td className="px-5 py-3.5 text-right align-top whitespace-nowrap">
                    <p className="text-sm font-semibold text-[#1B1416] tabular-nums">
                      {formatRupiah(baris.totalNilaiModal)}
                    </p>
                    <p className="text-[11px] text-slate-400 tabular-nums">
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
  </section>
);

interface TransactionRecordingPageProps {
  kataKunci: string;
  mutasiList: MutasiStok[];
  onCatatMasuk: (payload: {
    produkId: string;
    jumlah: number;
    hargaBeliSatuan: number;
    alasan: AlasanBarangMasuk;
    catatan: string;
    dibuatPada: string;
  }) => void;
  produkList: Produk[];
}

export const TransactionRecordingPage = ({
  produkList,
  mutasiList,
  kataKunci,
  onCatatMasuk,
}: TransactionRecordingPageProps) => {
  const [produkPertama] = produkList;

  const [produkId, setProdukId] = useState(produkPertama?.id ?? "");
  const [jumlahStr, setJumlahStr] = useState("5");
  const [tanggal, setTanggal] = useState(() => toDateKey(new Date()));
  const [hargaBeliStr, setHargaBeliStr] = useState(
    String(produkPertama?.hargaModalRataRata ?? 0)
  );
  const [alasanMasuk, setAlasanMasuk] =
    useState<AlasanBarangMasuk>("pembelian_pemasok");
  const [keterangan, setKeterangan] = useState("");
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [filterRiwayat, setFilterRiwayat] =
    useState<FilterRiwayatTipe>("semua");

  const produkTerpilih = useMemo(() => {
    const ditemukan = produkList.find((item) => item.id === produkId);
    return ditemukan ?? produkList[0];
  }, [produkList, produkId]);

  const handleUbahProduk = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const idBaru = event.target.value;
      setProdukId(idBaru);
      const target = produkList.find((item) => item.id === idBaru);
      if (target) {
        setHargaBeliStr(String(target.hargaModalRataRata));
      }
      setPesanError(null);
    },
    [produkList]
  );

  const handleUbahJumlah = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setJumlahStr(event.target.value);
      setPesanError(null);
    },
    []
  );

  const handleUbahTanggal = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setTanggal(event.target.value);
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

  const handleUbahKeterangan = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setKeterangan(event.target.value);
    },
    []
  );

  const jumlahAngka = Number.parseInt(jumlahStr, 10);
  const hargaBeliAngka = Number.parseInt(hargaBeliStr, 10);

  const pratinjau = useMemo(
    () =>
      hitungPratinjauBarangMasuk({
        produk: produkTerpilih,
        jumlahAngka,
        hargaBeliAngka,
      }),
    [produkTerpilih, jumlahAngka, hargaBeliAngka]
  );

  const riwayatTerbaru = useMemo(
    () => saringRiwayatTerbaru(mutasiList, filterRiwayat, kataKunci),
    [mutasiList, filterRiwayat, kataKunci]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPesanError(null);

    if (!produkTerpilih) {
      setPesanError("Belum ada produk aktif untuk dicatat barang masuknya.");
      return;
    }

    const waktuIso = buatIsoDariTanggalInput(tanggal);

    try {
      onCatatMasuk({
        produkId: produkTerpilih.id,
        jumlah: jumlahAngka,
        hargaBeliSatuan: hargaBeliAngka,
        alasan: alasanMasuk,
        catatan: keterangan,
        dibuatPada: waktuIso,
      });

      setJumlahStr("5");
      setKeterangan("");
    } catch (error) {
      const pesan =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan barang masuk.";
      setPesanError(pesan);
    }
  };

  return (
    <div className="space-y-6">
      <div className="animate-hero-in">
        <h1 className="text-3xl leading-tight font-bold tracking-tight text-[#1B1416] sm:text-4xl">
          Pencatatan{" "}
          <span className="font-editorial-accent text-[38px] sm:text-[44px]">
            Barang Masuk
          </span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Catat pengadaan barang masuk dari pemasok untuk memperbarui saldo stok
          dan harga modal rata-rata secara real-time.
        </p>
      </div>

      <section
        aria-label="Formulir pencatatan barang masuk"
        className="glass-card animate-card-in stagger-2 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-base font-bold text-[#1B1416]">
              Formulir Barang Masuk
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Pencatatan pengadaan stok masuk ke gudang (pengurangan stok
              penjualan dicatat otomatis melalui menu Penjualan)
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs">
            <ArrowDownLeft className="h-4 w-4" />
            <span>Barang Masuk</span>
          </span>
        </div>

        <form
          className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12"
          onSubmit={handleSubmit}
        >
          <div className="space-y-4 xl:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                  htmlFor="transaksi-produk"
                >
                  Nama Barang (Produk)
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                  id="transaksi-produk"
                  onChange={handleUbahProduk}
                  value={produkTerpilih?.id ?? ""}
                >
                  {produkList.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.sku} — {item.nama} (Stok: {item.stok} {item.satuan})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                  htmlFor="transaksi-jumlah"
                >
                  Jumlah Unit ({produkTerpilih?.satuan ?? "unit"})
                </label>
                <input
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                  id="transaksi-jumlah"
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
                  htmlFor="transaksi-tanggal"
                >
                  Tanggal Transaksi
                </label>
                <input
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                  id="transaksi-tanggal"
                  onChange={handleUbahTanggal}
                  required
                  type="date"
                  value={tanggal}
                />
              </div>

              <div>
                <label
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                  htmlFor="transaksi-alasan-masuk"
                >
                  Alasan Barang Masuk
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                  id="transaksi-alasan-masuk"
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

              <div>
                <label
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                  htmlFor="transaksi-harga-beli"
                >
                  Harga Beli Satuan (Rp)
                </label>
                <input
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                  id="transaksi-harga-beli"
                  min={0}
                  onChange={handleUbahHargaBeli}
                  required
                  step={1000}
                  type="number"
                  value={hargaBeliStr}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                  htmlFor="transaksi-keterangan"
                >
                  Keterangan
                </label>
                <input
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                  id="transaksi-keterangan"
                  onChange={handleUbahKeterangan}
                  placeholder="Contoh: Pengadaan PO-2026-145 dari distributor resmi"
                  type="text"
                  value={keterangan}
                />
              </div>
            </div>

            {pesanError ? (
              <div
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
                role="alert"
              >
                {pesanError}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#6E1F2F]" />
                <span>
                  Stok, KPI Dashboard, dan Peringatan Stok Menipis langsung
                  terbarui otomatis.
                </span>
              </p>

              <button
                className="btn-royal-glow inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!produkTerpilih}
                type="submit"
              >
                <Save className="h-4 w-4" />
                <span>Simpan Barang Masuk</span>
              </button>
            </div>
          </div>

          <TransactionPreviewCard
            pratinjau={pratinjau}
            produk={produkTerpilih}
          />
        </form>
      </section>

      <RecentTransactionsTable
        filterRiwayat={filterRiwayat}
        onUbahFilterRiwayat={setFilterRiwayat}
        riwayat={riwayatTerbaru}
      />
    </div>
  );
};
