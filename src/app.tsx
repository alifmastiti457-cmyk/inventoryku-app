import {
  ArrowLeftRight,
  CheckCircle2,
  FileSpreadsheet,
  ShoppingBag,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useMemo, useState } from "react";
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
import { AddProductModal } from "./components/stock/add-product-modal";
import { DeleteProductModal } from "./components/stock/delete-product-modal";
import { StockListPage } from "./components/stock/stock-list-page";
import { TransactionRecordingPage } from "./components/transactions/transaction-recording-page";
import { formatTanggalSedang } from "./domain/formatters";
import type { InputProdukBaru } from "./domain/inventory-engine";
import {
  ambilDaftarKategori,
  ambilPeringatanStok,
  buatRentangTanggalDariPreset,
  catatBarangKeluar,
  catatBarangMasuk,
  catatPenjualan,
  filterMutasiStok,
  hapusProduk,
  hitungLaporanPersediaan,
  hitungRingkasanKpi,
  hitungTrenStokHarian,
  nolkanSemuaStok,
  restokMassalPeringatan,
  tambahProdukBaru,
  ubahBatasStokMinimum,
} from "./domain/inventory-engine";
import type {
  AlasanBarangKeluar,
  AlasanBarangMasuk,
  FilterTanggal,
  MenuSidebarId,
  PengaturanAplikasi,
  PeringatanStok,
  PresetRentangTanggal,
  Produk,
  StateInventori,
  TipeMutasi,
} from "./domain/types";
import { createLocalStorageInventoryRepository } from "./repository/inventory-repository";
import { eksporSemuaDataExcel } from "./utils/export-report";

const repository = createLocalStorageInventoryRepository();
const AUTH_SESSION_KEY = "inventoriku:auth:v1";

const bacaStatusLogin = (): boolean => {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    return window.sessionStorage.getItem(AUTH_SESSION_KEY) === "1";
  } catch {
    return false;
  }
};

