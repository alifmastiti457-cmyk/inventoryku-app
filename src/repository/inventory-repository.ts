import { buatStateKosong } from "../domain/inventory-engine";
import { buatDataSeedInventori } from "../domain/seed-data";
import type { PengaturanAplikasi, StateInventori } from "../domain/types";
import { PENGATURAN_DEFAULT } from "../domain/types";

export interface BackupInventori {
  dieksporPada: string;
  pengaturan: PengaturanAplikasi;
  state: StateInventori;
  versi: 1;
}

export interface InventoryRepository {
  clearAll: () => StateInventori;
  load: () => StateInventori;
  loadSettings: () => PengaturanAplikasi;
  reset: () => StateInventori;
  resetSettings: () => PengaturanAplikasi;
  save: (state: StateInventori) => void;
  saveSettings: (settings: PengaturanAplikasi) => void;
}

const STORAGE_KEY = "inventoriku:state:v2";
const LEGACY_STORAGE_KEYS = ["inventoriku:state:v1", "inventoriku:state:v3"];
const SETTINGS_KEY = "inventoriku:settings:v1";
const REGEX_PRODUK_SEED = /^prd-(?:0[1-9]|[12]\d|30)$/u;

const lengkapiGambarProdukSeed = (state: StateInventori): StateInventori => {
  let adaPerubahan = false;
  const produkDiperbarui = state.produk.map((item) => {
    if (!item.gambarUrl && REGEX_PRODUK_SEED.test(item.id)) {
      adaPerubahan = true;
      return {
        ...item,
        gambarUrl: `/products/${item.id}.jpg`,
      };
    }
    return item;
  });
  return adaPerubahan ? { ...state, produk: produkDiperbarui } : state;
};

const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isNonNegativeInt = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

const isNonNegativeFinite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

const isSafeImageUrl = (value: unknown): boolean => {
  if (value === undefined || value === "") {
    return true;
  }
  if (typeof value !== "string") {
    return false;
  }
  const trimmed = value.trim();
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const isValidProduk = (value: unknown): boolean => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const p = value as Record<string, unknown>;
  return (
    isNonEmptyString(p.id) &&
    isNonEmptyString(p.sku) &&
    isNonEmptyString(p.nama) &&
    isNonEmptyString(p.kategori) &&
    isNonEmptyString(p.satuan) &&
    isNonEmptyString(p.diperbaruiPada) &&
    isNonNegativeInt(p.stok) &&
    isNonNegativeInt(p.batasStokMinimum) &&
    isNonNegativeFinite(p.hargaModalRataRata) &&
    isNonNegativeFinite(p.hargaJual) &&
    isSafeImageUrl(p.gambarUrl)
  );
};

const isValidMutasi = (value: unknown): boolean => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const m = value as Record<string, unknown>;
  return (
    isNonEmptyString(m.id) &&
    isNonEmptyString(m.kodeReferensi) &&
    isNonEmptyString(m.produkId) &&
    isNonEmptyString(m.sku) &&
    isNonEmptyString(m.namaProduk) &&
    isNonEmptyString(m.dibuatPada) &&
    (m.tipe === "masuk" || m.tipe === "keluar") &&
    typeof m.alasan === "string" &&
    typeof m.catatan === "string" &&
    isNonNegativeInt(m.jumlah) &&
    (m.jumlah as number) > 0 &&
    isNonNegativeInt(m.stokSebelum) &&
    isNonNegativeInt(m.stokSesudah) &&
    isNonNegativeFinite(m.hargaModalSatuan) &&
    isNonNegativeFinite(m.totalNilaiModal)
  );
};

const isValidItemPenjualan = (value: unknown): boolean => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    isNonEmptyString(item.produkId) &&
    isNonEmptyString(item.sku) &&
    isNonEmptyString(item.namaProduk) &&
    isNonNegativeInt(item.jumlah) &&
    (item.jumlah as number) > 0 &&
    isNonNegativeFinite(item.hargaJualSatuan) &&
    isNonNegativeFinite(item.hargaModalSatuan)
  );
};

const isValidMetodePembayaran = (value: unknown): boolean =>
  value === undefined || value === "tunai" || value === "non_tunai";

const isValidKanalNonTunai = (value: unknown): boolean =>
  value === undefined ||
  value === "qris" ||
  value === "transfer" ||
  value === "ewallet" ||
  value === "debit";

const isValidPenjualan = (value: unknown): boolean => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const p = value as Record<string, unknown>;
  return (
    isNonEmptyString(p.id) &&
    isNonEmptyString(p.kodeReferensi) &&
    isNonEmptyString(p.pelanggan) &&
    isNonEmptyString(p.dibuatPada) &&
    typeof p.catatan === "string" &&
    isValidMetodePembayaran(p.metodePembayaran) &&
    isValidKanalNonTunai(p.kanalPembayaran) &&
    (p.referensiPembayaran === undefined ||
      typeof p.referensiPembayaran === "string") &&
    (p.uangDiterima === undefined || isNonNegativeFinite(p.uangDiterima)) &&
    isNonNegativeFinite(p.totalPenjualan) &&
    isNonNegativeInt(p.totalUnit) &&
    Array.isArray(p.items) &&
    p.items.every(isValidItemPenjualan)
  );
};

