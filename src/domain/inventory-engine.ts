import { formatTanggalSingkat, parseDateKey, toDateKey } from "./formatters";
import type {
  AlasanBarangKeluar,
  AlasanBarangMasuk,
  FilterTanggal,
  KomposisiKategoriLaporan,
  MutasiStok,
  PeringatanStok,
  PresetRentangTanggal,
  Produk,
  RingkasanKpi,
  RingkasanLaporanPersediaan,
  StateInventori,
  StatusStokProduk,
  TipeMutasi,
  TitikTrenHarian,
} from "./types";

export interface InputBarangMasuk {
  alasan: AlasanBarangMasuk;
  catatan?: string;
  dibuatPada?: string;
  hargaBeliSatuan: number;
  jumlah: number;
  produkId: string;
}

export interface InputBarangKeluar {
  alasan: AlasanBarangKeluar;
  catatan?: string;
  dibuatPada?: string;
  jumlah: number;
  produkId: string;
}

export interface FilterMutasiOptions {
  filterTanggal: FilterTanggal;
  kataKunci?: string;
  tipe?: TipeMutasi | "semua";
}

const MS_PER_HARI = 86_400_000;

const buatKodeReferensi = (
  awalan: "MSK" | "KLR",
  tanggalIso: string,
  nomorUrut: number
): string => {
  const tahun = new Date(tanggalIso).getFullYear();
  return `${awalan}-${tahun}-${String(nomorUrut).padStart(4, "0")}`;
};

const buatIdUnik = (prefix: string, nomorUrut: number): string =>
  `${prefix}-${Date.now()}-${nomorUrut}-${Math.random().toString(36).slice(2, 6)}`;

const validasiJumlahBulatPositif = (jumlah: number): void => {
  if (!Number.isInteger(jumlah) || jumlah <= 0) {
    throw new Error("Jumlah unit harus berupa bilangan bulat lebih dari 0.");
  }
};

export const hitungHargaModalRataRataBaru = (
  stokLama: number,
  hargaModalLama: number,
  jumlahMasuk: number,
  hargaBeliSatuan: number
): number => {
  validasiJumlahBulatPositif(jumlahMasuk);
  if (!Number.isFinite(hargaBeliSatuan) || hargaBeliSatuan < 0) {
    throw new Error("Harga beli satuan tidak boleh bernilai negatif.");
  }
  if (stokLama <= 0) {
    return Math.round(hargaBeliSatuan);
  }
  const totalNilaiLama = stokLama * hargaModalLama;
  const totalNilaiBaru = jumlahMasuk * hargaBeliSatuan;
  return Math.round(
    (totalNilaiLama + totalNilaiBaru) / (stokLama + jumlahMasuk)
  );
};

export const catatBarangMasuk = (
  state: StateInventori,
  input: InputBarangMasuk
): { state: StateInventori; mutasi: MutasiStok } => {
  validasiJumlahBulatPositif(input.jumlah);
  if (!Number.isFinite(input.hargaBeliSatuan) || input.hargaBeliSatuan < 0) {
    throw new Error("Harga beli satuan tidak boleh negatif.");
  }

  const targetProduk = state.produk.find((item) => item.id === input.produkId);
  if (!targetProduk) {
    throw new Error("Produk tidak ditemukan di gudang.");
  }

  const waktu = input.dibuatPada ?? new Date().toISOString();
  const nomorBaru = state.nomorUrutMasuk + 1;
  const stokSebelum = targetProduk.stok;
  const stokSesudah = stokSebelum + input.jumlah;
  const hargaModalBaru = hitungHargaModalRataRataBaru(
    stokSebelum,
    targetProduk.hargaModalRataRata,
    input.jumlah,
    input.hargaBeliSatuan
  );

  const produkTerbaru: Produk = {
    ...targetProduk,
    stok: stokSesudah,
    hargaModalRataRata: hargaModalBaru,
    diperbaruiPada: waktu,
  };

  const mutasiBaru: MutasiStok = {
    id: buatIdUnik("mut-in", nomorBaru),
    kodeReferensi: buatKodeReferensi("MSK", waktu, nomorBaru),
    produkId: targetProduk.id,
    sku: targetProduk.sku,
    namaProduk: targetProduk.nama,
    tipe: "masuk",
    alasan: input.alasan,
    jumlah: input.jumlah,
    stokSebelum,
    stokSesudah,
    hargaModalSatuan: Math.round(input.hargaBeliSatuan),
    totalNilaiModal: Math.round(input.hargaBeliSatuan) * input.jumlah,
    catatan: input.catatan?.trim() ?? "",
    dibuatPada: waktu,
  };

  const produkListBaru = state.produk.map((item) =>
    item.id === targetProduk.id ? produkTerbaru : item
  );

  return {
    state: {
      ...state,
      produk: produkListBaru,
      mutasi: [mutasiBaru, ...state.mutasi],
      nomorUrutMasuk: nomorBaru,
    },
    mutasi: mutasiBaru,
  };
};