export const App = () => {
  const [state, setState] = useState<StateInventori>(() => repository.load());
  const [pengaturan, setPengaturan] = useState<PengaturanAplikasi>(() =>
    repository.loadSettings()
  );
  const [menuAktif, setMenuAktif] = useState<MenuSidebarId>("dashboard");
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
  const [produkAkanDihapus, setProdukAkanDihapus] = useState<Produk | null>(
    null
  );
  const [notifikasi, setNotifikasi] = useState<string | null>(null);
  const [sedangEksporExcel, setSedangEksporExcel] = useState(false);
  const [sedangMemuatAwal, setSedangMemuatAwal] = useState(true);
  const [sudahLogin, setSudahLogin] = useState<boolean>(bacaStatusLogin);

  const simpanState = useCallback(
    (stateBaru: StateInventori, pesanSukses: string) => {
      setState(stateBaru);
      repository.save(stateBaru);
      setNotifikasi(pesanSukses);
    },
    []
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

  const handleLoginBerhasil = useCallback((username: string) => {
    try {
      window.sessionStorage.setItem(AUTH_SESSION_KEY, "1");
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
    setSudahLogin(true);
    setNotifikasi(`Selamat datang kembali, ${username}.`);
  }, []);

  const handleLogout = useCallback(() => {
    try {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
    setSudahLogin(false);
    setNotifikasi(null);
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
      produkId: string;
      jumlah: number;
      hargaJualSatuan?: number;
      catatan: string;
      dibuatPada?: string;
    }) => {
      const hasil = catatPenjualan(state, {
        pelanggan: payload.pelanggan,
        items: [
          {
            produkId: payload.produkId,
            jumlah: payload.jumlah,
            hargaJualSatuan: payload.hargaJualSatuan,
          },
        ],
        catatan: payload.catatan,
        dibuatPada: payload.dibuatPada,
      });
      simpanState(
        hasil.state,
        `Penjualan ${hasil.penjualan.kodeReferensi} berhasil dicatat dan stok otomatis terpotong.`
      );
    },
    [state, simpanState]
  );

  const handleSimpanPengaturan = useCallback(
    (pengaturanBaru: PengaturanAplikasi) => {
      setPengaturan(pengaturanBaru);
      repository.saveSettings(pengaturanBaru);
      setFilterTanggal(
        buatRentangTanggalDariPreset(pengaturanBaru.periodeDefault)
      );
      setNotifikasi("Pengaturan InventoriKu berhasil disimpan.");
    },
    []
  );

  const handleRestoreBackup = useCallback(
    (stateBaru: StateInventori, pengaturanBaru: PengaturanAplikasi) => {
      setState(stateBaru);
      repository.save(stateBaru);
      setPengaturan(pengaturanBaru);
      repository.saveSettings(pengaturanBaru);
      setFilterTanggal(
        buatRentangTanggalDariPreset(pengaturanBaru.periodeDefault)
      );
      setNotifikasi(
        `Data berhasil dipulihkan (${stateBaru.produk.length} SKU dan ${stateBaru.mutasi.length} mutasi).`
      );
    },
    []
  );

  const handleKosongkanSemuaData = useCallback(() => {
    const kosong = repository.clearAll();
    setState(kosong);
    setKataKunci("");
    setFilterTipeMutasi("semua");
    setNotifikasi(
      "Semua stok, produk, mutasi, dan penjualan telah direset ke 0. Siap diisi data barang baru."
    );
  }, []);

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
    setKataKunci("");
    setFilterTipeMutasi("semua");
    setFilterTanggal(
      buatRentangTanggalDariPreset(pengaturanAwal.periodeDefault)
    );
    setNotifikasi("Katalog 30 SKU awal InventoriKu telah dimuat ulang.");
  }, []);

  const namaDepanAdmin =
    pengaturan.namaAdmin.trim().split(" ")[0] ?? pengaturan.namaAdmin;
  const totalSkuPerhatian =
    ringkasanKpi.jumlahSkuHabis + ringkasanKpi.jumlahSkuMenipis;

  let kontenUtama: ReactNode = null;
  if (menuAktif === "dashboard") {
    kontenUtama = (
      <>
        <div className="animate-hero-in flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1 text-[11px] font-semibold text-[#1B1416] shadow-2xs ring-1 ring-white/90 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6E1F2F]" />
              <span>
                {totalSkuPerhatian > 0
                  ? `${totalSkuPerhatian} SKU perlu perhatian`
                  : "Semua stok aman"}
              </span>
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

        <KpiCards kpi={ringkasanKpi} />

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
    );
  } else if (menuAktif === "produk") {
    kontenUtama = (
      <StockListPage
        kataKunci={kataKunci}
        onBukaTambahProduk={handleBukaModalTambahProduk}
        onEksporExcel={handleEksporSemuaExcel}
        onKurangiStokProduk={handleKurangiStokProduk}
        onMintaHapusProduk={setProdukAkanDihapus}
        onTambahStokProduk={handleTambahStokProduk}
        onUbahKataKunci={setKataKunci}
        produkList={state.produk}
        sedangEksporExcel={sedangEksporExcel}
      />
    );
  } else if (menuAktif === "mutasi") {
    kontenUtama = (
      <TransactionRecordingPage
        kataKunci={kataKunci}
        mutasiList={state.mutasi}
        onCatatKeluar={handleSimpanKeluar}
        onCatatMasuk={handleSimpanMasuk}
        onCatatPenjualan={handleSimpanPenjualan}
        produkList={state.produk}
      />
    );
  } else if (menuAktif === "laporan") {
    kontenUtama = (
      <ReportsPage
        filterTanggal={filterTanggal}
        laporan={laporanPersediaan}
        mutasiPeriode={mutasiPeriodeLaporan}
        namaGudang={pengaturan.namaGudang}
        onNotifikasi={setNotifikasi}
        onPilihPresetTanggal={handlePilihPresetTanggal}
        onUbahRentangKustom={handleUbahRentangKustom}
        produkList={state.produk}
      />
    );
  } else if (menuAktif === "penjualan") {
    kontenUtama = (
      <SalesPage
        filterTanggal={filterTanggal}
        kataKunci={kataKunci}
        onBukaCatatPenjualan={handleBukaModalPenjualan}
        onEksporExcel={handleEksporSemuaExcel}
        penjualanList={state.penjualan}
        sedangEksporExcel={sedangEksporExcel}
      />
    );
  } else if (menuAktif === "peringatan") {
    kontenUtama = (
      <LowStockPage
        onRestokCepat={handleRestokCepat}
        onRestokMassal={handleRestokMassal}
        onUbahBatasMinimum={handleUbahBatasMinimum}
        peringatanList={peringatanTerfilter}
      />
    );
  } else if (menuAktif === "pengaturan") {
    kontenUtama = (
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
    );
  }

  if (sedangMemuatAwal) {
    return (
      <LoadingScreen
        namaGudang={pengaturan.namaGudang}
        onSelesai={handleSelesaiMemuatAwal}
        totalSku={state.produk.length}
      />
    );
  }

  if (!sudahLogin) {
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
        menuAktif={menuAktif}
        namaGudang={pengaturan.namaGudang}
        onPilihMenu={setMenuAktif}
        onTutupMobile={handleTutupSidebarMobile}
        terbukaMobile={sidebarMobileBuka}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          filterTanggal={filterTanggal}
          jumlahPeringatan={semuaPeringatan.length}
          kataKunci={kataKunci}
          menuAktif={menuAktif}
          onBukaPeringatan={handleBukaPeringatan}
          onBukaSidebarMobile={handleBukaSidebarMobile}
          onKosongkanSemuaData={handleKosongkanSemuaData}
          onLogout={handleLogout}
          onPilihPresetTanggal={handlePilihPresetTanggal}
          onResetDataDemo={handleResetDataDemo}
          onUbahKataKunci={setKataKunci}
          onUbahRentangKustom={handleUbahRentangKustom}
          pengaturan={pengaturan}
        />

        <main
          className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 pt-3 pb-10 lg:px-8"
          key={menuAktif}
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

      <DeleteProductModal
        onBatal={handleBatalHapusProduk}
        onKonfirmasiHapus={handleKonfirmasiHapusProduk}
        produk={produkAkanDihapus}
      />
    </div>
  );
};
