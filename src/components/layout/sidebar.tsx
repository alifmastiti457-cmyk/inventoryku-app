import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Boxes,
  ChevronsLeft,
  ChevronsRight,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  X,
} from "lucide-react";
import type { ComponentType } from "react";
import { useCallback, useState } from "react";
import type { MenuSidebarId, PeranPengguna } from "../../domain/types";
import { MENU_IZIN_PERAN } from "../../domain/types";
import { cn } from "../../utils/cn";

export interface ItemMenuSidebar {
  deskripsiSingkat: string;
  icon: ComponentType<{ className?: string }>;
  id: MenuSidebarId;
  label: string;
  tersedia: boolean;
}

export const DAFTAR_MENU_SIDEBAR: ItemMenuSidebar[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    tersedia: true,
    deskripsiSingkat:
      "Ringkasan persediaan, tren stok, peringatan, dan log mutasi.",
    icon: LayoutDashboard,
  },
  {
    id: "produk",
    label: "Daftar Stok",
    tersedia: true,
    deskripsiSingkat:
      "Kelola katalog SKU, kategori, harga satuan, jumlah stok, dan status persediaan.",
    icon: Package,
  },
  {
    id: "mutasi",
    label: "Pencatatan Transaksi",
    tersedia: true,
    deskripsiSingkat:
      "Catat barang masuk dan barang keluar secara real-time beserta riwayat transaksi terbaru.",
    icon: ArrowLeftRight,
  },
  {
    id: "laporan",
    label: "Laporan",
    tersedia: true,
    deskripsiSingkat:
      "Analisis nilai aset persediaan, rasio stok aman vs kritis, komposisi kategori, dan ekspor PDF/Excel.",
    icon: BarChart3,
  },
  {
    id: "penjualan",
    label: "Penjualan",
    tersedia: true,
    deskripsiSingkat:
      "Pencatatan transaksi penjualan ringkas yang otomatis memotong stok.",
    icon: ShoppingBag,
  },
  {
    id: "peringatan",
    label: "Peringatan Stok",
    tersedia: true,
    deskripsiSingkat:
      "Pantau produk habis & menipis, ubah batas minimum, dan restok massal.",
    icon: AlertTriangle,
  },
  {
    id: "pengaturan",
    label: "Pengaturan",
    tersedia: true,
    deskripsiSingkat:
      "Kelola identitas gudang, profil admin, preferensi, dan backup data lokal.",
    icon: Settings,
  },
];

interface SidebarNavItemProps {
  aktif: boolean;
  diperluas: boolean;
  item: ItemMenuSidebar;
  jumlahPeringatan: number;
  onSelect: (id: MenuSidebarId) => void;
}

const SidebarNavItem = ({
  item,
  aktif,
  diperluas,
  jumlahPeringatan,
  onSelect,
}: SidebarNavItemProps) => {
  const Icon = item.icon;
  const tampilkanBadgePeringatan =
    item.id === "peringatan" && jumlahPeringatan > 0;

  const handleClick = useCallback(() => {
    onSelect(item.id);
  }, [item.id, onSelect]);

  return (
    <div className="group relative flex items-center justify-center">
      <button
        aria-current={aktif ? "page" : undefined}
        className={cn(
          "relative flex items-center transition-all duration-200",
          diperluas
            ? "w-full justify-between rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium"
            : "h-11 w-11 justify-center rounded-full",
          aktif
            ? "rail-orb-active font-semibold"
            : "text-slate-300/80 hover:bg-white/10 hover:text-white"
        )}
        onClick={handleClick}
        type="button"
      >
        <span className="flex items-center gap-3">
          <Icon
            className={cn(
              "h-[18px] w-[18px] shrink-0 transition-transform duration-200",
              aktif ? "text-[#1B1416]" : "group-hover:scale-105"
            )}
          />
          <span className={diperluas ? "truncate" : "sr-only"}>
            {item.label}
          </span>
        </span>

        {tampilkanBadgePeringatan && diperluas ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
              aktif
                ? "bg-[#1B1416]/15 text-[#1B1416]"
                : "bg-rose-500 text-white shadow-sm shadow-rose-500/40"
            )}
          >
            {jumlahPeringatan}
          </span>
        ) : null}

        {tampilkanBadgePeringatan && !diperluas ? (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums ring-2 ring-[#1B1416]">
            {jumlahPeringatan}
          </span>
        ) : null}
      </button>

      {aktif && !diperluas ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 h-2 w-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.95)]"
        />
      ) : null}

      {diperluas ? null : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-full z-50 ml-3.5 translate-x-1 rounded-xl bg-[#1B1416] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white opacity-0 shadow-lg ring-1 shadow-slate-950/30 ring-white/15 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-hover:delay-100"
        >
          {item.label}
        </span>
      )}
    </div>
  );
};

