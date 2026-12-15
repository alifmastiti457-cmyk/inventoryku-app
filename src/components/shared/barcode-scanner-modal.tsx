import { Camera, ScanBarcode, Search, X } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useEscapeKey } from "../../hooks/use-escape-key";

interface BarcodeScannerModalProps {
  onHasilScan: (kode: string) => void;
  onTutup: () => void;
  terbuka: boolean;
}

interface DetectedBarcode {
  rawValue?: string;
}

interface BarcodeDetectorInstance {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorInstance;
}

const FORMAT_BARCODE = [
  "ean_13",
  "ean_8",
  "code_128",
  "code_39",
  "upc_a",
  "upc_e",
  "qr_code",
];

const ambilBarcodeDetector = (): BarcodeDetectorCtor | null => {
  const win = window as unknown as { BarcodeDetector?: BarcodeDetectorCtor };
  return win.BarcodeDetector ?? null;
};

const hentikanStream = (stream: MediaStream | null): void => {
  if (!stream) {
    return;
  }
  for (const track of stream.getTracks()) {
    track.stop();
  }
};

const pindaiFrameVideo = async (
  detector: BarcodeDetectorInstance,
  videoEl: HTMLVideoElement | null
): Promise<string | null> => {
  if (!videoEl || videoEl.readyState < 2) {
    return null;
  }
  try {
    const hasil = await detector.detect(videoEl);
    const nilai = hasil[0]?.rawValue?.trim();
    return nilai && nilai.length > 0 ? nilai : null;
  } catch {
    return null;
  }
};

export const BarcodeScannerModal = ({
  terbuka,
  onTutup,
  onHasilScan,
}: BarcodeScannerModalProps) => {
  const [statusKamera, setStatusKamera] = useState<
    "memuat" | "aktif" | "tidak_didukung" | "error"
  >("memuat");
  const [pesanKamera, setPesanKamera] = useState(
    "Menyalakan kamera belakang..."
  );
  const [kodeManual, setKodeManual] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEscapeKey(terbuka, onTutup);

  useEffect(() => {
    if (!terbuka) {
      return;
    }

    let aktif = true;
    let stream: MediaStream | null = null;
    let timerDeteksi: number | null = null;

    setKodeManual("");
    setStatusKamera("memuat");
    setPesanKamera("Menyalakan kamera belakang...");

    const jalankanDeteksi = (detector: BarcodeDetectorInstance) => {
      const langkah = async () => {
        if (!aktif) {
          return;
        }
        const nilai = await pindaiFrameVideo(detector, videoRef.current);
        if (nilai && aktif) {
          onHasilScan(nilai);
          onTutup();
          return;
        }
        if (aktif) {
          timerDeteksi = window.setTimeout(langkah, 280);
        }
      };
      timerDeteksi = window.setTimeout(langkah, 400);
    };

    const mulaiKamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatusKamera("tidak_didukung");
        setPesanKamera(
          "Browser ini tidak mendukung akses kamera langsung. Gunakan kolom kode di bawah."
        );
        return;
      }

      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (!aktif) {
          hentikanStream(media);
          return;
        }
        stream = media;

        if (videoRef.current) {
          videoRef.current.srcObject = media;
          await videoRef.current.play();
        }

        const DetectorCtor = ambilBarcodeDetector();
        setStatusKamera("aktif");
        if (!DetectorCtor) {
          setPesanKamera(
            "Kamera aktif. Jika deteksi otomatis belum tersedia di browser ini, ketik kode di bawah."
          );
          return;
        }

        setPesanKamera("Arahkan kamera ke barcode produk atau QR nota...");
        jalankanDeteksi(new DetectorCtor({ formats: FORMAT_BARCODE }));
      } catch {
        if (aktif) {
          setStatusKamera("error");
          setPesanKamera(
            "Izin kamera ditolak atau kamera tidak ditemukan. Kamu tetap bisa mengetik SKU / No. Nota di bawah."
          );
        }
      }
    };

    mulaiKamera();

    return () => {
      aktif = false;
      if (timerDeteksi !== null) {
        window.clearTimeout(timerDeteksi);
      }
      hentikanStream(stream);
    };
  }, [terbuka, onHasilScan, onTutup]);

  const handleUbahKodeManual = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setKodeManual(event.target.value);
    },
    []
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
              <p className="text-xs text-slate-500">
                Pindai SKU produk atau kode nota transaksi via kamera HP
              </p>
            </div>
          </div>
          <button
            aria-label="Tutup modal pemindai"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-[#EDE6DD] hover:text-[#1B1416]"
            onClick={onTutup}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-[#DFD4C8] bg-[#1B1416]">
            <video
              className="h-full w-full object-cover"
              muted
              playsInline
              ref={videoRef}
            />

            {statusKamera === "aktif" ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-[#EDE6DD]/80 shadow-[0_0_0_9999px_rgba(27,20,22,0.28)]"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1B1416]/85 px-6 text-center text-[#F8F5F0]">
                <Camera className="h-7 w-7 text-[#EDE6DD]/75" />
                <p className="mt-2 text-xs text-[#EDE6DD]/85">{pesanKamera}</p>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-slate-500">{pesanKamera}</p>

          <form
            className="flex items-center gap-2"
            onSubmit={handleSubmitManual}
          >
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                className="w-full rounded-xl border border-[#DFD4C8] bg-white py-2 pr-3 pl-9 text-xs text-[#1B1416] placeholder:text-slate-400 focus:border-[#6E1F2F] focus:outline-none"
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
