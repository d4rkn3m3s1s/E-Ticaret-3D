import { useState, useEffect, useCallback } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { motion } from "framer-motion";
import {
  TrendingUp, DollarSign, ShoppingBag, Activity, Users, Package,
  RefreshCw, FileDown, BarChart3, PieChart as PieIcon, Award, Zap,
} from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");
const fmtK = (n: number) => n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(0)}K` : String(n);

const PIE_COLORS = ["#00ff41", "#f59e0b", "#3b82f6", "#a78bfa", "#ec4899", "#06b6d4", "#84cc16", "#ef4444", "#14b8a6", "#fb923c"];

function StatCard({ icon: Icon, label, value, sub, color = "#00ff41", trend, trendVal }: any) {
  return (
    <div className="relative p-4 border border-white/8 bg-[#0d0d0d] overflow-hidden group" style={{ clipPath: clip(10) }}>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: `radial-gradient(ellipse at 0% 0%, ${color}10, transparent 60%)` }} />
      <div className="flex items-start justify-between mb-2">
        <div className="p-1.5 border border-white/8" style={{ background: `${color}12` }}>
          <Icon className="h-3.5 w-3.5" style={{ color }} />
        </div>
        {trend && trendVal && (
          <div className={`flex items-center gap-0.5 text-[9px] font-mono ${trend === "up" ? "text-emerald-400" : "text-red-400"}`}>
            {trend === "up" ? "↑" : "↓"}{trendVal}
          </div>
        )}
      </div>
      <div className="font-mono font-black text-2xl" style={{ color }}>{value}</div>
      {sub && <div className="text-[9px] text-white/25 mt-0.5 font-mono">{sub}</div>}
      <div className="absolute bottom-0 right-0 text-[7px] font-mono text-white/10 uppercase tracking-widest px-2 pb-1">{label}</div>
    </div>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d0d0d] border border-white/10 px-3 py-2 text-[10px] font-mono" style={{ clipPath: clip(6) }}>
      <div className="text-white/40 mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color }}>{p.name}: <span className="text-white">{typeof p.value === "number" && p.value > 100 ? `${fmtK(p.value)} ₺` : p.value}</span></div>
      ))}
    </div>
  );
}

export function AnalyticsTab({ toast, token, onExport }: { toast: any; token: string; onExport: (t: string) => void }) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<"daily" | "weekly">("daily");
  const [chartType, setChartType] = useState<"area" | "bar" | "line">("area");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/admin/analytics`, { headers: { "X-Admin-Token": token } });
      if (r.ok) setAnalytics(await r.json());
    } catch { toast({ title: "Analitik yüklenemedi", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;
  if (!analytics) return <div className="py-16 text-center text-white/20 font-mono">Analitik verisi yüklenemedi.</div>;

  const chartData = range === "daily" ? analytics.dailyRevenue : analytics.weeklyRevenue;
  const xKey = range === "daily" ? "label" : "week";

  const renderChart = () => {
    const common = { data: chartData };
    const axis = (
      <>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey={xKey} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={fmtK} />
        <Tooltip content={<ChartTooltip />} />
      </>
    );
    if (chartType === "area") return (
      <AreaChart {...common}>
        <defs><linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00ff41" stopOpacity={0.3} /><stop offset="95%" stopColor="#00ff41" stopOpacity={0} /></linearGradient></defs>
        {axis}
        <Area type="monotone" dataKey="revenue" name="Gelir (₺)" stroke="#00ff41" strokeWidth={2} fill="url(#revGrad)" dot={false} />
      </AreaChart>
    );
    if (chartType === "bar") return (
      <BarChart {...common}>{axis}<Bar dataKey="revenue" name="Gelir (₺)" fill="rgba(0,255,65,0.7)" radius={[2, 2, 0, 0]} /></BarChart>
    );
    return (
      <LineChart {...common}>{axis}<Line type="monotone" dataKey="revenue" name="Gelir (₺)" stroke="#00ff41" strokeWidth={2} dot={false} /></LineChart>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// VERİ ANALİZİ</div>
          <h1 className="font-black text-2xl tracking-wider mt-0.5">ANALİTİK</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["area", "bar", "line"] as const).map(t => (
            <button key={t} onClick={() => setChartType(t)} className="p-1.5 text-[9px] font-mono transition-all border" style={{ clipPath: clip(4), background: chartType === t ? "rgba(0,255,65,0.12)" : "transparent", borderColor: chartType === t ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.08)", color: chartType === t ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
              <BarChart3 className="h-3 w-3" />
            </button>
          ))}
          {(["daily", "weekly"] as const).map(r => (
            <button key={r} onClick={() => setRange(r)} className="px-3 py-1.5 text-[9px] font-black uppercase tracking-widest transition-all" style={{ clipPath: clip(4), background: range === r ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${range === r ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`, color: range === r ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
              {r === "daily" ? "Günlük" : "Haftalık"}
            </button>
          ))}
          <button onClick={load} className="p-1.5 text-white/30 hover:text-primary border border-white/8 transition-colors" style={{ clipPath: clip(4) }}>
            <RefreshCw className="h-3 w-3" />
          </button>
          <button onClick={() => onExport("orders")} className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono font-black text-white/30 hover:text-primary border border-white/8 hover:border-primary/30 transition-all" style={{ clipPath: clip(4) }}>
            <FileDown className="h-3 w-3" /> Rapor
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={DollarSign} label="30 Günlük Gelir" value={`${fmtK(analytics.summary.totalRevenue30d)} ₺`} sub="son 30 gün" trend="up" trendVal={`+${analytics.summary.revenueGrowth}%`} />
        <StatCard icon={ShoppingBag} label="Toplam Sipariş" value={analytics.summary.totalOrders30d} sub="son 30 gün" color="#3b82f6" />
        <StatCard icon={DollarSign} label="Ort. Sipariş" value={`${fmt(analytics.summary.avgOrderValue)} ₺`} color="#f59e0b" />
        <StatCard icon={Activity} label="Dönüşüm" value={`%${analytics.summary.conversionRate}`} color="#a78bfa" />
      </div>

      {/* Summary strip */}
      <div className="flex items-center gap-3 p-3 border border-primary/10 bg-primary/3" style={{ clipPath: clip(8) }}>
        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shrink-0" />
        <span className="text-[9px] font-mono text-primary/60">
          Son 30 günde <span className="font-black text-primary">{analytics.summary.totalOrders30d}</span> sipariş —{" "}
          toplam <span className="font-black text-primary">{fmtK(analytics.summary.totalRevenue30d)} ₺</span> gelir —{" "}
          büyüme <span className="font-black" style={{ color: analytics.summary.revenueGrowth >= 0 ? "#00ff41" : "#ef4444" }}>
            {analytics.summary.revenueGrowth >= 0 ? "+" : ""}{analytics.summary.revenueGrowth}%
          </span>
        </span>
      </div>

      {/* Quick metrics row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Büyüme", value: analytics.summary.revenueGrowth, suffix: "%", color: analytics.summary.revenueGrowth >= 0 ? "#00ff41" : "#ef4444" },
          { label: "Ort. Sepet", value: Math.round(analytics.summary.avgOrderValue / 1000), suffix: "K ₺", color: "#f59e0b" },
          { label: "Sipariş/Gün", value: Math.round(analytics.summary.totalOrders30d / 30), suffix: "", color: "#3b82f6" },
        ].map(({ label, value, suffix, color }) => (
          <div key={label} className="flex items-center justify-between p-3 border border-white/6" style={{ clipPath: clip(6) }}>
            <span className="text-[9px] text-white/30 font-mono">{label}</span>
            <span className="font-black text-sm font-mono" style={{ color }}>{value}{suffix}</span>
          </div>
        ))}
      </div>

      {/* Main revenue chart */}
      <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
        <div className="flex items-center justify-between mb-4">
          <div className="text-[8px] text-white/30 uppercase tracking-widest">/// GELİR GRAFİĞİ</div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-[8px] font-mono text-primary/50">
              <div className="w-3 h-0.5 bg-primary" />
              Gelir
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          {renderChart()}
        </ResponsiveContainer>
      </div>

      {/* Orders + Visitors chart */}
      <div className="grid grid-cols-2 gap-4">
        <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
          <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// SİPARİŞ SAYISI</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData.slice(-14)}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey={xKey} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="orders" name="Sipariş" fill="rgba(59,130,246,0.7)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
          <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// ZİYARETÇİ / SİPARİŞ</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={analytics.dailyRevenue.slice(-14)}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="label" tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="visitors" name="Ziyaretçi" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
              <Line type="monotone" dataKey="orders" name="Sipariş" stroke="#00ff41" strokeWidth={1.5} dot={false} />
              <Legend formatter={v => <span style={{ fontSize: 8, color: "rgba(255,255,255,0.3)" }}>{v}</span>} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Brand + Category charts */}
      <div className="grid grid-cols-2 gap-4">
        <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
          <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// MARKA PERFORMANSI</div>
          <div className="space-y-2">
            {(analytics.brandStats ?? []).slice(0, 10).map((b: any, i: number) => {
              const maxRev = Math.max(...(analytics.brandStats ?? []).map((x: any) => x.estimatedRevenue));
              const pct = (b.estimatedRevenue / maxRev) * 100;
              return (
                <div key={b.brand} className="flex items-center gap-2">
                  <div className="w-16 text-[8px] font-mono text-white/40 truncate">{b.brand}</div>
                  <div className="flex-1 h-4 bg-white/4 relative overflow-hidden" style={{ clipPath: clip(2) }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                      className="h-full"
                      style={{ background: PIE_COLORS[i % PIE_COLORS.length] + "80" }}
                    />
                    <div className="absolute inset-0 flex items-center px-2">
                      <span className="text-[7px] font-mono text-white/50">{fmtK(b.estimatedRevenue)} ₺ ({b.productCount}p)</span>
                    </div>
                  </div>
                  <span className="text-[8px] font-mono text-white/30 w-8 text-right">{b.avgRating}★</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
          <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// KATEGORİ DAĞILIMI</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={analytics.categoryRevenue ?? []} dataKey="stockValue" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                {(analytics.categoryRevenue ?? []).map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} fillOpacity={0.8} />)}
              </Pie>
              <Tooltip formatter={(v: any) => [`${fmtK(v)} ₺`, "Stok Değeri"]} contentStyle={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0, fontSize: 9 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1 mt-2">
            {(analytics.categoryRevenue ?? []).map((c: any, i: number) => (
              <div key={c.name} className="flex items-center gap-1.5 text-[8px] font-mono">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-white/30 truncate">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top brand table */}
      <div className="border border-white/6" style={{ clipPath: clip(10) }}>
        <div className="px-4 py-3 border-b border-white/6">
          <div className="text-[8px] text-white/30 uppercase tracking-widest">/// MARKA DETAY RAPORU</div>
        </div>
        <table className="w-full text-[10px] font-mono">
          <thead>
            <tr className="border-b border-white/6 bg-white/2">
              {["#", "Marka", "Ürün Sayısı", "Ort. Fiyat", "Toplam Stok", "Ort. Puan", "Tahmini Ciro"].map(h => (
                <th key={h} className="text-left px-4 py-2.5 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(analytics.brandStats ?? []).map((b: any, i: number) => (
              <tr key={b.brand} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                <td className="px-4 py-2 text-white/20">{i + 1}</td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-white/70 font-black">{b.brand}</span>
                  </div>
                </td>
                <td className="px-4 py-2 text-white/50">{b.productCount}</td>
                <td className="px-4 py-2 text-white/50">{fmt(Math.round(b.avgPrice))} ₺</td>
                <td className="px-4 py-2 text-white/50">{fmt(b.totalStock)}</td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-1">
                    <Award className="h-3 w-3 text-amber-400" />
                    <span className="text-amber-400 font-black">{Number(b.avgRating).toFixed(1)}</span>
                  </div>
                </td>
                <td className="px-4 py-2 text-primary font-black">{fmtK(b.estimatedRevenue)} ₺</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
