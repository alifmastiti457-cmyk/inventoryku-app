import { describe, expect, test } from "bun:test";
import { buatDataSeedInventori } from "../src/domain/seed-data";
import { PENGATURAN_DEFAULT } from "../src/domain/types";
import {
  buatPayloadBackup,
  validasiDanParseBackup,
} from "../src/repository/inventory-repository";

describe("inventory-repository backup validation", () => {
  test("menerima payload backup JSON yang valid", () => {
    const seed = buatDataSeedInventori();
    const payload = buatPayloadBackup(seed, PENGATURAN_DEFAULT);
    const parsed = validasiDanParseBackup(JSON.stringify(payload));
    expect(parsed.state.produk.length).toBe(seed.produk.length);
    expect(parsed.pengaturan.namaGudang).toBe(PENGATURAN_DEFAULT.namaGudang);
  });

  test("menolak backup JSON dengan stok negatif", () => {
    const seed = buatDataSeedInventori();
    seed.produk[0].stok = -5;
    const payload = buatPayloadBackup(seed, PENGATURAN_DEFAULT);
    expect(() => validasiDanParseBackup(JSON.stringify(payload))).toThrow();
  });

  test("menolak backup JSON dengan gambarUrl berbahaya (javascript:)", () => {
    const seed = buatDataSeedInventori();
    seed.produk[0].gambarUrl = "javascript:alert(1)";
    const payload = buatPayloadBackup(seed, PENGATURAN_DEFAULT);
    expect(() => validasiDanParseBackup(JSON.stringify(payload))).toThrow();
  });

  test("menolak backup JSON dengan harga modal negatif", () => {
    const seed = buatDataSeedInventori();
    seed.produk[0].hargaModalRataRata = -1000;
    const payload = buatPayloadBackup(seed, PENGATURAN_DEFAULT);
    expect(() => validasiDanParseBackup(JSON.stringify(payload))).toThrow();
  });
});
