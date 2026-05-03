import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  RadialBarChart, RadialBar,
} from "recharts";
import { motion } from "framer-motion";
import {
  Target, TrendingUp, TrendingDown, Package, DollarSign, ShoppingBag,
  Star, Mail, MessageSquare, RefreshCw, AlertTriangle, CheckCircle2,
  ArrowUp, ArrowDown, Minus,
} from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");
const fmtK = (n: number) => n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(0)}K` : String(n);

const ICON_MAP: Record<string, React.ElementType> = {
  revenue: DollarSign,
  orders: ShoppingBag,
  products: Package,
  rating: Star,
  newsletter: Mail,
  reviews: MessageSquare,
};

function GrowthBadge({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span className="text-[8px] text-white/20 font-mono">—</span>;
  const up = value >= 0;
  return (
    <span className={`flex items-center gap-0.5 text-[9px] font-mono font-black ${up ? "text-emerald-400" : "text-red-400"}`}>
      {up ? <ArrowUp className="h-2.5 w-2.5" /> : <ArrowDown className="h-2.5 w-2.5" />}
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

function ProgressBar({ progress, color, animated = true }: { progress: number; color: string; animated?: boolean }) {
  return (
    <div className="relative h-1.5 bg-white/5 overflow-hidden" style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
      <motion.div
        className="absolute inset-y-0 left-0"
        style={{ background: `linear-gradient(90deg, ${color}60, ${color})` }}
        initial={animated ? { width: 0 } : { width: `${progress}%` }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
      />
    </div>
  );
}

function KpiCard({ kpi, monthProgress }: { kpi: any; monthProgress: number }) {
  const Icon = ICON_MAP[kpi.icon] ?? Target;
  const isGood = kpi.inverse
    ? kpi.actual === 0
    : kpi.progress >= 80;
  const isWarning = kpi.inverse
    ? kpi.actual > 0 && kpi.actual <= 5
    : kpi.progress >= 50 && kpi.progress < 80;

  const statusColor = isGood ? "#00ff41" : isWarning ? "#f59e0b" : "#ef4444";
  const StatusIcon = isGood ? CheckCircle2 : isWarning ? Minus : AlertTriangle;

  const actualDisplay = kpi.unit === "₺" ? `${fmtK(kpi.actual)} ₺` :
    kpi.unit === "★" ? `${kpi.actual} ★` : `${fmt(kpi.actual)} ${kpi.unit}`;
  const targetDisplay = kpi.unit === "₺" ? `${fmtK(kpi.target)} ₺` :
    kpi.unit === "★" ? `${kpi.target} ★` : `${fmt(kpi.target)} ${kpi.unit}`;

  const projectedDisplay = kpi.projected && kpi.unit === "₺" ? `${fmtK(kpi.projected)} ₺` :
    kpi.projected ? `${fmt(kpi.projected)} ${kpi.unit}` : null;

  return (
    <div className="relative p-4 border bg-[#0d0d0d] overflow-hidden group transition-all hover:border-white/15"
      style={{ clipPath: clip(12), borderColor: isGood ? "rgba(0,255,65,0.15)" : isWarning ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.1)" }}>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: `radial-gradient(ellipse at 0% 0%, ${kpi.color}08, transparent 60%)` }} />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 border border-white/8" style={{ background: `${kpi.color}12`, clipPath: clip(5) }}>
            <Icon className="h-3.5 w-3.5" style={{ color: kpi.color }} />
          </div>
          <div>
            <div className="text-[8px] text-white/30 uppercase tracking-widest font-mono">{kpi.label}</div>
            {kpi.growth !== null && kpi.growth !== undefined && (
              <GrowthBadge value={kpi.growth} />
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <StatusIcon className="h-3.5 w-3.5" style={{ color: statusColor }} />
          <span className="text-[8px] font-mono font-black" style={{ color: statusColor }}>{kpi.progress}%</span>
        </div>
      </div>

      <div className="mb-3">
        <div className="font-mono font-black text-2xl mb-0.5" style={{ color: kpi.color, textShadow: `0 0 12px ${kpi.color}30` }}>
          {actualDisplay}
        </div>
        <div className="flex items-center justify-between text-[8px] font-mono text-white/25">
          <span>Hedef: <span className="text-white/40">{targetDisplay}</span></span>
          {projectedDisplay && !kpi.inverse && (
            <span className="text-amber-400/60">Projeksiyon: {projectedDisplay}</span>
          )}
        </div>
      </div>

      <ProgressBar progress={kpi.progress} color={kpi.color} />

      {!kpi.inverse && monthProgress > 0 && (
        <div className="relative h-0.5 bg-transparent mt-0.5" style={{ position: "relative" }}>
          <div className="absolute top-0 h-2 w-0.5 bg-white/20"
            style={{ left: `${monthProgress}%`, transform: "translateX(-50%) translateY(-50%)" }} />
        </div>
      )}

      {kpi.totalReviews !== undefined && (
        <div className="text-[8px] text-white/20 font-mono mt-1">Toplam {kpi.totalReviews} yorum</div>
      )}
    </div>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d0d0d] border border-white/10 px-3 py-2 text-[10px] font-mono" style={{ clipPath: clip(6) }}>
      <div className="text-white/40 mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color ?? p.fill }}>{p.name ?? p.dataKey}: <span className="text-white">{typeof p.value === "number" && p.value > 100 ? `${fmt(p.value)}` : p.value}</span></div>
      ))}
    </div>
  );
}

const CAT_COLORS = ["#00ff41", "#3b82f6", "#f59e0b", "#ec4899", "#a78bfa", "#06b6d4", "#84cc16", "#ef4444"];

export function KpiReportTab({ toast, token }: { toast: any; token: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/admin/kpi-report`, {
        headers: { "X-Admin-Token": token },
      });
      if (r.ok) setData(await r.json());
      else throw new Error("API error");
    } catch {
      toast({ title: "KPI raporu yüklenemedi", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  if (!data) {
    return <div className="py-16 text-center text-white/20 font-mono">KPI verisi yüklenemedi.</div>;
  }

  const allGreen = data.kpis.every((k: any) => k.progress >= 80);
  const overallScore = Math.round(data.kpis.reduce((s: number, k: any) => s + k.progress, 0) / data.kpis.length);

  const radialData = [{ name: "Skor", value: overallScore, fill: overallScore >= 80 ? "#00ff41" : overallScore >= 50 ? "#f59e0b" : "#ef4444" }];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// PERFORMANS İZLEME</div>
          <h1 className="font-black text-2xl tracking-wider mt-0.5">KPI RAPORU</h1>
          <div className="text-[9px] text-white/25 font-mono mt-0.5">
            {data.period.month} · Ayın %{data.period.monthProgress}'inde ({data.period.dayOfMonth}/{data.period.daysInMonth})
          </div>
        </div>
        <div className="flex items-center gap-3">
          {allGreen && (
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono font-black text-emerald-400 border border-emerald-400/30 bg-emerald-400/8"
              style={{ clipPath: clip(6) }}>
              <CheckCircle2 className="h-3 w-3" />
              TÜM KPI'LAR HEDEFİNDE
            </motion.div>
          )}
          <button onClick={load}
            className="p-1.5 text-white/30 hover:text-primary border border-white/8 transition-colors"
            style={{ clipPath: clip(5) }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-3 border border-white/8 bg-[#0d0d0d] p-4 flex flex-col items-center justify-center" style={{ clipPath: clip(12) }}>
          <div className="text-[8px] text-white/30 uppercase tracking-widest mb-2 font-mono">/// GENEL SKOR</div>
          <RadialBarChart width={120} height={120} cx={60} cy={60} innerRadius={40} outerRadius={55} barSize={10} data={radialData} startAngle={90} endAngle={-270}>
            <RadialBar dataKey="value" cornerRadius={5} background={{ fill: "rgba(255,255,255,0.04)" }} />
          </RadialBarChart>
          <div className="font-black text-3xl font-mono -mt-2" style={{ color: radialData[0].fill, textShadow: `0 0 16px ${radialData[0].fill}40` }}>
            {overallScore}%
          </div>
          <div className="text-[8px] text-white/25 font-mono mt-1">
            {overallScore >= 80 ? "🟢 Mükemmel" : overallScore >= 50 ? "🟡 Geliştirilmeli" : "🔴 Acil Aksiyon"}
          </div>
        </div>

        <div className="col-span-9 grid grid-cols-2 gap-3">
          <div className="border border-white/8 bg-[#0d0d0d] p-4" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] text-white/30 uppercase tracking-widest mb-2">/// GEÇTİĞİMİZ AY</div>
            <div className="grid grid-cols-2 gap-3 text-[10px] font-mono">
              <div>
                <div className="text-[8px] text-white/25">Gelir</div>
                <div className="font-black text-emerald-400">{fmtK(data.lastMonth.revenue)} ₺</div>
              </div>
              <div>
                <div className="text-[8px] text-white/25">Sipariş</div>
                <div className="font-black text-blue-400">{data.lastMonth.orders}</div>
              </div>
            </div>
          </div>
          <div className="border border-white/8 bg-[#0d0d0d] p-4" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] text-white/30 uppercase tracking-widest mb-2">/// STOK SAĞLIĞI</div>
            <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono">
              {[
                ["Aktif Stok", data.stockHealth.active, "#00ff41"],
                ["Düşük Stok", data.stockHealth.lowStock, "#f59e0b"],
                ["Tükendi", data.stockHealth.outOfStock, "#ef4444"],
                ["Yeni Ürün", data.stockHealth.newArrivals, "#3b82f6"],
              ].map(([label, val, color]) => (
                <div key={String(label)} className="flex justify-between py-0.5 border-b border-white/4">
                  <span className="text-white/30">{label}</span>
                  <span className="font-black" style={{ color: String(color) }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {data.kpis.map((kpi: any) => (
          <KpiCard key={kpi.key} kpi={kpi} monthProgress={data.period.monthProgress} />
        ))}
      </div>

      <div className="border border-white/8 bg-[#0d0d0d] p-5" style={{ clipPath: clip(12) }}>
        <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// KATEGORİ BAZLI STOK DEĞERİ</div>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.topCategories} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 8 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 8 }} axisLine={false} tickLine={false}
                tickFormatter={v => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v)} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" name="Stok Değeri (₺)" radius={[2, 2, 0, 0]}>
                {data.topCategories.map((_: any, i: number) => (
                  <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="border border-white/8 bg-[#0d0d0d] p-5" style={{ clipPath: clip(12) }}>
        <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// KPI ÖZET TABLOSU</div>
        <table className="w-full text-[10px] font-mono">
          <thead>
            <tr className="border-b border-white/6">
              {["KPI", "Hedef", "Gerçekleşen", "İlerleme", "Durum"].map(h => (
                <th key={h} className="text-left py-2 px-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.kpis.map((kpi: any) => {
              const good = kpi.progress >= 80;
              const warn = kpi.progress >= 50 && kpi.progress < 80;
              const color = good ? "#00ff41" : warn ? "#f59e0b" : "#ef4444";
              const statusLabel = good ? "✓ Hedefte" : warn ? "⚠ Geliştirilmeli" : "✗ Kritik";
              const actualDisplay = kpi.unit === "₺" ? `${fmtK(kpi.actual)} ₺` :
                kpi.unit === "★" ? `${kpi.actual} ★` : `${fmt(kpi.actual)} ${kpi.unit}`;
              const targetDisplay = kpi.unit === "₺" ? `${fmtK(kpi.target)} ₺` :
                kpi.unit === "★" ? `${kpi.target} ★` : `${fmt(kpi.target)} ${kpi.unit}`;
              return (
                <tr key={kpi.key} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                  <td className="py-2.5 px-3 font-black text-white/70">{kpi.label}</td>
                  <td className="py-2.5 px-3 text-white/35">{targetDisplay}</td>
                  <td className="py-2.5 px-3 font-black" style={{ color }}>{actualDisplay}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-white/5">
                        <div className="h-full transition-all" style={{ width: `${kpi.progress}%`, background: color }} />
                      </div>
                      <span className="font-black text-[9px]" style={{ color }}>{kpi.progress}%</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="text-[8px] font-black px-1.5 py-0.5 uppercase" style={{
                      background: `${color}15`, border: `1px solid ${color}30`, color,
                      clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))"
                    }}>{statusLabel}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