export const catatBarangKeluar = (
  state: StateInventori,
  input: InputBarangKeluar
): { state: StateInventori; mutasi: MutasiStok } => {
  validasiJumlahBulatPositif(input.jumlah);

  const targetProduk = state.produk.find((item) => item.id === input.produkId);
  if (!targetProduk) {
    throw new Error("Produk tidak ditemukan di gudang.");
  }

  if (targetProduk.stok < input.jumlah) {
    throw new Error(
      `Stok ${targetProduk.nama} tidak mencukupi. Tersisa ${targetProduk.stok} ${targetProduk.satuan}, diminta ${input.jumlah} ${targetProduk.satuan}.`
    );
  }

  const waktu = input.dibuatPada ?? new Date().toISOString();
  const nomorBaru = state.nomorUrutKeluar + 1;
  const stokSebelum = targetProduk.stok;
  const stokSesudah = stokSebelum - input.jumlah;
  const hargaModalSnapshot = targetProduk.hargaModalRataRata;

  const produkTerbaru: Produk = {
    ...targetProduk,
    stok: stokSesudah,
    diperbaruiPada: waktu,
  };

  const mutasiBaru: MutasiStok = {
    id: buatIdUnik("mut-out", nomorBaru),
    kodeReferensi: buatKodeReferensi("KLR", waktu, nomorBaru),
    produkId: targetProduk.id,
    sku: targetProduk.sku,
    namaProduk: targetProduk.nama,
    tipe: "keluar",
    alasan: input.alasan,
    jumlah: input.jumlah,
    stokSebelum,
    stokSesudah,
    hargaModalSatuan: hargaModalSnapshot,
    totalNilaiModal: hargaModalSnapshot * input.jumlah,
    catatan: input.catatan?.trim() ?? "",
    dibuatPada: waktu,
  };

  const produkListBaru = state.produk.map((item) =>
    item.id === targetProduk.id ? produkTerbaru : item
  );

  return {
    state: {
      ...state,
      produk: produkListBaru,
      mutasi: [mutasiBaru, ...state.mutasi],
      nomorUrutKeluar: nomorBaru,
    },
    mutasi: mutasiBaru,
  };
};

export const hitungNilaiPersediaan = (produkList: Produk[]): number => {
  let total = 0;
  for (const produk of produkList) {
    total += produk.stok * produk.hargaModalRataRata;
  }
  return total;
};

export const buatRentangTanggalDariPreset = (
  preset: Exclude<PresetRentangTanggal, "custom">,
  referensi: Date = new Date()
): FilterTanggal => {
  const selesaiDate = new Date(
    referensi.getFullYear(),
    referensi.getMonth(),
    referensi.getDate()
  );

  let jumlahHari = 30;
  if (preset === "7d") {
    jumlahHari = 7;
  } else if (preset === "90d") {
    jumlahHari = 90;
  }

  const mulaiDate = new Date(
    selesaiDate.getTime() - (jumlahHari - 1) * MS_PER_HARI
  );

  return {
    preset,
    mulai: toDateKey(mulaiDate),
    selesai: toDateKey(selesaiDate),
  };
};

const normalisasiRentang = (
  filterTanggal: FilterTanggal
): { mulaiKey: string; selesaiKey: string } => {
  if (filterTanggal.mulai <= filterTanggal.selesai) {
    return {
      mulaiKey: filterTanggal.mulai,
      selesaiKey: filterTanggal.selesai,
    };
  }
  return {
    mulaiKey: filterTanggal.selesai,
    selesaiKey: filterTanggal.mulai,
  };
};

