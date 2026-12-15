import { Boxes, Eye, EyeOff, Lock, LogIn, User } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useState } from "react";

interface LoginScreenProps {
  namaGudang: string;
  onLoginBerhasil: (username: string) => void;
}

const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD = "inventoriku123";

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

  const handleIsiCepat = useCallback(() => {
    setUsername(DEFAULT_USERNAME);
    setPassword(DEFAULT_PASSWORD);
    setPesanError(null);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const userBersih = username.trim();
    if (userBersih.length === 0 || password.length === 0) {
      setPesanError("Username dan password wajib diisi.");
      return;
    }

    if (
      userBersih.toLowerCase() !== DEFAULT_USERNAME ||
      password !== DEFAULT_PASSWORD
    ) {
      setPesanError(
        "Username atau password belum sesuai. Gunakan akun demo di bawah."
      );
      return;
    }

    setSedangMemverifikasi(true);
    window.setTimeout(() => {
      setSedangMemverifikasi(false);
      onLoginBerhasil(userBersih);
    }, 450);
  };

  return (
    <div
      className="ambient-canvas flex min-h-screen items-center justify-center px-4 py-10 text-[#1B1416]"
      data-testid="login-screen"
    >
      <div className="glass-card animate-hero-in w-full max-w-md p-8 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#832639] to-[#6E1F2F] text-white shadow-lg ring-1 shadow-[#6E1F2F]/30 ring-white/25">
            <Boxes className="h-7 w-7" />
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#1B1416]">
            Inventori
            <span className="font-editorial-accent text-[34px]">Ku</span>
          </h1>
          <p className="mt-1 text-xs font-medium text-[#6D625D]">
            Masuk untuk mengelola persediaan • {namaGudang}
          </p>
        </div>

        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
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
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9A8F89]"
              />
              <input
                autoComplete="username"
                className="w-full rounded-xl border border-[#DFD4C8] bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#1B1416] placeholder:text-[#9A8F89] focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
                data-testid="input-login-username"
                id="login-username"
                onChange={handleUbahUsername}
                placeholder="Masukkan username"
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
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9A8F89]"
              />
              <input
                autoComplete="current-password"
                className="w-full rounded-xl border border-[#DFD4C8] bg-white py-2.5 pr-10 pl-10 text-sm text-[#1B1416] placeholder:text-[#9A8F89] focus:border-[#6E1F2F] focus:ring-2 focus:ring-[#6E1F2F]/15 focus:outline-none"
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
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[#9A8F89] transition-colors hover:text-[#6E1F2F]"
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

        <div className="mt-6 flex items-center justify-between gap-2 rounded-2xl border border-[#E5DDD3] bg-[#F8F5F0] px-3.5 py-2.5 text-xs">
          <div className="text-[#6D625D]">
            <p className="font-semibold text-[#1B1416]">Akun Akses Default</p>
            <p className="mt-0.5 font-mono text-[11px]">
              admin / inventoriku123
            </p>
          </div>
          <button
            className="shrink-0 rounded-full border border-[#6E1F2F]/30 bg-white px-3 py-1 text-[11px] font-semibold text-[#6E1F2F] transition-colors hover:bg-[#6E1F2F] hover:text-white"
            data-testid="btn-login-isi-cepat"
            onClick={handleIsiCepat}
            type="button"
          >
            Isi Otomatis
          </button>
        </div>
      </div>
    </div>
  );
};
