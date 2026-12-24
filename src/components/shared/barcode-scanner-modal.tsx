import type { Html5Qrcode as Html5QrcodeInstance } from "html5-qrcode";
import {
  Camera,
  ImageUp,
  RotateCw,
  ScanBarcode,
  Search,
  X,
} from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useEscapeKey } from "../../hooks/use-escape-key";

interface BarcodeScannerModalProps {
  onHasilScan: (kode: string) => void;
  onTutup: () => void;
  terbuka: boolean;
}

const ambilNamaErrorKamera = (err: unknown): string => {
  if (err instanceof Error) {
    return `${err.name} ${err.message}`.toLowerCase();
  }
  return String(err ?? "").toLowerCase();
};

const buatPesanErrorKamera = (err: unknown): string => {
  const teks = ambilNamaErrorKamera(err);
  if (
    teks.includes("notallowederror") ||
    teks.includes("permissiondenied") ||
    teks.includes("permission denied")
  ) {
    return "Izin kamera ditolak browser. Klik ikon gembok/kamera di bilah alamat → Izinkan Kamera, lalu klik Coba Lagi.";
  }
  if (
    teks.includes("notreadableerror") ||
    teks.includes("trackstart") ||
    teks.includes("could not start video source")
  ) {
    return "Kamera sedang dipakai aplikasi lain (atau diblokir Privasi Kamera Windows). Tutup aplikasi lain lalu klik Coba Lagi.";
  }
  if (
    teks.includes("notfounderror") ||
    teks.includes("devicesnotfound") ||
    teks.includes("kamera tidak ditemukan")
  ) {
    return "Kamera tidak terdeteksi di perangkat ini. Pastikan webcam aktif, atau gunakan Upload Foto.";
  }
  return "Kamera gagal dibuka. Cek izin kamera browser/Windows, atau gunakan Upload Foto / ketik SKU di bawah.";
};

const adalahErrorIzinAtauSibuk = (err: unknown): boolean => {
  const teks = ambilNamaErrorKamera(err);
  return (
    teks.includes("notallowederror") ||
    teks.includes("permissiondenied") ||
    teks.includes("permission denied") ||
    teks.includes("notreadableerror") ||
    teks.includes("trackstart")
  );
};

const hentikanScanner = async (
  scanner: Html5QrcodeInstance | null
): Promise<void> => {
  if (!scanner) {
    return;
  }
  try {
    if (scanner.isScanning) {
      await scanner.stop();
    }
  } catch {
    // Abaikan error saat menghentikan kamera yang sudah mati
  }
  try {
    scanner.clear();
  } catch {
    // Abaikan error pembersihan DOM
  }
};

const buatKonfigurasiScanner = () => ({
  fps: 10,
  qrbox: (lebarView: number, tinggiView: number) => ({
    width: Math.max(120, Math.min(240, Math.floor(lebarView * 0.72))),
    height: Math.max(90, Math.min(160, Math.floor(tinggiView * 0.55))),
  }),
});

const mulaiKameraTerbaik = async (
  scanner: Html5QrcodeInstance,
  onSukses: (teks: string) => void
): Promise<void> => {
  if (!(window.isSecureContext && navigator.mediaDevices?.getUserMedia)) {
    throw new Error("INSECURE_CONTEXT");
  }

  const { Html5Qrcode } = await import("html5-qrcode");
  const config = buatKonfigurasiScanner();
  const onGagalFrame = () => {
    // Abaikan frame tanpa barcode
  };

  try {
    await scanner.start(
      { facingMode: "environment" },
      config,
      onSukses,
      onGagalFrame
    );
    return;
  } catch (errEnv) {
    if (adalahErrorIzinAtauSibuk(errEnv)) {
      throw errEnv;
    }
  }

  try {
    await scanner.start({ facingMode: "user" }, config, onSukses, onGagalFrame);
    return;
  } catch (errUser) {
    if (adalahErrorIzinAtauSibuk(errUser)) {
      throw errUser;
    }
  }

  const daftarKamera = await Html5Qrcode.getCameras();
  const [kameraPertama] = daftarKamera;
  if (!kameraPertama) {
    throw new Error("Kamera tidak ditemukan");
  }
  await scanner.start(kameraPertama.id, config, onSukses, onGagalFrame);
};

