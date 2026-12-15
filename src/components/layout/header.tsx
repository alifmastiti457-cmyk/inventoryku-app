import {
  Bell,
  Calendar,
  ChevronDown,
  ChevronRight,
  Eraser,
  LogOut,
  Menu,
  RotateCcw,
  ScanBarcode,
  Search,
  X,
} from "lucide-react";
import type { ChangeEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatTanggalSedang } from "../../domain/formatters";
import type {
  FilterTanggal,
  MenuSidebarId,
  PengaturanAplikasi,
  PeranPengguna,
  PresetRentangTanggal,
} from "../../domain/types";
import { cn } from "../../utils/cn";
import { DAFTAR_MENU_SIDEBAR } from "./sidebar";

type PresetSederhana = Exclude<PresetRentangTanggal, "custom">;

interface PresetButtonProps {
  id: PresetSederhana;
  label: string;
  onSelect: (preset: PresetSederhana) => void;
  terpilih: boolean;
}

const PresetButton = ({ id, label, terpilih, onSelect }: PresetButtonProps) => {
  const handleClick = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return (
    <button
      className={cn(
        "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
        terpilih
          ? "bg-[#6E1F2F] text-white shadow-xs"
          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
      )}
      onClick={handleClick}
      type="button"
    >
      {label}
    </button>
  );
};

interface HeaderProps {
  filterTanggal: FilterTanggal;
  jumlahPeringatan: number;
  kataKunci: string;
  menuAktif: MenuSidebarId;
  onBukaPeringatan: () => void;
  onBukaScanner: () => void;
  onBukaSidebarMobile: () => void;
  onKosongkanSemuaData: () => void;
  onLogout: () => void;
  onPilihPresetTanggal: (preset: PresetSederhana) => void;
  onResetDataDemo: () => void;
  onUbahKataKunci: (nilai: string) => void;
  onUbahRentangKustom: (mulai: string, selesai: string) => void;
  pengaturan: PengaturanAplikasi;
  peran: PeranPengguna;
}

const REGEX_SPASI = /\s+/u;

const ambilInisialNama = (nama: string): string => {
  const kata = nama.trim().split(REGEX_SPASI).filter(Boolean);
  if (kata.length === 0) {
    return "IK";
  }
  const pertama = kata[0]?.[0] ?? "I";
  const kedua = kata[1]?.[0] ?? kata[0]?.[1] ?? "K";
  return `${pertama}${kedua}`.toUpperCase();
};

const formatJamSekarang = (date: Date): string =>
  new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

const PRESET_OPTIONS: Array<{ id: PresetSederhana; label: string }> = [
  { id: "7d", label: "7 Hari" },
  { id: "30d", label: "30 Hari" },
  { id: "90d", label: "90 Hari" },
];