const hitungPersentaseDelta = (
  nilaiSaatIni: number,
  nilaiSebelumnya: number
): number | null => {
  if (nilaiSebelumnya === 0) {
    if (nilaiSaatIni === 0) {
      return 0;
    }
    return null;
  }
  return Math.round(((nilaiSaatIni - nilaiSebelumnya) / nilaiSebelumnya) * 100);
};

const hitungVolumeMutasiRentang = (
  mutasiList: MutasiStok[],
  mulaiKey: string,
  selesaiKey: string
): { masuk: number; keluar: number; distribusiToko: number } => {
  let masuk = 0;
  let keluar = 0;
  let distribusiToko = 0;

  for (const mutasi of mutasiList) {
    const tanggalKey = toDateKey(new Date(mutasi.dibuatPada));
    if (tanggalKey < mulaiKey || tanggalKey > selesaiKey) {
      continue;
    }
    if (mutasi.tipe === "masuk") {
      masuk += mutasi.jumlah;
    } else {
      keluar += mutasi.jumlah;
      if (mutasi.alasan === "distribusi_toko") {
        distribusiToko += mutasi.jumlah;
      }
    }
  }

  return { masuk, keluar, distribusiToko };
};

export const hitungRingkasanKpi = (
  state: StateInventori,
  filterTanggal: FilterTanggal
): RingkasanKpi => {
  let totalStokUnit = 0;
  let jumlahSkuMenipis = 0;
  let jumlahSkuHabis = 0;

  for (const produk of state.produk) {
    totalStokUnit += produk.stok;
    if (produk.stok === 0) {
      jumlahSkuHabis += 1;
    } else if (produk.stok <= produk.batasStokMinimum) {
      jumlahSkuMenipis += 1;
    }
  }

  const nilaiPersediaan = hitungNilaiPersediaan(state.produk);
  const { mulaiKey, selesaiKey } = normalisasiRentang(filterTanggal);

  const mulaiDate = parseDateKey(mulaiKey);
  const selesaiDate = parseDateKey(selesaiKey);
  const durasiHari =
    Math.round((selesaiDate.getTime() - mulaiDate.getTime()) / MS_PER_HARI) + 1;

  const prevSelesaiDate = new Date(mulaiDate.getTime() - MS_PER_HARI);
  const prevMulaiDate = new Date(
    prevSelesaiDate.getTime() - (durasiHari - 1) * MS_PER_HARI
  );

  const periodeSaatIni = hitungVolumeMutasiRentang(
    state.mutasi,
    mulaiKey,
    selesaiKey
  );
  const periodeSebelumnya = hitungVolumeMutasiRentang(
    state.mutasi,
    toDateKey(prevMulaiDate),
    toDateKey(prevSelesaiDate)
  );

  return {
    totalStokUnit,
    totalSkuAktif: state.produk.length,
    jumlahSkuMenipis,
    jumlahSkuHabis,
    nilaiPersediaan,
    barangMasukPeriode: periodeSaatIni.masuk,
    deltaBarangMasukPersen: hitungPersentaseDelta(
      periodeSaatIni.masuk,
      periodeSebelumnya.masuk
    ),
    barangKeluarPeriode: periodeSaatIni.keluar,
    deltaBarangKeluarPersen: hitungPersentaseDelta(
      periodeSaatIni.keluar,
      periodeSebelumnya.keluar
    ),
    unitDistribusiTokoPeriode: periodeSaatIni.distribusiToko,
  };
};

export const hitungTrenStokHarian = (
  mutasiList: MutasiStok[],
  filterTanggal: FilterTanggal
): TitikTrenHarian[] => {
  const { mulaiKey, selesaiKey } = normalisasiRentang(filterTanggal);
  const mulaiDate = parseDateKey(mulaiKey);
  const selesaiDate = parseDateKey(selesaiKey);

  const petaHarian = new Map<string, { masuk: number; keluar: number }>();
  const durasiHari = Math.min(
    Math.round((selesaiDate.getTime() - mulaiDate.getTime()) / MS_PER_HARI) + 1,
    366
  );

  for (let offset = 0; offset < durasiHari; offset += 1) {
    const tanggal = new Date(mulaiDate.getTime() + offset * MS_PER_HARI);
    petaHarian.set(toDateKey(tanggal), { masuk: 0, keluar: 0 });
  }

  for (const mutasi of mutasiList) {
    const key = toDateKey(new Date(mutasi.dibuatPada));
    const bucket = petaHarian.get(key);
    if (!bucket) {
      continue;
    }
    if (mutasi.tipe === "masuk") {
      bucket.masuk += mutasi.jumlah;
    } else {
      bucket.keluar += mutasi.jumlah;
    }
  }

  const hasil: TitikTrenHarian[] = [];
  for (const [tanggal, nilai] of petaHarian.entries()) {
    hasil.push({
      tanggal,
      labelTanggal: formatTanggalSingkat(tanggal),
      barangMasuk: nilai.masuk,
      barangKeluar: nilai.keluar,
      perubahanBersih: nilai.masuk - nilai.keluar,
    });
  }

  return hasil;
};