export const BarcodeScannerModal = ({
  terbuka,
  onTutup,
  onHasilScan,
}: BarcodeScannerModalProps) => {
  const [statusKamera, setStatusKamera] = useState<
    "memuat" | "aktif" | "error"
  >("memuat");
  const [pesanKamera, setPesanKamera] = useState("Menyalakan kamera...");
  const [sedangScanFoto, setSedangScanFoto] = useState(false);
  const [kodeManual, setKodeManual] = useState("");
  const [percobaanKamera, setPercobaanKamera] = useState(0);
  const scannerRef = useRef<Html5QrcodeInstance | null>(null);
  const cleanupPromiseRef = useRef<Promise<void>>(Promise.resolve());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const readerId = useId().replaceAll(":", "-");
  const elemenReaderId = `inventoriku-reader-${readerId}`;

  useEscapeKey(terbuka, onTutup);

  useEffect(() => {
    if (!terbuka || percobaanKamera < 0) {
      return;
    }

    let aktif = true;
    let sudahTerdeteksi = false;

    setKodeManual("");
    setStatusKamera("memuat");
    setPesanKamera("Menyalakan kamera...");

    const jalankan = async () => {
      await cleanupPromiseRef.current;
      if (!aktif) {
        return;
      }

      try {
        if (!(window.isSecureContext && navigator.mediaDevices?.getUserMedia)) {
          setStatusKamera("error");
          setPesanKamera(
            "Kamera hanya bisa dibuka lewat link HTTPS (https://inventoryku-app.wni.workers.dev) atau localhost, bukan file offline. Gunakan Upload Foto atau ketik SKU."
          );
          return;
        }

        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import(
          "html5-qrcode"
        );
        if (!aktif) {
          return;
        }

        const scanner = new Html5Qrcode(elemenReaderId, {
          verbose: false,
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
          ],
        });
        scannerRef.current = scanner;

        await mulaiKameraTerbaik(scanner, (teks) => {
          const bersih = teks.trim();
          if (!aktif || sudahTerdeteksi || bersih.length === 0) {
            return;
          }
          sudahTerdeteksi = true;
          onHasilScan(bersih);
          onTutup();
        });

        if (!aktif) {
          await hentikanScanner(scanner);
          return;
        }

        setStatusKamera("aktif");
        setPesanKamera("Arahkan kamera ke barcode atau QR produk...");
      } catch (err) {
        if (aktif) {
          setStatusKamera("error");
          setPesanKamera(buatPesanErrorKamera(err));
        }
      }
    };

    void jalankan();

    return () => {
      aktif = false;
      const instance = scannerRef.current;
      scannerRef.current = null;
      cleanupPromiseRef.current = hentikanScanner(instance);
    };
  }, [terbuka, percobaanKamera, elemenReaderId, onHasilScan, onTutup]);

  const handleCobaLagiKamera = useCallback(() => {
    setPercobaanKamera((prev) => prev + 1);
  }, []);

  const handleUbahKodeManual = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setKodeManual(event.target.value);
    },
    []
  );

  const handlePilihFoto = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleScanFoto = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) {
        return;
      }

      setSedangScanFoto(true);
      setPesanKamera("Membaca barcode / QR dari gambar...");
      try {
        const instanceAktif = scannerRef.current;
        if (instanceAktif?.isScanning) {
          await instanceAktif.stop();
        }
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import(
          "html5-qrcode"
        );
        const scannerFoto =
          instanceAktif ??
          new Html5Qrcode(elemenReaderId, {
            verbose: false,
            formatsToSupport: [
              Html5QrcodeSupportedFormats.QR_CODE,
              Html5QrcodeSupportedFormats.CODE_128,
              Html5QrcodeSupportedFormats.CODE_39,
              Html5QrcodeSupportedFormats.EAN_13,
              Html5QrcodeSupportedFormats.EAN_8,
              Html5QrcodeSupportedFormats.UPC_A,
              Html5QrcodeSupportedFormats.UPC_E,
            ],
          });
        scannerRef.current = scannerFoto;

        const hasil = await scannerFoto.scanFile(file, false);
        const bersih = hasil.trim();
        if (bersih.length > 0) {
          onHasilScan(bersih);
          onTutup();
        }
      } catch {
        setStatusKamera("error");
        setPesanKamera(
          "Barcode atau QR tidak terbaca di gambar tersebut. Pastikan gambar jelas dan tidak terpotong."
        );
      } finally {
        setSedangScanFoto(false);
      }
    },
    [elemenReaderId, onHasilScan, onTutup]
  );

  const handleSubmitManual = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const bersih = kodeManual.trim();
    if (bersih.length === 0) {
      return;
    }
    onHasilScan(bersih);
    onTutup();
  };

  if (!terbuka) {
    return null;
  }

  return (
    <div
      aria-labelledby="judul-modal-scanner"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
    >
      <button
        aria-label="Tutup pemindai barcode"
        className="fixed inset-0 bg-[#1B1416]/50 backdrop-blur-xs"
        onClick={onTutup}
        type="button"
      />
      <div className="modal-glass-panel relative z-10 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5DDD3] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6E1F2F]/10 text-[#6E1F2F]">
              <ScanBarcode className="h-5 w-5" />
            </div>
            <div>
              <h2
                className="text-base font-bold text-[#1B1416]"
                id="judul-modal-scanner"
              >
                Scan Barcode & QR Produk
              </h2>
              <p className="text-xs text-[#6D625D]">
                Kamera langsung, upload foto barcode, atau ketik SKU
              </p>
            </div>
          </div>
          <button
            aria-label="Tutup modal pemindai"
            className="rounded-lg p-1.5 text-[#6D625D] hover:bg-[#EDE6DD] hover:text-[#1B1416]"
            onClick={onTutup}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-[#DFD4C8] bg-[#1B1416]">
            <div
              className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
              id={elemenReaderId}
            />

            {statusKamera === "aktif" ? null : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1B1416]/85 px-6 text-center text-[#F8F5F0]">
                <Camera className="h-7 w-7 text-[#EDE6DD]/75" />
                <p className="mt-2 text-xs text-[#EDE6DD]/85">{pesanKamera}</p>
                {statusKamera === "error" ? (
                  <button
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                    onClick={handleCobaLagiKamera}
                    type="button"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Coba Lagi</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#6D625D]">{pesanKamera}</p>
            <input
              accept="image/*"
              className="hidden"
              onChange={handleScanFoto}
              ref={fileInputRef}
              type="file"
            />
            <button
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#DFD4C8] bg-[#F8F5F0] px-3 py-1.5 text-xs font-semibold text-[#1B1416] transition-colors hover:border-[#6E1F2F] hover:text-[#6E1F2F] disabled:opacity-60"
              disabled={sedangScanFoto}
              onClick={handlePilihFoto}
              type="button"
            >
              <ImageUp className="h-3.5 w-3.5" />
              <span>{sedangScanFoto ? "Membaca..." : "Upload Foto"}</span>
            </button>
          </div>

          <form
            className="flex items-center gap-2"
            onSubmit={handleSubmitManual}
          >
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#786D68]"
              />
              <input
                className="w-full rounded-xl border border-[#DFD4C8] bg-white py-2 pr-3 pl-9 text-xs text-[#1B1416] placeholder:text-[#786D68] focus:border-[#6E1F2F] focus:outline-none"
                onChange={handleUbahKodeManual}
                placeholder="Atau ketik SKU / kode produk (mis. SMB-BRS-5KG)"
                type="text"
                value={kodeManual}
              />
            </div>
            <button
              className="btn-royal-glow shrink-0 rounded-xl px-4 py-2 text-xs font-semibold text-white"
              type="submit"
            >
              Cari
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