export const Header = ({
  menuAktif,
  pengaturan,
  peran,
  jumlahPeringatan,
  kataKunci,
  onUbahKataKunci,
  filterTanggal,
  onPilihPresetTanggal,
  onUbahRentangKustom,
  onKosongkanSemuaData,
  onLogout,
  onResetDataDemo,
  onBukaSidebarMobile,
  onBukaScanner,
  onBukaPeringatan,
}: HeaderProps) => {
  const [popoverTanggalBuka, setPopoverTanggalBuka] = useState(false);
  const [dropdownProfilBuka, setDropdownProfilBuka] = useState(false);
  const [konfirmasiKosongkan, setKonfirmasiKosongkan] = useState(false);
  const [draftMulai, setDraftMulai] = useState(filterTanggal.mulai);
  const [draftSelesai, setDraftSelesai] = useState(filterTanggal.selesai);
  const [waktuLabel, setWaktuLabel] = useState(() =>
    formatJamSekarang(new Date())
  );

  const tanggalRef = useRef<HTMLDivElement>(null);
  const profilRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const infoMenu = DAFTAR_MENU_SIDEBAR.find((item) => item.id === menuAktif);
  const namaHalaman = infoMenu?.label ?? "Dashboard";

  useEffect(() => {
    setDraftMulai(filterTanggal.mulai);
    setDraftSelesai(filterTanggal.selesai);
  }, [filterTanggal.mulai, filterTanggal.selesai]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setWaktuLabel(formatJamSekarang(new Date()));
    }, 30_000);
    return () => {
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (tanggalRef.current && !tanggalRef.current.contains(target)) {
        setPopoverTanggalBuka(false);
      }
      if (profilRef.current && !profilRef.current.contains(target)) {
        setDropdownProfilBuka(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleUbahInputCari = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onUbahKataKunci(event.target.value);
    },
    [onUbahKataKunci]
  );

  const handleBersihkanCari = useCallback(() => {
    onUbahKataKunci("");
  }, [onUbahKataKunci]);

  const handleTogglePopoverTanggal = useCallback(() => {
    setPopoverTanggalBuka((prev) => !prev);
  }, []);

  const handleToggleDropdownProfil = useCallback(() => {
    setDropdownProfilBuka((prev) => !prev);
  }, []);

  const handlePilihPreset = useCallback(
    (preset: PresetSederhana) => {
      onPilihPresetTanggal(preset);
      setPopoverTanggalBuka(false);
    },
    [onPilihPresetTanggal]
  );

  const handleUbahDraftMulai = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraftMulai(event.target.value);
    },
    []
  );

  const handleUbahDraftSelesai = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraftSelesai(event.target.value);
    },
    []
  );

  const handleTerapkanKustom = useCallback(() => {
    if (draftMulai && draftSelesai) {
      onUbahRentangKustom(draftMulai, draftSelesai);
      setPopoverTanggalBuka(false);
    }
  }, [draftMulai, draftSelesai, onUbahRentangKustom]);

  const handleResetDemo = useCallback(() => {
    onResetDataDemo();
    setKonfirmasiKosongkan(false);
    setDropdownProfilBuka(false);
  }, [onResetDataDemo]);

  const handleMintaKosongkan = useCallback(() => {
    setKonfirmasiKosongkan(true);
  }, []);

  const handleBatalKosongkan = useCallback(() => {
    setKonfirmasiKosongkan(false);
  }, []);

  const handleKonfirmasiKosongkan = useCallback(() => {
    onKosongkanSemuaData();
    setKonfirmasiKosongkan(false);
    setDropdownProfilBuka(false);
  }, [onKosongkanSemuaData]);

  const handleKeluar = useCallback(() => {
    setDropdownProfilBuka(false);
    onLogout();
  }, [onLogout]);

  const labelPeriode =
    filterTanggal.preset === "custom"
      ? `${formatTanggalSedang(filterTanggal.mulai)} – ${formatTanggalSedang(filterTanggal.selesai)}`
      : (PRESET_OPTIONS.find((item) => item.id === filterTanggal.preset)
          ?.label ?? "30 Hari");

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DDD3]/75 bg-[#F8F5F0]/88 px-4 py-3 shadow-[0_6px_22px_-12px_rgba(27,20,22,0.12)] backdrop-blur-xl lg:px-8">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="order-1 flex items-center gap-2.5">
          <button
            aria-label="Buka navigasi sidebar"
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#1B1416] transition-colors hover:bg-white lg:hidden"
            onClick={onBukaSidebarMobile}
            type="button"
          >
            <Menu className="h-4 w-4" />
          </button>

          <nav
            aria-label="Breadcrumb"
            className="glass-pill flex min-w-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:px-4"
          >
            <span className="hidden font-bold text-[#1B1416] sm:inline">
              InventoriKu
            </span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-slate-400 sm:inline" />
            <span className="truncate font-semibold text-[#1B1416] sm:font-medium sm:text-slate-600">
              {namaHalaman}
            </span>
          </nav>

          <div className="hidden items-center gap-2 px-2 text-xs text-slate-600 xl:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
            <span
              className="font-semibold text-[#1B1416]"
              data-testid="sidebar-nama-gudang"
            >
              {pengaturan.namaGudang}
            </span>
            <span className="text-slate-400">•</span>
            <span className="font-medium text-slate-600 tabular-nums">
              {waktuLabel}
            </span>
          </div>
        </div>

        <div className="order-3 flex w-full items-center gap-2 sm:order-2 sm:w-auto sm:flex-1 sm:justify-end">
          <button
            aria-label="Scan barcode produk atau QR nota"
            className="glass-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#6E1F2F] transition-colors hover:bg-white"
            data-testid="btn-buka-scanner"
            onClick={onBukaScanner}
            title="Scan Barcode / QR Nota"
            type="button"
          >
            <ScanBarcode className="h-4 w-4" />
          </button>

          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-500"
            />
            <label className="sr-only" htmlFor="pencarian-produk-header">
              Cari produk atau SKU
            </label>
            <input
              className="glass-pill w-full rounded-full py-2 pr-12 pl-10 text-xs text-slate-800 placeholder:text-slate-500 focus:border-[#6E1F2F]/60 focus:bg-white focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
              id="pencarian-produk-header"
              onChange={handleUbahInputCari}
              placeholder="Cari produk, SKU, nota..."
              ref={searchInputRef}
              type="search"
              value={kataKunci}
            />
            {kataKunci.length > 0 ? (
              <button
                aria-label="Bersihkan pencarian"
                className="absolute top-1/2 right-2.5 z-10 -translate-y-1/2 rounded-full p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
                onClick={handleBersihkanCari}
                type="button"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-3 z-10 hidden -translate-y-1/2 rounded-md border border-slate-200/90 bg-slate-100/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 sm:inline-block">
                ⌘K
              </kbd>
            )}
          </div>

          <div className="relative shrink-0" ref={tanggalRef}>
            <button
              aria-expanded={popoverTanggalBuka}
              className="glass-pill flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-white"
              onClick={handleTogglePopoverTanggal}
              type="button"
            >
              <Calendar className="h-3.5 w-3.5 text-[#6E1F2F]" />
              <span className="whitespace-nowrap">{labelPeriode}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>

            {popoverTanggalBuka ? (
              <div className="glass-card absolute right-0 z-30 mt-2.5 w-72 bg-white/95 p-4 shadow-2xl">
                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Filter Rentang Tanggal
                </p>

                <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                  {PRESET_OPTIONS.map((preset) => (
                    <PresetButton
                      id={preset.id}
                      key={preset.id}
                      label={preset.label}
                      onSelect={handlePilihPreset}
                      terpilih={filterTanggal.preset === preset.id}
                    />
                  ))}
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="mb-2 text-xs font-semibold text-slate-700">
                    Rentang Kustom
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label
                        className="mb-1 block text-[11px] text-slate-600"
                        htmlFor="tanggal-mulai"
                      >
                        Mulai
                      </label>
                      <input
                        className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#6E1F2F] focus:outline-none"
                        id="tanggal-mulai"
                        onChange={handleUbahDraftMulai}
                        type="date"
                        value={draftMulai}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-1 block text-[11px] text-slate-600"
                        htmlFor="tanggal-selesai"
                      >
                        Selesai
                      </label>
                      <input
                        className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#6E1F2F] focus:outline-none"
                        id="tanggal-selesai"
                        onChange={handleUbahDraftSelesai}
                        type="date"
                        value={draftSelesai}
                      />
                    </div>
                  </div>
                  <button
                    className="btn-royal-glow mt-3 w-full rounded-full py-2 text-xs font-semibold text-white"
                    onClick={handleTerapkanKustom}
                    type="button"
                  >
                    Terapkan Rentang Kustom
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="order-2 flex items-center gap-2 sm:order-3">
          {peran === "admin" ? (
            <button
              aria-label="Lihat peringatan stok menipis"
              className="glass-pill relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-white hover:text-[#6E1F2F]"
              onClick={onBukaPeringatan}
              title="Peringatan Stok Menipis"
              type="button"
            >
              <Bell className="h-4 w-4" />
              {jumlahPeringatan > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums ring-2 ring-white">
                  {jumlahPeringatan}
                </span>
              ) : null}
            </button>
          ) : null}

          <div className="relative" ref={profilRef}>
            <button
              aria-expanded={dropdownProfilBuka}
              className="glass-pill flex items-center gap-2.5 rounded-full py-1 pr-2.5 pl-1.5 text-left transition-colors hover:bg-white sm:pr-3"
              onClick={handleToggleDropdownProfil}
              type="button"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#6E1F2F] to-[#1B1416] text-xs font-bold text-white shadow-sm">
                {ambilInisialNama(pengaturan.namaAdmin)}
              </span>
              <span className="hidden max-w-[140px] sm:block">
                <span
                  className="block truncate text-xs leading-tight font-bold text-[#1B1416]"
                  data-testid="header-nama-admin"
                >
                  {peran === "kasir" ? "Kasir" : pengaturan.namaAdmin}
                </span>
                <span className="block truncate text-[11px] text-slate-600">
                  {peran === "kasir" ? "Akses Kasir" : pengaturan.jabatanAdmin}
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>

            {dropdownProfilBuka ? (
              <div className="glass-card absolute right-0 z-30 mt-2.5 w-64 bg-white/95 p-3.5 shadow-2xl">
                <div className="border-b border-slate-100 pb-3">
                  <p className="text-sm font-bold text-[#1B1416]">
                    {pengaturan.namaAdmin}
                  </p>
                  <p className="text-xs text-slate-600">
                    {pengaturan.emailAdmin} • {pengaturan.namaGudang}
                  </p>
                </div>
                <div className="py-2.5 text-xs text-slate-600">
                  <p>Valuasi: Biaya Rata-Rata Tertimbang</p>
                  <p className="mt-0.5">Persistensi: Penyimpanan Lokal</p>
                </div>
                <div className="space-y-2">
                  {peran === "admin" ? (
                    <>
                      {konfirmasiKosongkan ? (
                        <div className="rounded-2xl border border-[#6E1F2F]/25 bg-[#F6EBEE]/70 p-2.5">
                          <p className="text-[11px] font-semibold text-[#6E1F2F]">
                            Kosongkan semua stok & transaksi jadi 0?
                          </p>
                          <div className="mt-2 flex items-center gap-1.5">
                            <button
                              className="flex-1 rounded-full border border-[#DFD4C8] bg-white py-1.5 text-[11px] font-semibold text-[#1B1416] hover:bg-[#F8F5F0]"
                              onClick={handleBatalKosongkan}
                              type="button"
                            >
                              Batal
                            </button>
                            <button
                              className="flex-1 rounded-full bg-[#6E1F2F] py-1.5 text-[11px] font-semibold text-white hover:bg-[#571724]"
                              data-testid="header-konfirmasi-reset-nol"
                              onClick={handleKonfirmasiKosongkan}
                              type="button"
                            >
                              Ya, Jadi 0
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#6E1F2F]/30 bg-[#F6EBEE]/70 px-3 py-2 text-xs font-semibold text-[#6E1F2F] transition-colors hover:bg-[#6E1F2F] hover:text-white"
                          data-testid="header-btn-reset-nol"
                          onClick={handleMintaKosongkan}
                          type="button"
                        >
                          <Eraser className="h-3.5 w-3.5" />
                          <span>Reset Semua ke 0</span>
                        </button>
                      )}

                      <button
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#6E1F2F]/30 hover:bg-[#F8F5F0] hover:text-[#6E1F2F]"
                        onClick={handleResetDemo}
                        type="button"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Muat Ulang Data Awal</span>
                      </button>
                    </>
                  ) : (
                    <p className="rounded-xl bg-[#F8F5F0] px-3 py-2 text-[11px] text-[#6D625D]">
                      Mode <strong>Kasir</strong>: hanya dapat melihat stok dan
                      mencatat penjualan.
                    </p>
                  )}

                  <button
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-[#DFD4C8] bg-white px-3 py-2 text-xs font-semibold text-[#1B1416] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                    data-testid="header-btn-logout"
                    onClick={handleKeluar}
                    type="button"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Keluar (Ganti Akun)</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
};