export const ambilPeringatanStok = (
  produkList: Produk[],
  kataKunci = ""
): PeringatanStok[] => {
  const kueri = kataKunci.trim().toLowerCase();
  const daftar: PeringatanStok[] = [];

  for (const produk of produkList) {
    if (produk.stok > produk.batasStokMinimum) {
      continue;
    }
    if (kueri.length > 0) {
      const cocokNama = produk.nama.toLowerCase().includes(kueri);
      const cocokSku = produk.sku.toLowerCase().includes(kueri);
      const cocokKategori = produk.kategori.toLowerCase().includes(kueri);
      if (!(cocokNama || cocokSku || cocokKategori)) {
        continue;
      }
    }

    const status = produk.stok === 0 ? "habis" : "menipis";
    const kekurangan = Math.max(produk.batasStokMinimum - produk.stok, 0);
    const rekomendasiRestok = Math.max(
      produk.batasStokMinimum * 2 - produk.stok,
      produk.batasStokMinimum
    );

    daftar.push({
      produk,
      status,
      kekurangan,
      rekomendasiRestok,
    });
  }

  return daftar.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === "habis" ? -1 : 1;
    }
    const rasioA =
      a.produk.batasStokMinimum > 0
        ? a.produk.stok / a.produk.batasStokMinimum
        : 0;
    const rasioB =
      b.produk.batasStokMinimum > 0
        ? b.produk.stok / b.produk.batasStokMinimum
        : 0;
    if (rasioA !== rasioB) {
      return rasioA - rasioB;
    }
    return a.produk.nama.localeCompare(b.produk.nama, "id");
  });
};

export const filterMutasiStok = (
  mutasiList: MutasiStok[],
  options: FilterMutasiOptions
): MutasiStok[] => {
  const { mulaiKey, selesaiKey } = normalisasiRentang(options.filterTanggal);
  const tipeFilter = options.tipe ?? "semua";
  const kueri = (options.kataKunci ?? "").trim().toLowerCase();

  const hasil: MutasiStok[] = [];
  for (const mutasi of mutasiList) {
    const tanggalKey = toDateKey(new Date(mutasi.dibuatPada));
    if (tanggalKey < mulaiKey || tanggalKey > selesaiKey) {
      continue;
    }
    if (tipeFilter !== "semua" && mutasi.tipe !== tipeFilter) {
      continue;
    }
    if (kueri.length > 0) {
      const cocokProduk = mutasi.namaProduk.toLowerCase().includes(kueri);
      const cocokSku = mutasi.sku.toLowerCase().includes(kueri);
      const cocokRef = mutasi.kodeReferensi.toLowerCase().includes(kueri);
      const cocokCatatan = mutasi.catatan.toLowerCase().includes(kueri);
      if (!(cocokProduk || cocokSku || cocokRef || cocokCatatan)) {
        continue;
      }
    }
    hasil.push(mutasi);
  }

  return hasil.sort(
    (a, b) =>
      new Date(b.dibuatPada).getTime() - new Date(a.dibuatPada).getTime()
  );
};

export interface FilterProdukStokOptions {
  kataKunci?: string;
  kategori?: string;
  status?: StatusStokProduk | "semua";
}

export const tentukanStatusStok = (produk: Produk): StatusStokProduk => {
  if (produk.stok === 0) {
    return "habis";
  }
  if (produk.stok <= produk.batasStokMinimum) {
    return "menipis";
  }
  return "aman";
};

