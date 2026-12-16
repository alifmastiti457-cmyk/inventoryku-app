import {
  Boxes,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  ShieldCheck,
  User,
} from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useState } from "react";
import loginWarehouseBg from "../../assets/login-warehouse-bg.jpg";
import type { SesiPengguna } from "../../domain/types";

interface LoginScreenProps {
  namaGudang: string;
  onLoginBerhasil: (sesi: SesiPengguna) => void;
}

interface AkunAkses {
  deskripsi: string;
  labelPeran: string;
  password: string;
  peran: SesiPengguna["peran"];
  username: string;
}

const DAFTAR_AKUN: AkunAkses[] = [
  {
    username: "admin",
    password: "inventoriku123",
    peran: "admin",
    labelPeran: "Admin Gudang",
    deskripsi: "Akses penuh: modal/HPP, mutasi, laporan, pengaturan",
  },
  {
    username: "kasir",
    password: "kasir123",
    peran: "kasir",
    labelPeran: "Kasir / Staf",
    deskripsi: "Terbatas: lihat stok & catat penjualan (tanpa modal/HPP)",
  },
];

export const LoginScreen = ({
  namaGudang,
  onLoginBerhasil,
}: LoginScreenProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [tampilkanPassword, setTampilkanPassword] = useState(false);
  const [sedangMemverifikasi, setSedangMemverifikasi] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);

  const handleUbahUsername = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setUsername(event.target.value);
      setPesanError(null);
    },
    []
  );

  const handleUbahPassword = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setPassword(event.target.value);
      setPesanError(null);
    },
    []
  );

  const handleTogglePassword = useCallback(() => {
    setTampilkanPassword((prev) => !prev);
  }, []);

  const handleIsiAdmin = useCallback(() => {
    const [akun] = DAFTAR_AKUN;
    if (!akun) {
      return;
    }
    setUsername(akun.username);
    setPassword(akun.password);
    setPesanError(null);
  }, []);

  const handleIsiKasir = useCallback(() => {
    const [, akun] = DAFTAR_AKUN;
    if (!akun) {
      return;
    }
    setUsername(akun.username);
    setPassword(akun.password);
    setPesanError(null);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const userBersih = username.trim().toLowerCase();
    if (userBersih.length === 0 || password.length === 0) {
      setPesanError("Username dan password wajib diisi.");
      return;
    }

    const cocok = DAFTAR_AKUN.find(
      (akun) => akun.username === userBersih && akun.password === password
    );

    if (!cocok) {
      setPesanError(
        "Username atau password belum sesuai. Pilih akun Admin atau Kasir di bawah."
      );
      return;
    }

    setSedangMemverifikasi(true);
    window.setTimeout(() => {
      setSedangMemverifikasi(false);
      onLoginBerhasil({
        username: cocok.username,
        peran: cocok.peran,
        labelPeran: cocok.labelPeran,
      });
    }, 400);
  };

  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1B1416] px-4 py-10 text-[#1B1416]"
      data-testid="login-screen"
    >
      <img
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover"
        height={1080}
        src={loginWarehouseBg}
        width={1920}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#F8F5F0]/78 via-[#EDE6DD]/72 to-white/76 backdrop-blur-md"
      />
      <div className="glass-card animate-hero-in relative z-10 w-full max-w-md p-8 shadow-2xl sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#832639] to-[#6E1F2F] text-white shadow-lg ring-1 shadow-[#6E1F2F]/30 ring-white/25">
            <Boxes className="h-7 w-7" />
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#1B1416]">
            Inventori
            <span className="font-editorial-accent text-[34px]">Ku</span>
          </h1>
          <p className="mt-1 text-xs font-medium text-[#6D625D]">
            Masuk sesuai peran akses • {namaGudang}
          </p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-[#1B1416]"
              htmlFor="login-username"
            >
              Username
            </label>
            <div className="relative">
              <User
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#786D68]"
              />
              <input
                autoComplete="username"
                className="w-full rounded-xl border border-[#DFD4C8] bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#1B1416] placeholder:text-[#786D68] focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                data-testid="input-login-username"
                id="login-username"
                onChange={handleUbahUsername}
                placeholder="admin atau kasir"
                required
                type="text"
                value={username}
              />
            </div>
          </div>

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold text-[#1B1416]"
              htmlFor="login-password"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#786D68]"
              />
              <input
                autoComplete="current-password"
                className="w-full rounded-xl border border-[#DFD4C8] bg-white py-2.5 pr-10 pl-10 text-sm text-[#1B1416] placeholder:text-[#786D68] focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                data-testid="input-login-password"
                id="login-password"
                onChange={handleUbahPassword}
                placeholder="Masukkan password"
                required
                type={tampilkanPassword ? "text" : "password"}
                value={password}
              />
              <button
                aria-label={
                  tampilkanPassword
                    ? "Sembunyikan password"
                    : "Tampilkan password"
                }
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[#786D68] transition-colors hover:text-[#6E1F2F]"
                onClick={handleTogglePassword}
                type="button"
              >
                {tampilkanPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {pesanError ? (
            <div
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              role="alert"
            >
              {pesanError}
            </div>
          ) : null}

          <button
            className="btn-royal-glow mt-2 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white disabled:opacity-70"
            data-testid="btn-login-submit"
            disabled={sedangMemverifikasi}
            type="submit"
          >
            <LogIn className="h-4 w-4" />
            <span>
              {sedangMemverifikasi ? "Memverifikasi..." : "Masuk ke Dashboard"}
            </span>
          </button>
        </form>

        <div className="mt-6 space-y-2 rounded-2xl border border-[#E5DDD3] bg-[#F8F5F0] p-3.5 text-xs">
          <p className="flex items-center gap-1.5 font-semibold text-[#1B1416]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#6E1F2F]" />
            <span>Pilih Hak Akses Cepat</span>
          </p>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E5DDD3] bg-white px-3 py-2">
            <div className="min-w-0">
              <p className="font-semibold text-[#1B1416]">
                Admin{" "}
                <span className="font-mono text-[11px] font-normal text-[#6D625D]">
                  (admin / inventoriku123)
                </span>
              </p>
              <p className="truncate text-[11px] text-[#6D625D]">
                Akses penuh: modal, mutasi, laporan, pengaturan
              </p>
            </div>
            <button
              className="shrink-0 rounded-full border border-[#6E1F2F]/30 bg-[#F6EBEE]/60 px-2.5 py-1 text-[11px] font-semibold text-[#6E1F2F] transition-colors hover:bg-[#6E1F2F] hover:text-white"
              data-testid="btn-login-isi-cepat"
              onClick={handleIsiAdmin}
              type="button"
            >
              Isi Admin
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E5DDD3] bg-white px-3 py-2">
            <div className="min-w-0">
              <p className="font-semibold text-[#1B1416]">
                Kasir{" "}
                <span className="font-mono text-[11px] font-normal text-[#6D625D]">
                  (kasir / kasir123)
                </span>
              </p>
              <p className="truncate text-[11px] text-[#6D625D]">
                Lihat stok & catat penjualan saja (tanpa HPP)
              </p>
            </div>
            <button
              className="shrink-0 rounded-full border border-[#DFD4C8] bg-[#F8F5F0] px-2.5 py-1 text-[11px] font-semibold text-[#1B1416] transition-colors hover:border-[#1B1416] hover:bg-[#1B1416] hover:text-white"
              data-testid="btn-login-isi-kasir"
              onClick={handleIsiKasir}
              type="button"
            >
              Isi Kasir
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
