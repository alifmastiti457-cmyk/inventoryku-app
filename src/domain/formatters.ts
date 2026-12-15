const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("id-ID");

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
});

const mediumDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatRupiah = (nominal: number): string =>
  rupiahFormatter.format(Math.round(nominal));

export const formatRupiahRingkas = (nominal: number): string => {
  const abs = Math.abs(nominal);
  if (abs >= 1_000_000_000) {
    const nilai = (nominal / 1_000_000_000).toLocaleString("id-ID", {
      maximumFractionDigits: 2,
    });
    return `Rp ${nilai} M`;
  }
  if (abs >= 1_000_000) {
    const nilai = (nominal / 1_000_000).toLocaleString("id-ID", {
      maximumFractionDigits: 1,
    });
    return `Rp ${nilai} jt`;
  }
  return formatRupiah(nominal);
};

export const formatAngka = (nilai: number): string =>
  numberFormatter.format(nilai);

export const toDateKey = (date: Date): string => {
  const tahun = date.getFullYear();
  const bulan = String(date.getMonth() + 1).padStart(2, "0");
  const hari = String(date.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
};

export const parseDateKey = (dateKey: string): Date => {
  const [tahunStr, bulanStr, hariStr] = dateKey.split("-");
  const tahun = Number(tahunStr);
  const bulan = Number(bulanStr);
  const hari = Number(hariStr);
  return new Date(tahun, bulan - 1, hari);
};

export const formatTanggalSingkat = (dateKey: string): string =>
  shortDateFormatter.format(parseDateKey(dateKey));

export const formatTanggalSedang = (dateKey: string): string =>
  mediumDateFormatter.format(parseDateKey(dateKey));

export const formatWaktuMutasi = (isoString: string): string =>
  dateTimeFormatter.format(new Date(isoString));