export const ambilDaftarKategori = (produkList: Produk[]): string[] => {
  const kategoriSet = new Set<string>();
  for (const produk of produkList) {
    kategoriSet.add(produk.kategori);
  }
  return [...kategoriSet].sort((a, b) => a.localeCompare(b, "id"));
};

export const filterProdukStok = (
  produkList: Produk[],
  options: FilterProdukStokOptions
): Produk[] => {
  const kueri = (options.kataKunci ?? "").trim().toLowerCase();
  const kategoriFilter = options.kategori ?? "semua";
  const statusFilter = options.status ?? "semua";

  const hasil: Produk[] = [];
  for (const produk of produkList) {
    if (kategoriFilter !== "semua" && produk.kategori !== kategoriFilter) {
      continue;
    }
    if (
      statusFilter !== "semua" &&
      tentukanStatusStok(produk) !== statusFilter
    ) {
      continue;
    }
    if (kueri.length > 0) {
      const cocokNama = produk.nama.toLowerCase().includes(kueri);
      const cocokSku = produk.sku.toLowerCase().includes(kueri);
      const cocokKategori = produk.kategori.toLowerCase().includes(kueri);
      if (!(cocokNama || cocokSku || cocokKategori)) {
        continue;
      }
    }
    hasil.push(produk);
  }

  return hasil.sort((a, b) => a.sku.localeCompare(b.sku, "id"));
};

export const hapusProduk = (
  state: StateInventori,
  produkId: string
): { state: StateInventori; produkDihapus: Produk } => {
  const target = state.produk.find((item) => item.id === produkId);
  if (!target) {
    throw new Error("Produk yang ingin dihapus tidak ditemukan.");
  }

  return {
    state: {
      ...state,
      produk: state.produk.filter((item) => item.id !== produkId),
    },
    produkDihapus: target,
  };
};

interface AkumulatorKategori {
  jumlahSku: number;
  keluarPeriode: number;
  masukPeriode: number;
  nilaiPersediaan: number;
  totalUnit: number;
}

const hitungAkumulasiMutasiLaporan = (
  state: StateInventori,
  mulaiKey: string,
  selesaiKey: string,
  petaKategori: Map<string, AkumulatorKategori>
): {
  masukUnit: number;
  masukNilai: number;
  keluarUnit: number;
  keluarNilai: number;
  jumlahMutasi: number;
} => {
  const kategoriPerProduk = new Map<string, string>();
  for (const produk of state.produk) {
    kategoriPerProduk.set(produk.id, produk.kategori);
  }

  let masukUnit = 0;
  let masukNilai = 0;
  let keluarUnit = 0;
  let keluarNilai = 0;
  let jumlahMutasi = 0;

  for (const mutasi of state.mutasi) {
    const tanggalKey = toDateKey(new Date(mutasi.dibuatPada));
    if (tanggalKey < mulaiKey || tanggalKey > selesaiKey) {
      continue;
    }

    jumlahMutasi += 1;
    const kategori = kategoriPerProduk.get(mutasi.produkId);
    const bucket = kategori ? petaKategori.get(kategori) : undefined;

    if (mutasi.tipe === "masuk") {
      masukUnit += mutasi.jumlah;
      masukNilai += mutasi.totalNilaiModal;
      if (bucket) {
        bucket.masukPeriode += mutasi.jumlah;
      }
    } else {
      keluarUnit += mutasi.jumlah;
      keluarNilai += mutasi.totalNilaiModal;
      if (bucket) {
        bucket.keluarPeriode += mutasi.jumlah;
      }
    }
  }

  return { masukUnit, masukNilai, keluarUnit, keluarNilai, jumlahMutasi };
};

