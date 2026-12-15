import type { Html5Qrcode as Html5QrcodeInstance } from "html5-qrcode";
import { Camera, ImageUp, ScanBarcode, Search, X } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useEscapeKey } from "../../hooks/use-escape-key";

interface BarcodeScannerModalProps {
  onHasilScan: (kode: string) => void;
  onTutup: () => void;
  terbuka: boolean;
}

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

const mulaiKameraTerbaik = async (
  scanner: Html5QrcodeInstance,
  onSukses: (teks: string) => void
): Promise<void> => {
  const { Html5Qrcode } = await import("html5-qrcode");
  const config = {
    fps: 10,
    qrbox: { width: 240, height: 150 },
    aspectRatio: 1.5,
  };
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
  } catch {
    // Fallback ke kamera pertama (mis. webcam laptop Windows)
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
  const scannerRef = useRef<Html5QrcodeInstance | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const readerId = useId().replaceAll(":", "-");
  const elemenReaderId = `inventoriku-reader-${readerId}`;

  useEscapeKey(terbuka, onTutup);

  useEffect(() => {
    if (!terbuka) {
      return;
    }

    let aktif = true;
    let sudahTerdeteksi = false;

    setKodeManual("");
    setStatusKamera("memuat");
    setPesanKamera("Menyalakan kamera...");

    const jalankan = async () => {
      try {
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
        setPesanKamera("Arahkan kamera ke barcode produk atau QR nota...");
      } catch {
        if (aktif) {
          setStatusKamera("error");
          setPesanKamera(
            "Kamera tidak tersedia atau izin ditolak. Gunakan Upload Foto Barcode atau ketik SKU di bawah."
          );
        }
      }
    };

    jalankan();

    return () => {
      aktif = false;
      const instance = scannerRef.current;
      scannerRef.current = null;
      hentikanScanner(instance);
    };
  }, [terbuka, elemenReaderId, onHasilScan, onTutup]);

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
                Scan Barcode & QR Nota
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
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#1B1416]/85 px-6 text-center text-[#F8F5F0]">
                <Camera className="h-7 w-7 text-[#EDE6DD]/75" />
                <p className="mt-2 text-xs text-[#EDE6DD]/85">{pesanKamera}</p>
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
                placeholder="Atau ketik SKU / No. Nota (mis. SMB-BRS-5KG)"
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