export const isValidState = (value: unknown): value is StateInventori => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Partial<StateInventori>;
  return (
    Array.isArray(candidate.produk) &&
    Array.isArray(candidate.mutasi) &&
    Array.isArray(candidate.penjualan) &&
    isNonNegativeInt(candidate.nomorUrutMasuk) &&
    isNonNegativeInt(candidate.nomorUrutKeluar) &&
    isNonNegativeInt(candidate.nomorUrutPenjualan) &&
    candidate.produk.every(isValidProduk) &&
    candidate.mutasi.every(isValidMutasi) &&
    candidate.penjualan.every(isValidPenjualan)
  );
};

export const isValidSettings = (
  value: unknown
): value is PengaturanAplikasi => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Partial<PengaturanAplikasi>;
  return (
    typeof candidate.namaGudang === "string" &&
    typeof candidate.namaAdmin === "string" &&
    typeof candidate.jabatanAdmin === "string" &&
    typeof candidate.emailAdmin === "string" &&
    isNonNegativeInt(candidate.batasStokMinimumDefault) &&
    (candidate.periodeDefault === "7d" ||
      candidate.periodeDefault === "30d" ||
      candidate.periodeDefault === "90d")
  );
};

export const buatPayloadBackup = (
  state: StateInventori,
  pengaturan: PengaturanAplikasi
): BackupInventori => ({
  versi: 1,
  dieksporPada: new Date().toISOString(),
  state,
  pengaturan,
});

export const validasiDanParseBackup = (jsonText: string): BackupInventori => {
  if (jsonText.length > MAX_BACKUP_BYTES) {
    throw new Error("Ukuran berkas cadangan melebihi batas maksimum 5 MB.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (error) {
    throw new Error("Format berkas bukan JSON yang valid.", { cause: error });
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Struktur berkas cadangan tidak dikenali.");
  }

  const candidate = parsed as Partial<BackupInventori>;
  if (!isValidState(candidate.state)) {
    throw new Error(
      "Data inventaris di dalam berkas cadangan tidak valid (cek stok negatif, angka tidak valid, atau URL gambar tidak aman)."
    );
  }

  const pengaturanValid = isValidSettings(candidate.pengaturan)
    ? candidate.pengaturan
    : PENGATURAN_DEFAULT;

  return {
    versi: 1,
    dieksporPada:
      typeof candidate.dieksporPada === "string"
        ? candidate.dieksporPada
        : new Date().toISOString(),
    state: candidate.state,
    pengaturan: pengaturanValid,
  };
};

export const createLocalStorageInventoryRepository =
  (): InventoryRepository => ({
    load: () => {
      if (typeof window === "undefined") {
        return buatDataSeedInventori();
      }
      try {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          window.localStorage.removeItem(legacyKey);
        }
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          const seed = buatDataSeedInventori();
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
          return seed;
        }
        const parsed: unknown = JSON.parse(raw);
        if (isValidState(parsed)) {
          const tersinkron = lengkapiGambarProdukSeed(parsed);
          if (tersinkron !== parsed) {
            window.localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(tersinkron)
            );
          }
          return tersinkron;
        }
      } catch {
        // Fallback ke seed data jika storage korup atau tidak tersedia
      }
      const freshSeed = buatDataSeedInventori();
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(freshSeed));
      } catch {
        // Abaikan kegagalan quota storage
      }
      return freshSeed;
    },

    save: (state: StateInventori) => {
      if (typeof window === "undefined") {
        return;
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Abaikan kegagalan quota storage
      }
    },

    reset: () => {
      const freshSeed = buatDataSeedInventori();
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(freshSeed));
        } catch {
          // Abaikan kegagalan quota storage
        }
      }
      return freshSeed;
    },

    clearAll: () => {
      const stateKosong = buatStateKosong();
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateKosong));
        } catch {
          // Abaikan kegagalan quota storage
        }
      }
      return stateKosong;
    },

    loadSettings: () => {
      if (typeof window === "undefined") {
        return PENGATURAN_DEFAULT;
      }
      try {
        const raw = window.localStorage.getItem(SETTINGS_KEY);
        if (!raw) {
          return PENGATURAN_DEFAULT;
        }
        const parsed: unknown = JSON.parse(raw);
        if (isValidSettings(parsed)) {
          if (
            parsed.namaAdmin === "Raka Pratama" ||
            parsed.emailAdmin === "raka@inventoriku.id"
          ) {
            const diperbarui: PengaturanAplikasi = {
              ...parsed,
              namaAdmin:
                parsed.namaAdmin === "Raka Pratama"
                  ? "Admin"
                  : parsed.namaAdmin,
              emailAdmin:
                parsed.emailAdmin === "raka@inventoriku.id"
                  ? "admin@inventoriku.id"
                  : parsed.emailAdmin,
            };
            window.localStorage.setItem(
              SETTINGS_KEY,
              JSON.stringify(diperbarui)
            );
            return diperbarui;
          }
          return parsed;
        }
      } catch {
        // Fallback ke default
      }
      return PENGATURAN_DEFAULT;
    },

    saveSettings: (settings: PengaturanAplikasi) => {
      if (typeof window === "undefined") {
        return;
      }
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      } catch {
        // Abaikan kegagalan quota storage
      }
    },

    resetSettings: () => {
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(PENGATURAN_DEFAULT)
          );
        } catch {
          // Abaikan kegagalan quota storage
        }
      }
      return PENGATURAN_DEFAULT;
    },
  });