export const hitungLaporanPersediaan = (
  state: StateInventori,
  filterTanggal: FilterTanggal
): RingkasanLaporanPersediaan => {
  const { mulaiKey, selesaiKey } = normalisasiRentang(filterTanggal);
  const petaKategori = new Map<string, AkumulatorKategori>();

  let totalNilaiAset = 0;
  let totalUnit = 0;
  let skuAman = 0;
  let skuMenipis = 0;
  let skuHabis = 0;
  let nilaiAsetAman = 0;
  let nilaiAsetMenipis = 0;

  for (const produk of state.produk) {
    const nilaiProduk = produk.stok * produk.hargaModalRataRata;
    totalNilaiAset += nilaiProduk;
    totalUnit += produk.stok;

    const status = tentukanStatusStok(produk);
    if (status === "aman") {
      skuAman += 1;
      nilaiAsetAman += nilaiProduk;
    } else if (status === "menipis") {
      skuMenipis += 1;
      nilaiAsetMenipis += nilaiProduk;
    } else {
      skuHabis += 1;
    }

    const existing = petaKategori.get(produk.kategori);
    if (existing) {
      existing.jumlahSku += 1;
      existing.totalUnit += produk.stok;
      existing.nilaiPersediaan += nilaiProduk;
    } else {
      petaKategori.set(produk.kategori, {
        jumlahSku: 1,
        totalUnit: produk.stok,
        nilaiPersediaan: nilaiProduk,
        masukPeriode: 0,
        keluarPeriode: 0,
      });
    }
  }

  const mutasiPeriode = hitungAkumulasiMutasiLaporan(
    state,
    mulaiKey,
    selesaiKey,
    petaKategori
  );

  const komposisiKategori: KomposisiKategoriLaporan[] = [];
  for (const [kategori, data] of petaKategori.entries()) {
    const persentaseNilai =
      totalNilaiAset > 0
        ? Math.round((data.nilaiPersediaan / totalNilaiAset) * 1000) / 10
        : 0;
    komposisiKategori.push({
      kategori,
      jumlahSku: data.jumlahSku,
      totalUnit: data.totalUnit,
      nilaiPersediaan: data.nilaiPersediaan,
      persentaseNilai,
      masukPeriode: data.masukPeriode,
      keluarPeriode: data.keluarPeriode,
    });
  }

  komposisiKategori.sort((a, b) => b.nilaiPersediaan - a.nilaiPersediaan);

  const totalSkuAktif = state.produk.length;
  const skuKritisTotal = skuMenipis + skuHabis;
  const hitungPersen = (bagian: number): number =>
    totalSkuAktif > 0 ? Math.round((bagian / totalSkuAktif) * 100) : 0;

  const persenAman = hitungPersen(skuAman);
  const persenHabis = hitungPersen(skuHabis);
  const persenMenipis =
    totalSkuAktif > 0 ? Math.max(0, 100 - persenAman - persenHabis) : 0;

  return {
    totalNilaiAset,
    totalUnit,
    totalSkuAktif,
    jumlahKategori: petaKategori.size,
    skuAman,
    skuMenipis,
    skuHabis,
    skuKritisTotal,
    persenAman,
    persenMenipis,
    persenHabis,
    persenKritisTotal: totalSkuAktif > 0 ? 100 - persenAman : 0,
    nilaiAsetAman,
    nilaiAsetMenipis,
    masukPeriodeUnit: mutasiPeriode.masukUnit,
    masukPeriodeNilai: mutasiPeriode.masukNilai,
    keluarPeriodeUnit: mutasiPeriode.keluarUnit,
    keluarPeriodeNilai: mutasiPeriode.keluarNilai,
    jumlahMutasiPeriode: mutasiPeriode.jumlahMutasi,
    komposisiKategori,
  };
};

export interface InputProdukBaru {
  batasStokMinimum: number;
  gambarUrl?: string;
  hargaModalAwal: number;
  kategori: string;
  nama: string;
  satuan: string;
  sku: string;
  stokAwal: number;
}

