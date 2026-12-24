import {
  ArrowLeftRight,
  CheckCircle2,
  FileSpreadsheet,
  ShoppingBag,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { LowStockPage } from "./components/alerts/low-stock-page";
import { LoginScreen } from "./components/auth/login-screen";
import { KpiCards } from "./components/dashboard/kpi-cards";
import { LowStockAlerts } from "./components/dashboard/low-stock-alerts";
import { MutationLogTable } from "./components/dashboard/mutation-log-table";
import type { PresetModalMutasi } from "./components/dashboard/mutation-modal";
import { MutationModal } from "./components/dashboard/mutation-modal";
import { SaleModal } from "./components/dashboard/sale-modal";
import { StockTrendChart } from "./components/dashboard/stock-trend-chart";
import { Header } from "./components/layout/header";
import { LoadingScreen } from "./components/layout/loading-screen";
import { Sidebar } from "./components/layout/sidebar";
import { ReportsPage } from "./components/reports/reports-page";
import { SalesPage } from "./components/sales/sales-page";
import { SettingsPage } from "./components/settings/settings-page";
import { BarcodeScannerModal } from "./components/shared/barcode-scanner-modal";
import { AddProductModal } from "./components/stock/add-product-modal";
import { DeleteProductModal } from "./components/stock/delete-product-modal";
import { EditProductModal } from "./components/stock/edit-product-modal";
import { StockListPage } from "./components/stock/stock-list-page";
import { TransactionRecordingPage } from "./components/transactions/transaction-recording-page";
import { formatTanggalSedang } from "./domain/formatters";
import type {
  InputEditProduk,
  InputItemPenjualan,
  InputProdukBaru,
} from "./domain/inventory-engine";
import {
  ambilDaftarKategori,
  ambilPeringatanStok,
  buatRentangTanggalDariPreset,
  catatBarangKeluar,
  catatBarangMasuk,
  catatPenjualan,
  filterMutasiStok,
  filterPenjualan,
  hapusProduk,
  hitungLaporanPersediaan,
  hitungRingkasanKpi,
  hitungRingkasanPenjualan,
  hitungTrenStokHarian,
  nolkanSemuaStok,
  restokMassalPeringatan,
  tambahProdukBaru,
  ubahBatasStokMinimum,
  ubahProduk,
} from "./domain/inventory-engine";
import type {
  AlasanBarangKeluar,
  AlasanBarangMasuk,
  FilterTanggal,
  KanalNonTunai,
  MenuSidebarId,
  MetodePembayaran,
  PengaturanAplikasi,
  PeringatanStok,
  PresetRentangTanggal,
  Produk,
  SesiPengguna,
  StateInventori,
  TipeMutasi,
} from "./domain/types";
import { MENU_IZIN_PERAN } from "./domain/types";
import { fetchCloudSnapshot, pushCloudSnapshot } from "./repository/cloud-sync";
import { createLocalStorageInventoryRepository } from "./repository/inventory-repository";
import { eksporSemuaDataExcel } from "./utils/export-report";

const repository = createLocalStorageInventoryRepository();
const AUTH_SESSION_KEY = "inventoriku:auth:v2";

const bacaSesiLogin = (): SesiPengguna | null => {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<SesiPengguna>;
    if (
      typeof parsed.username === "string" &&
      (parsed.peran === "admin" || parsed.peran === "kasir") &&
      typeof parsed.labelPeran === "string"
    ) {
      return parsed as SesiPengguna;
    }
  } catch {
    return null;
  }
  return null;
};

const ambilNamaSapaan = (
  peran: SesiPengguna["peran"],
  namaAdmin: string
): string => {
  if (peran === "kasir") {
    return "Kasir";
  }
  return namaAdmin.trim().split(" ")[0] ?? namaAdmin;
};

