import {
  Building2,
  Database,
  Download,
  Eraser,
  FileSpreadsheet,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Upload,
} from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toDateKey } from "../../domain/formatters";
import type {
  PengaturanAplikasi,
  PresetRentangTanggal,
  StateInventori,
} from "../../domain/types";
import {
  buatPayloadBackup,
  validasiDanParseBackup,
} from "../../repository/inventory-repository";

type PresetSederhana = Exclude<PresetRentangTanggal, "custom">;

interface SettingsPageProps {
  onEksporExcel: () => void;
  onKosongkanSemuaData: () => void;
  onNolkanSemuaStok: () => void;
  onNotifikasi: (pesan: string) => void;
  onResetDataDemo: () => void;
  onRestoreBackup: (
    stateBaru: StateInventori,
    pengaturanBaru: PengaturanAplikasi
  ) => void;
  onSimpanPengaturan: (pengaturanBaru: PengaturanAplikasi) => void;
  pengaturan: PengaturanAplikasi;
  sedangEksporExcel: boolean;
  stateInventori: StateInventori;
}

export const SettingsPage = ({
  pengaturan,
  stateInventori,
  onSimpanPengaturan,
  onRestoreBackup,
  onEksporExcel,
  sedangEksporExcel,
  onKosongkanSemuaData,
  onNolkanSemuaStok,
  onResetDataDemo,
  onNotifikasi,
}: SettingsPageProps) => {
  const [namaGudang, setNamaGudang] = useState(pengaturan.namaGudang);
  const [namaAdmin, setNamaAdmin] = useState(pengaturan.namaAdmin);
  const [jabatanAdmin, setJabatanAdmin] = useState(pengaturan.jabatanAdmin);
  const [emailAdmin, setEmailAdmin] = useState(pengaturan.emailAdmin);
  const [nomorWhatsApp, setNomorWhatsApp] = useState(
    pengaturan.nomorWhatsApp ?? ""
  );
  const [batasMinimumStr, setBatasMinimumStr] = useState(
    String(pengaturan.batasStokMinimumDefault)
  );
  const [periodeDefault, setPeriodeDefault] = useState<PresetSederhana>(
    pengaturan.periodeDefault
  );
  const [errorImpor, setErrorImpor] = useState<string | null>(null);
  const [konfirmasiReset, setKonfirmasiReset] = useState(false);
  const [konfirmasiNolkan, setKonfirmasiNolkan] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNamaGudang(pengaturan.namaGudang);
    setNamaAdmin(pengaturan.namaAdmin);
    setJabatanAdmin(pengaturan.jabatanAdmin);
    setEmailAdmin(pengaturan.emailAdmin);
    setNomorWhatsApp(pengaturan.nomorWhatsApp ?? "");
    setBatasMinimumStr(String(pengaturan.batasStokMinimumDefault));
    setPeriodeDefault(pengaturan.periodeDefault);
  }, [pengaturan]);

  const handleUbahNamaGudang = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setNamaGudang(event.target.value);
    },
    []
  );

  const handleUbahNamaAdmin = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setNamaAdmin(event.target.value);
    },
    []
  );

  const handleUbahJabatan = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setJabatanAdmin(event.target.value);
    },
    []
  );

  const handleUbahEmail = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setEmailAdmin(event.target.value);
    },
    []
  );

  const handleUbahWhatsApp = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setNomorWhatsApp(event.target.value);
    },
    []
  );

  const handleUbahBatasMinimum = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setBatasMinimumStr(event.target.value);
    },
    []
  );

  const handleUbahPeriodeDefault = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      setPeriodeDefault(event.target.value as PresetSederhana);
    },
    []
  );

  const handleSimpan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const batasAngka = Number.parseInt(batasMinimumStr, 10);
    const batasValid =
      Number.isInteger(batasAngka) && batasAngka >= 0 ? batasAngka : 10;

    onSimpanPengaturan({
      namaGudang: namaGudang.trim() || "Gudang Utama",
      namaAdmin: namaAdmin.trim() || "Admin Gudang",
      jabatanAdmin: jabatanAdmin.trim() || "Admin Gudang",
      emailAdmin: emailAdmin.trim() || "admin@inventoriku.id",
      nomorWhatsApp: nomorWhatsApp.trim(),
      batasStokMinimumDefault: batasValid,
      periodeDefault,
    });
  };

  const handleEksporBackupJson = useCallback(() => {
    const payload = buatPayloadBackup(stateInventori, pengaturan);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const namaBerkas = `InventoriKu-Backup_${toDateKey(new Date())}.json`;
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = namaBerkas;
    anchor.click();
    URL.revokeObjectURL(url);
    onNotifikasi(`Cadangan data berhasil diunduh (${namaBerkas}).`);
  }, [stateInventori, pengaturan, onNotifikasi]);

  const handleKlikImpor = useCallback(() => {
    setErrorImpor(null);
    fileInputRef.current?.click();
  }, []);

  const handlePilihFileBackup = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      setErrorImpor(null);
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) {
        return;
      }
      try {
        const isi = await file.text();
        const backup = validasiDanParseBackup(isi);
        onRestoreBackup(backup.state, backup.pengaturan);
      } catch (error) {
        const pesan =
          error instanceof Error
            ? error.message
            : "Gagal membaca berkas cadangan JSON.";
        setErrorImpor(pesan);
      }
    },
    [onRestoreBackup]
  );

  const handleMintaReset = useCallback(() => {
    setKonfirmasiReset(true);
  }, []);

  const handleBatalReset = useCallback(() => {
    setKonfirmasiReset(false);
  }, []);

  const handleKonfirmasiReset = useCallback(() => {
    setKonfirmasiReset(false);
    onResetDataDemo();
  }, [onResetDataDemo]);

  const handleMintaNolkan = useCallback(() => {
    setKonfirmasiNolkan(true);
  }, []);

  const handleBatalNolkan = useCallback(() => {
    setKonfirmasiNolkan(false);
  }, []);

  const handleKonfirmasiKosongkanSemua = useCallback(() => {
    setKonfirmasiNolkan(false);
    onKosongkanSemuaData();
  }, [onKosongkanSemuaData]);

  const handleKonfirmasiNolkanStokSaja = useCallback(() => {
    setKonfirmasiNolkan(false);
    onNolkanSemuaStok();
  }, [onNolkanSemuaStok]);

  return (
    <div className="space-y-6">
      <div className="animate-hero-in">
        <h1 className="text-3xl leading-tight font-bold tracking-tight text-[#1B1416] sm:text-4xl">
          Pengaturan{" "}
          <span className="font-editorial-accent text-[38px] sm:text-[44px]">
            Sistem
          </span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola identitas gudang, profil admin, preferensi persediaan, serta
          cadangan data lokal InventoriKu.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSimpan}>
        <section
          aria-label="Identitas gudang dan profil admin"
          className="glass-card animate-card-in stagger-1 p-6"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B1416] text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1B1416]">
                Identitas Gudang & Profil Admin
              </h2>
              <p className="text-xs text-slate-500">
                Nama gudang dan profil ini langsung tampil pada sidebar, header,
                dan dokumen ekspor laporan
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="set-nama-gudang"
              >
                Nama Gudang / Toko
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="set-nama-gudang"
                onChange={handleUbahNamaGudang}
                required
                type="text"
                value={namaGudang}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="set-nama-admin"
              >
                Nama Admin
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="set-nama-admin"
                onChange={handleUbahNamaAdmin}
                required
                type="text"
                value={namaAdmin}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="set-jabatan-admin"
              >
                Jabatan / Peran
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="set-jabatan-admin"
                onChange={handleUbahJabatan}
                required
                type="text"
                value={jabatanAdmin}
              />
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="set-email-admin"
              >
                Email Admin
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="set-email-admin"
                onChange={handleUbahEmail}
                required
                type="email"
                value={emailAdmin}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="set-nomor-wa"
              >
                Nomor WhatsApp Notifikasi Stok (Opsional)
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="set-nomor-wa"
                onChange={handleUbahWhatsApp}
                placeholder="Contoh: 081234567890 (tujuan kirim peringatan stok & restok)"
                type="tel"
                value={nomorWhatsApp}
              />
            </div>
          </div>
        </section>

        <section
          aria-label="Preferensi persediaan"
          className="glass-card animate-card-in stagger-2 p-6"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1B1416]">
                Preferensi Persediaan
              </h2>
              <p className="text-xs text-slate-500">
                Nilai bawaan saat menambahkan produk baru dan membuka halaman
                analitik
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="set-batas-min"
              >
                Batas Stok Minimum Bawaan (Produk Baru)
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="set-batas-min"
                min={0}
                onChange={handleUbahBatasMinimum}
                required
                type="number"
                value={batasMinimumStr}
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Otomatis terisi saat kamu menambah SKU baru di halaman Daftar
                Stok
              </p>
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-slate-700"
                htmlFor="set-periode-default"
              >
                Rentang Tanggal Default
              </label>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                id="set-periode-default"
                onChange={handleUbahPeriodeDefault}
                value={periodeDefault}
              >
                <option value="7d">7 Hari Terakhir</option>
                <option value="30d">30 Hari Terakhir</option>
                <option value="90d">90 Hari Terakhir</option>
              </select>
              <p className="mt-1 text-[11px] text-slate-400">
                Langsung diterapkan ke Dashboard, Penjualan, dan Laporan saat
                disimpan
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
            <button
              className="btn-royal-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
              type="submit"
            >
              <Save className="h-4 w-4" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </section>
      </form>

      <section
        aria-label="Manajemen data lokal"
        className="glass-card animate-card-in stagger-3 p-6"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#1B1416]">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#1B1416]">
              Manajemen Data Lokal
            </h2>
            <p className="text-xs text-slate-500">
              Data tersimpan aman di browser ini ({stateInventori.produk.length}{" "}
              SKU • {stateInventori.mutasi.length} catatan mutasi •{" "}
              {stateInventori.penjualan.length} nota penjualan)
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5DDD3] bg-[#F8F5F0] p-4">
            <div>
              <p className="text-sm font-bold text-[#1B1416]">
                Cadangkan & Ekspor Data
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Unduh seluruh produk, log mutasi, dan penjualan ke Excel (.xlsx)
                atau arsip cadangan JSON.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-700/30 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-700 hover:text-white disabled:opacity-60"
                data-testid="btn-ekspor-excel-pengaturan"
                disabled={sedangEksporExcel}
                onClick={onEksporExcel}
                type="button"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>
                  {sedangEksporExcel ? "Mengekspor..." : "Ekspor Excel (.xlsx)"}
                </span>
              </button>
              <button
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DFD4C8] bg-white px-3 py-2 text-xs font-semibold text-[#1B1416] transition-colors hover:border-[#6E1F2F]/40 hover:text-[#6E1F2F]"
                data-testid="btn-backup-json"
                onClick={handleEksporBackupJson}
                type="button"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Backup JSON</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#E5DDD3] bg-[#F8F5F0] p-4">
            <div>
              <p className="text-sm font-bold text-[#1B1416]">
                Pulihkan Data (Restore)
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Muat ulang data dari berkas cadangan JSON InventoriKu yang
                pernah diunduh.
              </p>
            </div>
            <div>
              <input
                accept="application/json,.json"
                className="hidden"
                onChange={handlePilihFileBackup}
                ref={fileInputRef}
                type="file"
              />
              <button
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD4C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B1416] transition-colors hover:border-[#6E1F2F]/40 hover:text-[#6E1F2F]"
                data-testid="btn-restore-json"
                onClick={handleKlikImpor}
                type="button"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Impor Backup JSON</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#6E1F2F]/30 bg-[#F6EBEE]/65 p-4">
            <div>
              <p className="text-sm font-bold text-[#6E1F2F]">
                Reset Semua ke 0 (Mulai Bersih)
              </p>
              <p className="mt-1 text-xs text-[#59232E]/85">
                Nolkan seluruh stok, nilai persediaan, mutasi, dan penjualan
                menjadi 0 agar siap diisi daftar barang milikmu sendiri.
              </p>
            </div>
            {konfirmasiNolkan ? (
              <div className="mt-4 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    className="flex-1 rounded-xl bg-[#6E1F2F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#571724]"
                    data-testid="btn-konfirmasi-kosongkan-semua"
                    onClick={handleKonfirmasiKosongkanSemua}
                    type="button"
                  >
                    Kosongkan Semua (0 SKU)
                  </button>
                  {stateInventori.produk.length > 0 ? (
                    <button
                      className="flex-1 rounded-xl border border-[#6E1F2F]/35 bg-white px-3 py-2 text-xs font-semibold text-[#6E1F2F] transition-colors hover:bg-[#F6EBEE]"
                      data-testid="btn-konfirmasi-nolkan-stok"
                      onClick={handleKonfirmasiNolkanStokSaja}
                      type="button"
                    >
                      Nolkan Stok Saja
                    </button>
                  ) : null}
                </div>
                <button
                  className="w-full rounded-xl border border-[#DFD4C8] bg-white py-1.5 text-xs font-semibold text-[#1B1416] hover:bg-[#F8F5F0]"
                  onClick={handleBatalNolkan}
                  type="button"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                className="btn-royal-glow mt-4 inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
                data-testid="btn-reset-ke-nol"
                onClick={handleMintaNolkan}
                type="button"
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>Reset Semua ke 0</span>
              </button>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#E5DDD3] bg-[#EDE6DD]/55 p-4">
            <div>
              <p className="text-sm font-bold text-[#1B1416]">
                Muat Ulang Data Awal
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Kembalikan 30 SKU katalog produk awal (sembako, minuman,
                perawatan) beserta riwayat transaksi dasarnya.
              </p>
            </div>
            {konfirmasiReset ? (
              <div className="mt-4 flex items-center gap-2">
                <button
                  className="flex-1 rounded-xl border border-[#DFD4C8] bg-white py-2 text-xs font-semibold text-[#1B1416] hover:bg-[#F8F5F0]"
                  onClick={handleBatalReset}
                  type="button"
                >
                  Batal
                </button>
                <button
                  className="flex-1 rounded-xl bg-[#1B1416] py-2 text-xs font-semibold text-white hover:bg-[#33272A]"
                  onClick={handleKonfirmasiReset}
                  type="button"
                >
                  Ya, Muat Ulang
                </button>
              </div>
            ) : (
              <button
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFD4C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B1416] transition-colors hover:border-[#1B1416] hover:bg-[#1B1416] hover:text-white"
                onClick={handleMintaReset}
                type="button"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Muat Ulang Data Awal</span>
              </button>
            )}
          </div>
        </div>

        {errorImpor ? (
          <div
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
            role="alert"
          >
            {errorImpor}
          </div>
        ) : null}
      </section>
    </div>
  );
};
