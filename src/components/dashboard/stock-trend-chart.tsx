import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatAngka, formatTanggalSedang } from "../../domain/formatters";
import type { TitikTrenHarian } from "../../domain/types";

interface StockTrendChartProps {
  data: TitikTrenHarian[];
}

interface CustomTooltipPayloadItem {
  dataKey?: string;
  payload?: TitikTrenHarian;
  value?: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}

const CHART_MARGIN = { top: 10, right: 10, left: -18, bottom: 0 };
const AXIS_TICK = { fill: "#766B65", fontSize: 11 };
const ACTIVE_DOT_IN = {
  r: 5,
  strokeWidth: 2.5,
  stroke: "#6E1F2F",
  fill: "#FFFFFF",
};
const ACTIVE_DOT_OUT = {
  r: 5,
  strokeWidth: 2.5,
  stroke: "#B87D4B",
  fill: "#FFFFFF",
};

const CustomTrendTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (!(active && payload && payload.length > 0)) {
    return null;
  }

  const [pertama] = payload;
  const titik = pertama?.payload;
  if (!titik) {
    return null;
  }

  const tandaBersih = titik.perubahanBersih > 0 ? "+" : "";

  return (
    <div className="rounded-2xl border border-white/90 bg-white/95 p-3.5 shadow-xl shadow-slate-900/10 backdrop-blur-md">
      <p className="text-xs font-bold text-[#1B1416]">
        {formatTanggalSedang(titik.tanggal)}
      </p>
      <div className="mt-2 space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-[#6E1F2F]" />
            Barang Masuk
          </span>
          <span className="font-semibold text-slate-900 tabular-nums">
            +{formatAngka(titik.barangMasuk)} unit
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-[#B87D4B]" />
            Barang Keluar
          </span>
          <span className="font-semibold text-slate-900 tabular-nums">
            -{formatAngka(titik.barangKeluar)} unit
          </span>
        </div>
        <div className="flex items-center justify-between gap-5 border-t border-slate-100 pt-1.5">
          <span className="text-slate-500">Selisih Bersih</span>
          <span className="font-bold text-[#1B1416] tabular-nums">
            {tandaBersih}
            {formatAngka(titik.perubahanBersih)} unit
          </span>
        </div>
      </div>
    </div>
  );
};

export const StockTrendChart = ({ data }: StockTrendChartProps) => {
  let totalMasuk = 0;
  let totalKeluar = 0;

  for (const titik of data) {
    totalMasuk += titik.barangMasuk;
    totalKeluar += titik.barangKeluar;
  }

  const intervalTick = data.length > 20 ? Math.floor(data.length / 7) : 0;

  return (
    <section
      aria-label="Grafik tren pergerakan stok harian"
      className="glass-card animate-card-in stagger-3 flex h-full flex-col p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#1B1416]">
            Tren Pergerakan Stok Harian
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Perbandingan unit barang masuk dan barang keluar per hari
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-full bg-[#F6EBEE] px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-[#6E1F2F]" />
            <span className="text-slate-600">Masuk</span>
            <span className="font-bold text-[#1B1416] tabular-nums">
              {formatAngka(totalMasuk)}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-[#EDE6DD]/90 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-[#B87D4B]" />
            <span className="text-slate-600">Keluar</span>
            <span className="font-bold text-[#1B1416] tabular-nums">
              {formatAngka(totalKeluar)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 h-[290px] w-full min-w-0">
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart data={data} margin={CHART_MARGIN}>
            <defs>
              <linearGradient id="gradBarangMasuk" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#6E1F2F" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#6E1F2F" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="gradBarangKeluar" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#B87D4B" stopOpacity={0.24} />
                <stop offset="95%" stopColor="#B87D4B" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#E6DDD3"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="labelTanggal"
              interval={intervalTick}
              tick={AXIS_TICK}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={AXIS_TICK}
              tickLine={false}
            />
            <Tooltip content={<CustomTrendTooltip />} />
            <Area
              activeDot={ACTIVE_DOT_IN}
              dataKey="barangMasuk"
              fill="url(#gradBarangMasuk)"
              isAnimationActive={false}
              name="Barang Masuk"
              stroke="#6E1F2F"
              strokeWidth={2.4}
              type="monotone"
            />
            <Area
              activeDot={ACTIVE_DOT_OUT}
              dataKey="barangKeluar"
              fill="url(#gradBarangKeluar)"
              isAnimationActive={false}
              name="Barang Keluar"
              stroke="#B87D4B"
              strokeWidth={2.2}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