export const App = () => {
  const [state, setState] = useState<StateInventori>(() => repository.load());
  const [pengaturan, setPengaturan] = useState<PengaturanAplikasi>(() =>
    repository.loadSettings()
  );
  const [menuAktif, setMenuAktif] = useState<MenuSidebarId>("dashboard");
  const handlePilihMenu = useCallback((menu: MenuSidebarId) => {
    startTransition(() => {
      setMenuAktif(menu);
    });
  }, []);
  const [sidebarMobileBuka, setSidebarMobileBuka] = useState(false);

  const [kataKunci, setKataKunci] = useState("");
  const [filterTanggal, setFilterTanggal] = useState<FilterTanggal>(() =>
    buatRentangTanggalDariPreset(repository.loadSettings().periodeDefault)
  );
  const [filterTipeMutasi, setFilterTipeMutasi] = useState<
    TipeMutasi | "semua"
  >("semua");

  const [modalMutasiBuka, setModalMutasiBuka] = useState(false);
  const [presetMutasi, setPresetMutasi] = useState<PresetModalMutasi | null>(
    null
  );
  const [modalPenjualanBuka, setModalPenjualanBuka] = useState(false);
  const [modalTambahProdukBuka, setModalTambahProdukBuka] = useState(false);
  const [produkAkanDiedit, setProdukAkanDiedit] = useState<Produk | null>(null);
  const [produkAkanDihapus, setProdukAkanDihapus] = useState<Produk | null>(
    null
  );
  const [notifikasi, setNotifikasi] = useState<string | null>(null);
  const [sedangEksporExcel, setSedangEksporExcel] = useState(false);
  const [sedangMemuatAwal, setSedangMemuatAwal] = useState(true);
  const [sesiPengguna, setSesiPengguna] = useState<SesiPengguna | null>(
    bacaSesiLogin
  );
  const [modalScannerBuka, setModalScannerBuka] = useState(false);
  const lastCloudSyncRef = useRef<string | null>(null);

  const sinkronKeCloud = useCallback(
    async (payload: {
      settings?: PengaturanAplikasi;
      state?: StateInventori;
    }) => {
      const updatedAt = await pushCloudSnapshot(payload);
      if (updatedAt) {
        lastCloudSyncRef.current = updatedAt;
      }
    },
    []
  );

  useEffect(() => {
    let aktif = true;

    const terapkanCloud = (
      snapshot: Awaited<ReturnType<typeof fetchCloudSnapshot>>,
      inisial: boolean
    ) => {
      if (!(aktif && snapshot)) {
        return;
      }
      if (!snapshot.state) {
        if (inisial) {
          void sinkronKeCloud({
            state: repository.load(),
            settings: repository.loadSettings(),
          });
        }
        return;
      }
      const adaPembaruan =
        inisial ||
        (snapshot.updatedAt !== null &&
          snapshot.updatedAt !== lastCloudSyncRef.current);
      if (!adaPembaruan) {
        return;
      }
      lastCloudSyncRef.current = snapshot.updatedAt;
      setState(snapshot.state);
      repository.save(snapshot.state);
      if (snapshot.settings) {
        setPengaturan(snapshot.settings);
        repository.saveSettings(snapshot.settings);
      }
    };

    const tarikDariCloud = async (inisial: boolean) => {
      const snapshot = await fetchCloudSnapshot();
      terapkanCloud(snapshot, inisial);
    };

    void tarikDariCloud(true);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void tarikDariCloud(false);
      }
    }, 6000);

    const handleFocus = () => {
      void tarikDariCloud(false);
    };

    const handleStorage = () => {
      setState(repository.load());
      setPengaturan(repository.loadSettings());
    };

    window.addEventListener("focus", handleFocus);
    window.addEventListener("storage", handleStorage);

    return () => {
      aktif = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("storage", handleStorage);
    };
  }, [sinkronKeCloud]);

  const simpanState = useCallback(
    (stateBaru: StateInventori, pesanSukses: string) => {
      setState(stateBaru);
      repository.save(stateBaru);
      void sinkronKeCloud({ state: stateBaru });
      setNotifikasi(pesanSukses);
    },
    [sinkronKeCloud]
  );

  const ringkasanKpi = useMemo(
    () => hitungRingkasanKpi(state, filterTanggal),
    [state, filterTanggal]
  );

  const trenHarian = useMemo(
    () => hitungTrenStokHarian(state.mutasi, filterTanggal),
    [state.mutasi, filterTanggal]
  );

  const semuaPeringatan = useMemo(
    () => ambilPeringatanStok(state.produk),
    [state.produk]
  );

  const peringatanTerfilter = useMemo(
    () => ambilPeringatanStok(state.produk, kataKunci),
    [state.produk, kataKunci]
  );

  const mutasiTerfilter = useMemo(
    () =>
      filterMutasiStok(state.mutasi, {
        filterTanggal,
        tipe: filterTipeMutasi,
        kataKunci,
      }),
    [state.mutasi, filterTanggal, filterTipeMutasi, kataKunci]
  );

  const laporanPersediaan = useMemo(
    () => hitungLaporanPersediaan(state, filterTanggal),
    [state, filterTanggal]
  );

  const mutasiPeriodeLaporan = useMemo(
    () =>
      filterMutasiStok(state.mutasi, {
        filterTanggal,
      }),
    [state.mutasi, filterTanggal]
  );

  const penjualanPeriodeLaporan = useMemo(
    () =>
      filterPenjualan(state.penjualan, {
        filterTanggal,
      }),
    [state.penjualan, filterTanggal]
  );

  const ringkasanPenjualanLaporan = useMemo(
    () => hitungRingkasanPenjualan(penjualanPeriodeLaporan),
    [penjualanPeriodeLaporan]
  );

  const daftarKategori = useMemo(
    () => ambilDaftarKategori(state.produk),
    [state.produk]
  );

  const handleTutupSidebarMobile = useCallback(() => {
    setSidebarMobileBuka(false);
  }, []);

  const handleBukaSidebarMobile = useCallback(() => {
    setSidebarMobileBuka(true);
  }, []);

  const handleBukaPeringatan = useCallback(() => {
    setMenuAktif("peringatan");
  }, []);

  const handleTutupNotifikasi = useCallback(() => {
    setNotifikasi(null);
  }, []);

  const handleSelesaiMemuatAwal = useCallback(() => {
    setSedangMemuatAwal(false);
  }, []);

  const handleLoginBerhasil = useCallback((sesi: SesiPengguna) => {
    try {
      window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sesi));
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
    setSesiPengguna(sesi);
    setMenuAktif("dashboard");
    setNotifikasi(
      `Berhasil masuk sebagai ${sesi.labelPeran} (${sesi.username}).`
    );
  }, []);

  const handleLogout = useCallback(() => {
    try {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
    setSesiPengguna(null);
    setMenuAktif("dashboard");
    setNotifikasi(null);
  }, []);

  const handleBukaScanner = useCallback(() => {
    setModalScannerBuka(true);
  }, []);

  const handleTutupScanner = useCallback(() => {
    setModalScannerBuka(false);
  }, []);

  const handleHasilScanBarcode = useCallback((kode: string) => {
    setKataKunci(kode);
    const kodeAtas = kode.toUpperCase();
    if (kodeAtas.startsWith("PJL-")) {
      setMenuAktif("penjualan");
      setNotifikasi(`Hasil scan nota "${kode}" ditampilkan di Penjualan.`);
      return;
    }
    setMenuAktif("produk");
    setNotifikasi(`Hasil scan "${kode}" ditampilkan di Daftar Stok.`);
  }, []);

  const handlePilihPresetTanggal = useCallback(
    (preset: Exclude<PresetRentangTanggal, "custom">) => {
      setFilterTanggal(buatRentangTanggalDariPreset(preset));
    },
    []
  );

  const handleUbahRentangKustom = useCallback(
    (mulai: string, selesai: string) => {
      setFilterTanggal({
        preset: "custom",
        mulai,
        selesai,
      });
    },
    []
  );

  const handleBukaModalMutasiDefault = useCallback(() => {
    setPresetMutasi({ tipe: "masuk" });
    setModalMutasiBuka(true);
  }, []);

  const handleTutupModalMutasi = useCallback(() => {
    setModalMutasiBuka(false);
  }, []);

  const handleBukaModalPenjualan = useCallback(() => {
    setModalPenjualanBuka(true);
  }, []);

  const handleTutupModalPenjualan = useCallback(() => {
    setModalPenjualanBuka(false);
  }, []);

  const handleBukaModalTambahProduk = useCallback(() => {
    setModalTambahProdukBuka(true);
  }, []);

  const handleTutupModalTambahProduk = useCallback(() => {
    setModalTambahProdukBuka(false);
  }, []);

  const handleRestokCepat = useCallback((item: PeringatanStok) => {
    setPresetMutasi({
      tipe: "masuk",
      produkId: item.produk.id,
      jumlah: item.rekomendasiRestok,
    });
    setModalMutasiBuka(true);
  }, []);

  const handleTambahStokProduk = useCallback((produk: Produk) => {
    const jumlahDefault =
      produk.stok <= produk.batasStokMinimum
        ? Math.max(
            produk.batasStokMinimum * 2 - produk.stok,
            produk.batasStokMinimum
          )
        : 5;
    setPresetMutasi({
      tipe: "masuk",
      produkId: produk.id,
      jumlah: jumlahDefault,
    });
    setModalMutasiBuka(true);
  }, []);

  const handleKurangiStokProduk = useCallback((produk: Produk) => {
    setPresetMutasi({
      tipe: "keluar",
      produkId: produk.id,
      jumlah: 1,
    });
    setModalMutasiBuka(true);
  }, []);

  const handleTutupEditProduk = useCallback(() => {
    setProdukAkanDiedit(null);
  }, []);

  const handleSimpanEditProduk = useCallback(
    (input: InputEditProduk) => {
      const hasil = ubahProduk(state, input);
      setProdukAkanDiedit(null);
      simpanState(
        hasil.state,
        `Detail produk ${hasil.produk.sku} (${hasil.produk.nama}) berhasil diperbarui.`
      );
    },
    [state, simpanState]
  );

  const handleBatalHapusProduk = useCallback(() => {
    setProdukAkanDihapus(null);
  }, []);

  const handleKonfirmasiHapusProduk = useCallback(
    (produkId: string) => {
      const hasil = hapusProduk(state, produkId);
      setProdukAkanDihapus(null);
      simpanState(
        hasil.state,
        `Produk ${hasil.produkDihapus.sku} (${hasil.produkDihapus.nama}) telah dihapus dari Daftar Stok.`
      );
    },
    [state, simpanState]
  );

  const handleSimpanProdukBaru = useCallback(
    (input: InputProdukBaru) => {
      const hasil = tambahProdukBaru(state, input);
      simpanState(
        hasil.state,
        `Produk baru ${hasil.produk.sku} (${hasil.produk.nama}) berhasil ditambahkan ke Daftar Stok.`
      );
    },
    [state, simpanState]
  );

  const handleUbahBatasMinimum = useCallback(
    (produkId: string, batasBaru: number) => {
      const hasil = ubahBatasStokMinimum(state, produkId, batasBaru);
      simpanState(
        hasil.state,
        `Batas stok minimum ${hasil.produk.sku} diperbarui menjadi ${batasBaru} ${hasil.produk.satuan}.`
      );
    },
    [state, simpanState]
  );

  const handleRestokMassal = useCallback(
    (items: Array<{ produkId: string; jumlah: number }>) => {
      const hasil = restokMassalPeringatan(state, items);
      simpanState(
        hasil.state,
        `Restok massal untuk ${hasil.mutasiDibuat.length} SKU berhasil dicatat.`
      );
    },
    [state, simpanState]
  );

  const handleSimpanMasuk = useCallback(
    (payload: {
      produkId: string;
      jumlah: number;
      hargaBeliSatuan: number;
      alasan: AlasanBarangMasuk;
      catatan: string;
      dibuatPada?: string;
    }) => {
      const hasil = catatBarangMasuk(state, payload);
      simpanState(
        hasil.state,
        `Barang masuk ${hasil.mutasi.kodeReferensi} (+${hasil.mutasi.jumlah} ${hasil.mutasi.namaProduk}) berhasil dicatat.`
      );
    },
    [state, simpanState]
  );

  const handleSimpanKeluar = useCallback(
    (payload: {
      produkId: string;
      jumlah: number;
      alasan: Exclude<AlasanBarangKeluar, "penjualan">;
      catatan: string;
      dibuatPada?: string;
    }) => {
      const hasil = catatBarangKeluar(state, payload);
      simpanState(
        hasil.state,
        `Barang keluar ${hasil.mutasi.kodeReferensi} (-${hasil.mutasi.jumlah} ${hasil.mutasi.namaProduk}) berhasil dicatat.`
      );
    },
    [state, simpanState]
  );

  const handleSimpanPenjualan = useCallback(
    (payload: {
      pelanggan: string;
      items: InputItemPenjualan[];
      metodePembayaran?: MetodePembayaran;
      kanalPembayaran?: KanalNonTunai;
      uangDiterima?: number;
      referensiPembayaran?: string;
      catatan: string;
      dibuatPada?: string;
    }) => {
      const hasil = catatPenjualan(state, {
        pelanggan: payload.pelanggan,
        items: payload.items,
        metodePembayaran: payload.metodePembayaran,
        kanalPembayaran: payload.kanalPembayaran,
        uangDiterima: payload.uangDiterima,
        referensiPembayaran: payload.referensiPembayaran,
        catatan: payload.catatan,
        dibuatPada: payload.dibuatPada,
      });
      simpanState(
        hasil.state,
        `Penjualan ${hasil.penjualan.kodeReferensi} (${hasil.penjualan.items.length} produk, ${hasil.penjualan.totalUnit} unit) berhasil dicatat dan stok otomatis terpotong.`
      );
    },
    [state, simpanState]
  );

  const handleSimpanPengaturan = useCallback(
    (pengaturanBaru: PengaturanAplikasi) => {
      setPengaturan(pengaturanBaru);
      repository.saveSettings(pengaturanBaru);
      void sinkronKeCloud({ settings: pengaturanBaru });
      setFilterTanggal(
        buatRentangTanggalDariPreset(pengaturanBaru.periodeDefault)
      );
      setNotifikasi("Pengaturan InventoriKu berhasil disimpan.");
    },
    [sinkronKeCloud]
  );

  const handleRestoreBackup = useCallback(
    (stateBaru: StateInventori, pengaturanBaru: PengaturanAplikasi) => {
      setState(stateBaru);
      repository.save(stateBaru);
      setPengaturan(pengaturanBaru);
      repository.saveSettings(pengaturanBaru);
      void sinkronKeCloud({ state: stateBaru, settings: pengaturanBaru });
      setFilterTanggal(
        buatRentangTanggalDariPreset(pengaturanBaru.periodeDefault)
      );
      setNotifikasi(
        `Data berhasil dipulihkan (${stateBaru.produk.length} SKU dan ${stateBaru.mutasi.length} mutasi).`
      );
    },
    [sinkronKeCloud]
  );

  const handleKosongkanSemuaData = useCallback(() => {
    const kosong = repository.clearAll();
    setState(kosong);
    void sinkronKeCloud({ state: kosong });
    setKataKunci("");
    setFilterTipeMutasi("semua");
    setNotifikasi(
      "Semua stok, produk, mutasi, dan penjualan telah direset ke 0. Siap diisi data barang baru."
    );
  }, [sinkronKeCloud]);

  const handleNolkanSemuaStok = useCallback(() => {
    const dinolkan = nolkanSemuaStok(state);
    setKataKunci("");
    setFilterTipeMutasi("semua");
    simpanState(
      dinolkan,
      `Stok untuk ${dinolkan.produk.length} SKU serta seluruh riwayat transaksi telah dinolkan ke 0.`
    );
  }, [state, simpanState]);

  const handleEksporSemuaExcel = useCallback(async () => {
    setSedangEksporExcel(true);
    try {
      const namaBerkas = await eksporSemuaDataExcel({
        namaGudang: pengaturan.namaGudang,
        stateInventori: state,
      });
      setNotifikasi(
        `Data lengkap InventoriKu berhasil diekspor ke Excel (${namaBerkas}).`
      );
    } catch {
      setNotifikasi("Gagal mengekspor data ke Excel. Silakan coba lagi.");
    } finally {
      setSedangEksporExcel(false);
    }
  }, [pengaturan.namaGudang, state]);

  const handleResetDataDemo = useCallback(() => {
    const segar = repository.reset();
    const pengaturanAwal = repository.resetSettings();
    setState(segar);
    setPengaturan(pengaturanAwal);
    void sinkronKeCloud({ state: segar, settings: pengaturanAwal });
    setKataKunci("");
    setFilterTipeMutasi("semua");
    setFilterTanggal(
      buatRentangTanggalDariPreset(pengaturanAwal.periodeDefault)
    );
    setNotifikasi("Katalog 30 SKU awal InventoriKu telah dimuat ulang.");
  }, [sinkronKeCloud]);

  const peranAktif = sesiPengguna?.peran ?? "admin";
  const adalahAdmin = peranAktif === "admin";
  const menuTampil: MenuSidebarId = MENU_IZIN_PERAN[peranAktif].includes(
    menuAktif
  )
    ? menuAktif
    : "dashboard";

  const namaDepanAdmin = ambilNamaSapaan(peranAktif, pengaturan.namaAdmin);
  const totalSkuPerhatian =
    ringkasanKpi.jumlahSkuHabis + ringkasanKpi.jumlahSkuMenipis;
  const labelPerhatianHero =
    totalSkuPerhatian > 0
      ? `${totalSkuPerhatian} SKU perlu perhatian`
      : "Semua stok aman";

  const petaHalaman: Record<MenuSidebarId, ReactNode> = {
    dashboard: (
      <>
        <div className="animate-hero-in flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1 text-[11px] font-semibold text-[#1B1416] shadow-2xs ring-1 ring-white/90 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6E1F2F]" />
              <span>{labelPerhatianHero}</span>
              <span className="text-slate-300">•</span>
              <span className="font-medium text-slate-500">
                Periode {formatTanggalSedang(filterTanggal.mulai)} –{" "}
                {formatTanggalSedang(filterTanggal.selesai)}
              </span>
            </div>

            <h1 className="text-3xl leading-[1.08] font-bold tracking-tight text-[#1B1416] sm:text-4xl">
              Selamat Datang,{" "}
              <span className="font-editorial-accent text-[38px] sm:text-[46px]">
                {namaDepanAdmin}
              </span>
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Ringkasan Persediaan {pengaturan.namaGudang}
              {kataKunci.trim().length > 0 ? (
                <span>
                  {" "}
                  • Filter pencarian: <strong>“{kataKunci}”</strong>
                </span>
              ) : null}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {adalahAdmin ? (
              <>
                <button
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-[#1B1416] transition-colors hover:bg-white disabled:opacity-60"
                  data-testid="btn-ekspor-excel-dashboard"
                  disabled={sedangEksporExcel}
                  onClick={handleEksporSemuaExcel}
                  type="button"
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                  <span>
                    {sedangEksporExcel ? "Mengekspor..." : "Ekspor Excel"}
                  </span>
                </button>

                <button
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-[#1B1416] transition-colors hover:bg-white"
                  onClick={handleBukaModalMutasiDefault}
                  type="button"
                >
                  <ArrowLeftRight className="h-4 w-4 text-[#6E1F2F]" />
                  <span>Catat Mutasi</span>
                </button>
              </>
            ) : null}

            <button
              className="btn-royal-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
              onClick={handleBukaModalPenjualan}
              type="button"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Catat Penjualan</span>
            </button>
          </div>
        </div>

        <KpiCards kpi={ringkasanKpi} tampilkanNilaiModal={adalahAdmin} />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <StockTrendChart data={trenHarian} />
          </div>
          <div className="xl:col-span-5">
            <LowStockAlerts
              onRestokCepat={handleRestokCepat}
              peringatan={peringatanTerfilter}
              sedangMencari={kataKunci.trim().length > 0}
            />
          </div>
        </div>

        <MutationLogTable
          filterTipe={filterTipeMutasi}
          mutasi={mutasiTerfilter}
          onUbahFilterTipe={setFilterTipeMutasi}
        />
      </>
    ),
    produk: (
      <StockListPage
        bisaEditStok={adalahAdmin}
        kataKunci={kataKunci}
        onBukaTambahProduk={handleBukaModalTambahProduk}
        onEksporExcel={handleEksporSemuaExcel}
        onKurangiStokProduk={handleKurangiStokProduk}
        onMintaEditProduk={setProdukAkanDiedit}
        onMintaHapusProduk={setProdukAkanDihapus}
        onTambahStokProduk={handleTambahStokProduk}
        onUbahKataKunci={setKataKunci}
        produkList={state.produk}
        sedangEksporExcel={sedangEksporExcel}
      />
    ),
    mutasi: (
      <TransactionRecordingPage
        kataKunci={kataKunci}
        mutasiList={state.mutasi}
        onCatatMasuk={handleSimpanMasuk}
        produkList={state.produk}
      />
    ),
    laporan: (
      <ReportsPage
        filterTanggal={filterTanggal}
        laporan={laporanPersediaan}
        mutasiPeriode={mutasiPeriodeLaporan}
        namaGudang={pengaturan.namaGudang}
        onNotifikasi={setNotifikasi}
        onPilihPresetTanggal={handlePilihPresetTanggal}
        onUbahRentangKustom={handleUbahRentangKustom}
        penjualanPeriode={penjualanPeriodeLaporan}
        produkList={state.produk}
        ringkasanPenjualan={ringkasanPenjualanLaporan}
      />
    ),
    penjualan: (
      <SalesPage
        bisaEksporExcel={adalahAdmin}
        filterTanggal={filterTanggal}
        kataKunci={kataKunci}
        namaGudang={pengaturan.namaGudang}
        onBukaCatatPenjualan={handleBukaModalPenjualan}
        onEksporExcel={handleEksporSemuaExcel}
        penjualanList={state.penjualan}
        sedangEksporExcel={sedangEksporExcel}
        tampilkanLabaModal={adalahAdmin}
      />
    ),
    peringatan: (
      <LowStockPage
        namaGudang={pengaturan.namaGudang}
        nomorWhatsApp={pengaturan.nomorWhatsApp}
        onRestokCepat={handleRestokCepat}
        onRestokMassal={handleRestokMassal}
        onUbahBatasMinimum={handleUbahBatasMinimum}
        peringatanList={peringatanTerfilter}
      />
    ),
    pengaturan: (
      <SettingsPage
        onEksporExcel={handleEksporSemuaExcel}
        onKosongkanSemuaData={handleKosongkanSemuaData}
        onNolkanSemuaStok={handleNolkanSemuaStok}
        onNotifikasi={setNotifikasi}
        onResetDataDemo={handleResetDataDemo}
        onRestoreBackup={handleRestoreBackup}
        onSimpanPengaturan={handleSimpanPengaturan}
        pengaturan={pengaturan}
        sedangEksporExcel={sedangEksporExcel}
        stateInventori={state}
      />
    ),
  };

  const kontenUtama = petaHalaman[menuTampil];

  if (sedangMemuatAwal) {
    return (
      <LoadingScreen
        namaGudang={pengaturan.namaGudang}
        onSelesai={handleSelesaiMemuatAwal}
        totalSku={state.produk.length}
      />
    );
  }

  if (!sesiPengguna) {
    return (
      <LoginScreen
        namaGudang={pengaturan.namaGudang}
        onLoginBerhasil={handleLoginBerhasil}
      />
    );
  }

  return (
    <div className="ambient-canvas flex min-h-screen text-[#1B1416]">
      <Sidebar
        jumlahPeringatan={semuaPeringatan.length}
        menuAktif={menuTampil}
        namaGudang={pengaturan.namaGudang}
        onPilihMenu={handlePilihMenu}
        onTutupMobile={handleTutupSidebarMobile}
        peran={peranAktif}
        terbukaMobile={sidebarMobileBuka}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          filterTanggal={filterTanggal}
          jumlahPeringatan={semuaPeringatan.length}
          kataKunci={kataKunci}
          menuAktif={menuTampil}
          onBukaPeringatan={handleBukaPeringatan}
          onBukaScanner={handleBukaScanner}
          onBukaSidebarMobile={handleBukaSidebarMobile}
          onKosongkanSemuaData={handleKosongkanSemuaData}
          onLogout={handleLogout}
          onPilihPresetTanggal={handlePilihPresetTanggal}
          onResetDataDemo={handleResetDataDemo}
          onUbahKataKunci={setKataKunci}
          onUbahRentangKustom={handleUbahRentangKustom}
          pengaturan={pengaturan}
          peran={peranAktif}
        />

        <main
          className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 pt-3 pb-10 lg:px-8"
          key={menuTampil}
        >
          {notifikasi ? (
            <div
              className="glass-pill flex items-center justify-between gap-3 rounded-2xl border-emerald-200/90 bg-emerald-50/90 px-4 py-3 text-xs text-emerald-800"
              role="status"
            >
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{notifikasi}</span>
              </span>
              <button
                aria-label="Tutup notifikasi"
                className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
                onClick={handleTutupNotifikasi}
                type="button"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}

          {kontenUtama}
        </main>
      </div>

      <MutationModal
        onSimpanKeluar={handleSimpanKeluar}
        onSimpanMasuk={handleSimpanMasuk}
        onTutup={handleTutupModalMutasi}
        preset={presetMutasi}
        produkList={state.produk}
        terbuka={modalMutasiBuka}
      />

      <SaleModal
        onSimpanPenjualan={handleSimpanPenjualan}
        onTutup={handleTutupModalPenjualan}
        produkList={state.produk}
        terbuka={modalPenjualanBuka}
      />

      <AddProductModal
        batasMinimumDefault={pengaturan.batasStokMinimumDefault}
        daftarKategori={daftarKategori}
        onSimpanProduk={handleSimpanProdukBaru}
        onTutup={handleTutupModalTambahProduk}
        terbuka={modalTambahProdukBuka}
      />

      <EditProductModal
        daftarKategori={daftarKategori}
        onSimpanPerubahan={handleSimpanEditProduk}
        onTutup={handleTutupEditProduk}
        produk={produkAkanDiedit}
      />

      <DeleteProductModal
        onBatal={handleBatalHapusProduk}
        onKonfirmasiHapus={handleKonfirmasiHapusProduk}
        produk={produkAkanDihapus}
      />

      <BarcodeScannerModal
        onHasilScan={handleHasilScanBarcode}
        onTutup={handleTutupScanner}
        terbuka={modalScannerBuka}
      />
    </div>
  );
};