interface SidebarProps {
  jumlahPeringatan: number;
  menuAktif: MenuSidebarId;
  namaGudang: string;
  onPilihMenu: (menu: MenuSidebarId) => void;
  onTutupMobile: () => void;
  peran: PeranPengguna;
  terbukaMobile: boolean;
}

export const Sidebar = ({
  menuAktif,
  namaGudang,
  peran,
  onPilihMenu,
  jumlahPeringatan,
  terbukaMobile,
  onTutupMobile,
}: SidebarProps) => {
  const [diperluasDesktop, setDiperluasDesktop] = useState(false);
  const izinMenu = MENU_IZIN_PERAN[peran];
  const daftarMenuTampil = DAFTAR_MENU_SIDEBAR.filter((item) =>
    izinMenu.includes(item.id)
  );

  const handlePilih = useCallback(
    (id: MenuSidebarId) => {
      onPilihMenu(id);
      onTutupMobile();
    },
    [onPilihMenu, onTutupMobile]
  );

  const handleTogglePerluas = useCallback(() => {
    setDiperluasDesktop((prev) => !prev);
  }, []);

  const tampilkanLabel = terbukaMobile || diperluasDesktop;

  return (
    <>
      {terbukaMobile ? (
        <button
          aria-label="Tutup navigasi"
          className="fixed inset-0 z-30 bg-[#1B1416]/40 backdrop-blur-xs lg:hidden"
          onClick={onTutupMobile}
          type="button"
        />
      ) : null}

      <div className="lg:sticky lg:top-0 lg:z-40 lg:flex lg:h-screen lg:shrink-0 lg:p-4 lg:pr-1">
        <aside
          aria-label="Navigasi utama InventoriKu"
          className={cn(
            "midnight-rail fixed inset-y-3 left-3 z-40 flex flex-col overflow-hidden text-slate-200 transition-[width,transform,border-radius] duration-300 ease-out lg:static lg:h-full lg:translate-x-0",
            tampilkanLabel ? "w-64 rounded-[28px]" : "w-[74px] rounded-[38px]",
            terbukaMobile ? "translate-x-0" : "-translate-x-[120%]"
          )}
        >
          <div
            className={cn(
              "flex items-center border-b border-white/10 bg-[#1B1416]/28 pt-5 pb-4",
              tampilkanLabel
                ? "justify-between rounded-t-[28px] px-5"
                : "justify-center rounded-t-[38px] px-2"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4D121F] to-[#2D0B13] text-white shadow-lg ring-1 shadow-[#1B1416]/50 ring-white/20">
                <Boxes className="h-5 w-5" />
              </div>
              {tampilkanLabel ? (
                <div className="min-w-0">
                  <p className="truncate text-base leading-tight font-bold tracking-tight text-white">
                    InventoriKu
                  </p>
                  <p className="truncate text-[11px] text-[#EDE6DD]/75">
                    Manajemen Persediaan
                  </p>
                </div>
              ) : null}
            </div>

            {terbukaMobile ? (
              <button
                aria-label="Tutup menu sidebar"
                className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
                onClick={onTutupMobile}
                type="button"
              >
                <X className="h-5 w-5" />
              </button>
            ) : null}
          </div>

          <nav
            className={cn(
              "flex flex-1 flex-col gap-2 py-2",
              tampilkanLabel ? "px-3.5" : "items-center px-2"
            )}
          >
            {daftarMenuTampil.map((item) => (
              <SidebarNavItem
                aktif={menuAktif === item.id}
                diperluas={tampilkanLabel}
                item={item}
                jumlahPeringatan={jumlahPeringatan}
                key={item.id}
                onSelect={handlePilih}
              />
            ))}
          </nav>

          <div
            className={cn(
              "mt-auto flex flex-col gap-2.5 border-t border-white/10 py-4",
              tampilkanLabel ? "px-4" : "items-center px-2"
            )}
          >
            {tampilkanLabel ? (
              <div className="rounded-2xl border border-white/10 bg-white/6 p-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
                  <p className="truncate text-xs font-semibold text-white">
                    {namaGudang}
                  </p>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#EDE6DD]/65">
                  Moving Average • Ledger Permanen
                </p>
              </div>
            ) : null}

            <button
              aria-label={
                diperluasDesktop
                  ? "Perkecil sidebar ke mode ikon"
                  : "Perluas sidebar dengan label teks"
              }
              className={cn(
                "hidden items-center justify-center gap-2 rounded-full border border-white/10 bg-white/6 text-xs font-medium text-slate-300 transition-colors hover:bg-white/14 hover:text-white lg:flex",
                diperluasDesktop ? "w-full px-3 py-2" : "h-10 w-10"
              )}
              onClick={handleTogglePerluas}
              title={
                diperluasDesktop ? "Mode ikon ramping" : "Tampilkan label menu"
              }
              type="button"
            >
              {diperluasDesktop ? (
                <>
                  <ChevronsLeft className="h-4 w-4" />
                  <span>Mode Ramping</span>
                </>
              ) : (
                <ChevronsRight className="h-4 w-4" />
              )}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
};
