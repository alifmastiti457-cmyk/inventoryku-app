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
const LEGACY_STORAGE_KEY = "inventoriku:state:v1";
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

const isValidState = (value: unknown): value is StateInventori => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Partial<StateInventori>;
  return (
    Array.isArray(candidate.produk) &&
    Array.isArray(candidate.mutasi) &&
    Array.isArray(candidate.penjualan) &&
    typeof candidate.nomorUrutMasuk === "number" &&
    typeof candidate.nomorUrutKeluar === "number" &&
    typeof candidate.nomorUrutPenjualan === "number"
  );
};

const isValidSettings = (value: unknown): value is PengaturanAplikasi => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Partial<PengaturanAplikasi>;
  return (
    typeof candidate.namaGudang === "string" &&
    typeof candidate.namaAdmin === "string" &&
    typeof candidate.jabatanAdmin === "string" &&
    typeof candidate.emailAdmin === "string" &&
    typeof candidate.batasStokMinimumDefault === "number" &&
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
      "Data inventaris di dalam berkas cadangan tidak valid atau korup."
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
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          window.localStorage.removeItem(LEGACY_STORAGE_KEY);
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
