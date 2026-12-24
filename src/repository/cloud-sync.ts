import type { PengaturanAplikasi, StateInventori } from "../domain/types";
import { isValidSettings, isValidState } from "./inventory-repository";

export interface CloudSyncSnapshot {
  settings: PengaturanAplikasi | null;
  state: StateInventori | null;
  updatedAt: string | null;
}

const isCloudSyncSupported = (): boolean =>
  typeof window !== "undefined" &&
  (window.location.protocol === "https:" ||
    window.location.protocol === "http:");

export const fetchCloudSnapshot =
  async (): Promise<CloudSyncSnapshot | null> => {
    if (!isCloudSyncSupported()) {
      return null;
    }
    try {
      const response = await fetch("/api/sync", {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!response.ok) {
        return null;
      }
      const data = (await response.json()) as {
        settings?: unknown;
        state?: unknown;
        updatedAt?: unknown;
      };
      return {
        state: isValidState(data.state) ? data.state : null,
        settings: isValidSettings(data.settings) ? data.settings : null,
        updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : null,
      };
    } catch {
      return null;
    }
  };

export const pushCloudSnapshot = async (payload: {
  settings?: PengaturanAplikasi;
  state?: StateInventori;
}): Promise<string | null> => {
  if (!isCloudSyncSupported()) {
    return null;
  }
  try {
    const response = await fetch("/api/sync", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      return null;
    }
    const data = (await response.json()) as { updatedAt?: unknown };
    return typeof data.updatedAt === "string" ? data.updatedAt : null;
  } catch {
    return null;
  }
};