export const tambahProdukBaru = (
  state: StateInventori,
  input: InputProdukBaru
): { state: StateInventori; produk: Produk } => {
  const skuBersih = input.sku.trim().toUpperCase();
  const namaBersih = input.nama.trim();
  const kategoriBersih = input.kategori.trim();
  const satuanBersih = input.satuan.trim() || "unit";

  if (skuBersih.length < 3) {
    throw new Error("SKU minimal terdiri dari 3 karakter.");
  }
  if (namaBersih.length < 2) {
    throw new Error("Nama produk wajib diisi.");
  }
  if (kategoriBersih.length === 0) {
    throw new Error("Kategori produk wajib diisi.");
  }
  if (!Number.isInteger(input.stokAwal) || input.stokAwal < 0) {
    throw new Error("Stok awal harus berupa bilangan bulat 0 atau lebih.");
  }
  if (!Number.isInteger(input.batasStokMinimum) || input.batasStokMinimum < 0) {
    throw new Error(
      "Batas stok minimum harus berupa bilangan bulat 0 atau lebih."
    );
  }
  if (!Number.isFinite(input.hargaModalAwal) || input.hargaModalAwal < 0) {
    throw new Error("Harga modal tidak boleh negatif.");
  }

  const duplikat = state.produk.some(
    (item) => item.sku.toUpperCase() === skuBersih
  );
  if (duplikat) {
    throw new Error(`SKU ${skuBersih} sudah terdaftar di Daftar Stok.`);
  }

  const waktu = new Date().toISOString();
  const gambarBersih = input.gambarUrl?.trim();
  const produkBaru: Produk = {
    id: buatIdUnik("prd", state.produk.length + 1),
    sku: skuBersih,
    nama: namaBersih,
    kategori: kategoriBersih,
    satuan: satuanBersih,
    gambarUrl:
      gambarBersih && gambarBersih.length > 0 ? gambarBersih : undefined,
    stok: 0,
    batasStokMinimum: input.batasStokMinimum,
    hargaModalRataRata: Math.round(input.hargaModalAwal),
    diperbaruiPada: waktu,
  };

  let stateBaru: StateInventori = {
    ...state,
    produk: [...state.produk, produkBaru],
  };

  if (input.stokAwal > 0) {
    ({ state: stateBaru } = catatBarangMasuk(stateBaru, {
      produkId: produkBaru.id,
      jumlah: input.stokAwal,
      hargaBeliSatuan: Math.round(input.hargaModalAwal),
      alasan: "pembelian_pemasok",
      catatan: "Stok awal penambahan produk baru",
      dibuatPada: waktu,
    }));
  }

  const produkAkhir =
    stateBaru.produk.find((item) => item.id === produkBaru.id) ?? produkBaru;

  return {
    state: stateBaru,
    produk: produkAkhir,
  };
};

export const ubahBatasStokMinimum = (
  state: StateInventori,
  produkId: string,
  batasBaru: number
): { state: StateInventori; produk: Produk } => {
  if (!Number.isInteger(batasBaru) || batasBaru < 0) {
    throw new Error("Batas stok minimum harus berupa bilangan bulat >= 0.");
  }

  const target = state.produk.find((item) => item.id === produkId);
  if (!target) {
    throw new Error("Produk tidak ditemukan.");
  }

  const produkTerbaru: Produk = {
    ...target,
    batasStokMinimum: batasBaru,
    diperbaruiPada: new Date().toISOString(),
  };

  return {
    state: {
      ...state,
      produk: state.produk.map((item) =>
        item.id === produkId ? produkTerbaru : item
      ),
    },
    produk: produkTerbaru,
  };
};

export const restokMassalPeringatan = (
  state: StateInventori,
  items: Array<{ produkId: string; jumlah: number }>
): { state: StateInventori; mutasiDibuat: MutasiStok[] } => {
  if (items.length === 0) {
    throw new Error("Pilih minimal satu produk untuk restok massal.");
  }

  let stateBerjalan = state;
  const mutasiDibuat: MutasiStok[] = [];
  const waktu = new Date().toISOString();

  for (const item of items) {
    const produk = stateBerjalan.produk.find((p) => p.id === item.produkId);
    if (!produk) {
      throw new Error("Salah satu produk restok massal tidak ditemukan.");
    }
    const hasil = catatBarangMasuk(stateBerjalan, {
      produkId: produk.id,
      jumlah: item.jumlah,
      hargaBeliSatuan: produk.hargaModalRataRata,
      alasan: "pembelian_pemasok",
      catatan: "Restok massal dari halaman Peringatan Stok",
      dibuatPada: waktu,
    });
    stateBerjalan = hasil.state;
    mutasiDibuat.push(hasil.mutasi);
  }

  return {
    state: stateBerjalan,
    mutasiDibuat,
  };
};

export const buatStateKosong = (): StateInventori => ({
  produk: [],
  mutasi: [],
  nomorUrutMasuk: 0,
  nomorUrutKeluar: 0,
});

export const nolkanSemuaStok = (
  state: StateInventori,
  waktu: string = new Date().toISOString()
): StateInventori => ({
  produk: state.produk.map((produk) => ({
    ...produk,
    stok: 0,
    diperbaruiPada: waktu,
  })),
  mutasi: [],
  nomorUrutMasuk: 0,
  nomorUrutKeluar: 0,
});
