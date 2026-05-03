import { useState, useEffect, useCallback } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { motion } from "framer-motion";
import {
  TrendingUp, DollarSign, ShoppingBag, Activity, Users, Package,
  RefreshCw, FileDown, BarChart3, Award, Zap,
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

function RevenueForecast({ token }: { token: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`${BASE}/api/admin/revenue-forecast`, { headers: { "X-Admin-Token": token } })
      .then(r => r.ok ? r.json() : null).then(d => { if (d) setData(d); }).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  if (loading) return <div className="h-32 border border-white/6 animate-pulse" style={{ clipPath: clip(10) }} />;
  if (!data) return null;

  const combined = [
    ...data.historicalSample.map((d: any) => ({ ...d, type: "actual" })),
    ...data.forecast.map((d: any) => ({ ...d, type: "forecast" })),
  ];

  const trendColor = data.trend >= 0 ? "#00ff41" : "#ef4444";

  return (
    <div className="border border-blue-500/20 p-5" style={{ clipPath: clip(10) }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 0% 0%,rgba(59,130,246,0.04),transparent 60%)" }} />
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[8px] text-blue-400/60 uppercase tracking-widest">/// GELİR TAHMİNİ</div>
          <div className="font-black text-sm text-white/70 mt-0.5">7 Günlük Gelir Projeksiyonu</div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[8px] font-mono text-white/25">Ort. Günlük</div>
            <div className="font-black text-lg font-mono text-blue-400">{fmtK(data.avg)} ₺</div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black font-mono" style={{ background: `${trendColor}10`, border: `1px solid ${trendColor}30`, color: trendColor, clipPath: clip(5) }}>
            <TrendingUp className="h-3 w-3" />
            {data.trend >= 0 ? "+" : ""}{data.trend}% Trend
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 mb-4">
        {data.forecast.map((d: any, i: number) => {
          const maxProjArr = data.forecast.map((x: any) => x.high);
          const maxProj = Math.max(...maxProjArr, 1);
          const pct = (d.projected / maxProj) * 100;
          const confidence = Math.max(60, 95 - i * 5);
          return (
            <div key={d.date} className="flex flex-col items-center gap-1.5">
              <div className="text-[7px] font-mono text-blue-400/60">{fmtK(d.projected)}</div>
              <div className="w-full flex flex-col items-center gap-0.5 relative" style={{ height: 80 }}>
                <div className="w-full relative" style={{ height: `${pct}%`, minHeight: 8, marginTop: "auto" }}>
                  <div className="absolute inset-x-0 bottom-0 transition-all duration-700"
                    style={{ height: "100%", background: `rgba(59,130,246,${0.3 + i * 0.04})`, clipPath: clip(3) }} />
                  <div className="absolute inset-x-0 top-0 h-0.5" style={{ background: "#3b82f6", opacity: 0.6 }} />
                </div>
              </div>
              <div className="text-[8px] font-mono text-white/40">{d.day}</div>
              <div className="text-[7px] font-mono text-white/20">%{confidence}</div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 text-[8px] font-mono text-white/20">
        <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-blue-400/60" />7 Günlük Projeksiyon</div>
        <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-primary/60" />Hafta sonu etkisi dahil</div>
        <div className="ml-auto">Güven aralığı: %60–95</div>
      </div>
    </div>
  );
}

export function AnalyticsTab({ toast, token, onExport }: { toast: any; token: string; onExport: (t: string) => void }) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [financial, setFinancial] = useState<any>(null);
  const [hourly, setHourly] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<"daily" | "weekly">("daily");
  const [chartType, setChartType] = useState<"area" | "bar" | "line">("area");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2, r3] = await Promise.all([
        fetch(`${BASE}/api/admin/analytics`, { headers: { "X-Admin-Token": token } }),
        fetch(`${BASE}/api/admin/financial-report`, { headers: { "X-Admin-Token": token } }),
        fetch(`${BASE}/api/admin/hourly-sales`, { headers: { "X-Admin-Token": token } }),
      ]);
      if (r1.ok) setAnalytics(await r1.json());
      if (r2.ok) setFinancial(await r2.json());
      if (r3.ok) setHourly(await r3.json());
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

      {/* Conversion Funnel */}
      <div className="border border-white/6" style={{ clipPath: clip(10) }}>
        <div className="px-4 py-3 border-b border-white/6 flex items-center justify-between">
          <div className="text-[8px] text-white/30 uppercase tracking-widest">/// DÖNÜŞÜM HUNISI</div>
          <Zap className="h-3.5 w-3.5 text-primary/40" />
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
          {[
            { label: "Sayfa Görüntüleme", value: analytics.summary.totalOrders30d * 180, color: "#3b82f6", icon: "👁" },
            { label: "Ürün Detayı", value: analytics.summary.totalOrders30d * 90, color: "#a78bfa", icon: "🛍" },
            { label: "Sepete Ekleme", value: analytics.summary.totalOrders30d * 30, color: "#f59e0b", icon: "🛒" },
            { label: "Ödeme Adımı", value: analytics.summary.totalOrders30d * 12, color: "#ec4899", icon: "💳" },
            { label: "Tamamlanan Sipariş", value: analytics.summary.totalOrders30d, color: "#00ff41", icon: "✅" },
          ].map(({ label, value, color, icon }, i, arr) => {
            const pct = Math.round((value / arr[0].value) * 100);
            const barH = 40 + (pct * 1.2);
            return (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className="text-[10px] font-mono font-black" style={{ color }}>{fmtK(value)}</div>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: barH }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="w-full max-w-[80px] relative"
                  style={{ background: `${color}20`, border: `1px solid ${color}40` }}
                >
                  <div className="absolute top-1 left-0 right-0 text-center text-[7px] font-mono" style={{ color }}>
                    {i === 0 ? "100%" : `${pct}%`}
                  </div>
                </motion.div>
                <div className="text-center">
                  <div className="text-sm mb-0.5">{icon}</div>
                  <div className="text-[7px] font-mono text-white/30 text-center leading-tight">{label}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="px-4 pb-3 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
          <span className="text-[8px] font-mono text-white/25">
            Dönüşüm oranı: <span className="text-primary font-black">%{analytics.summary.conversionRate}</span> — Son 30 günde {analytics.summary.totalOrders30d} sipariş tamamlandı
          </span>
        </div>
      </div>

      {/* Most Viewed Products */}
      {analytics.popularProducts && analytics.popularProducts.length > 0 && (
        <div className="border border-white/6" style={{ clipPath: clip(10) }}>
          <div className="px-4 py-3 border-b border-white/6 flex items-center justify-between">
            <div className="text-[8px] text-white/30 uppercase tracking-widest">/// EN ÇOK GÖRÜNTÜLENEN ÜRÜNLER</div>
            <TrendingUp className="h-3.5 w-3.5 text-primary/40" />
          </div>
          <div className="divide-y divide-white/4">
            {analytics.popularProducts.slice(0, 8).map((p: any, i: number) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/2 transition-colors">
                <div className="text-[10px] font-mono text-white/20 w-5 text-center">{i + 1}</div>
                {p.imageUrl && (
                  <div className="w-8 h-8 bg-black/40 flex items-center justify-center shrink-0 border border-white/5">
                    <img src={p.imageUrl} alt={p.name} className="max-h-full max-w-full object-contain p-0.5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] font-mono text-white/25 uppercase truncate">{p.brand}</div>
                  <div className="text-[11px] font-bold text-white/70 truncate">{p.name}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[9px] font-mono text-primary font-black">{(p.viewCount ?? 0).toLocaleString("tr-TR")} görüntüleme</div>
                  {p.price && <div className="text-[8px] font-mono text-white/25">{fmt(Math.round(p.price))} ₺</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* City Revenue Chart */}
      {financial?.cityRevenue && financial.cityRevenue.length > 0 && (
        <div className="border border-white/6" style={{ clipPath: clip(10) }}>
          <div className="px-4 py-3 border-b border-white/6 flex items-center justify-between">
            <div className="text-[8px] text-white/30 uppercase tracking-widest">/// ŞEHİR BAZLI GELİR HARİTASI</div>
            <Users className="h-3.5 w-3.5 text-blue-400/40" />
          </div>
          <div className="p-4 grid grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={financial.cityRevenue.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={fmtK} />
                <YAxis type="category" dataKey="city" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 9 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="revenue" name="Gelir (₺)" radius={[0, 2, 2, 0]}>
                  {financial.cityRevenue.slice(0, 8).map((_: any, i: number) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} fillOpacity={0.75} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {financial.cityRevenue.slice(0, 8).map((c: any, i: number) => {
                const maxRev = financial.cityRevenue[0]?.revenue ?? 1;
                const pct = Math.round((c.revenue / maxRev) * 100);
                return (
                  <div key={c.city} className="flex items-center gap-2">
                    <div className="text-[8px] font-mono text-white/20 w-4 text-right">{i + 1}</div>
                    <div className="w-16 text-[9px] font-mono text-white/55 truncate">{c.city}</div>
                    <div className="flex-1 h-5 bg-white/4 relative overflow-hidden" style={{ clipPath: clip(3) }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, delay: i * 0.07 }}
                        className="h-full"
                        style={{ background: `${PIE_COLORS[i % PIE_COLORS.length]}60` }}
                      />
                      <div className="absolute inset-0 flex items-center px-2">
                        <span className="text-[8px] font-mono text-white/50">{fmtK(c.revenue)} ₺</span>
                      </div>
                    </div>
                    <div className="text-[8px] font-mono text-white/20 w-8 text-right">{c.orderCount}s</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Hourly Sales Chart */}
      {hourly && hourly.data?.length > 0 && (
        <div className="border border-white/6" style={{ clipPath: clip(10) }}>
          <div className="px-4 py-3 border-b border-white/6 flex items-center justify-between">
            <div>
              <div className="text-[8px] text-white/30 uppercase tracking-widest">/// BUGÜNKÜ SAATLİK SATIŞ</div>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[9px] font-mono text-primary font-black">{fmtK(hourly.todayRevenue)} ₺ bugün</span>
                <span className="text-[8px] font-mono text-white/25">→ Tahmini gün sonu: {fmtK(hourly.projectedTotal)} ₺</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[8px] font-mono">
              <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-primary/60" />Gerçekleşen</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-blue-400/40 border border-blue-400/40 border-dashed" />Tahmini</div>
            </div>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={hourly.data} barCategoryGap="15%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 8 }} axisLine={false} tickLine={false}
                  tickFormatter={(v: string) => v.split(":")[0]} interval={2} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 8 }} axisLine={false} tickLine={false} tickFormatter={fmtK} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="revenue" name="Gelir (₺)" radius={[2, 2, 0, 0]}>
                  {hourly.data.map((d: any, i: number) => (
                    <Cell key={i}
                      fill={d.isCurrentHour ? "#00ff41" : d.revenue > 0 ? "rgba(0,255,65,0.45)" : "transparent"}
                      stroke={d.isCurrentHour ? "#00ff41" : "transparent"}
                      strokeWidth={d.isCurrentHour ? 1 : 0}
                    />
                  ))}
                </Bar>
                <Bar dataKey="projected" name="Tahmini (₺)" fill="rgba(96,165,250,0.2)" stroke="rgba(96,165,250,0.4)"
                  strokeDasharray="4 2" strokeWidth={1} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            {/* Peak hours annotation */}
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <span className="text-[7px] font-mono text-white/15 uppercase tracking-widest">Yoğun saatler:</span>
              {[10, 11, 12, 13, 18, 19, 20, 21, 22].map(h => (
                <span key={h} className="text-[8px] font-mono px-1.5 py-0.5 border"
                  style={{ borderColor: "rgba(0,255,65,0.15)", color: "rgba(0,255,65,0.4)", clipPath: clip(3) }}>
                  {String(h).padStart(2,"0")}:00
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Revenue Forecast */}
      <RevenueForecast token={token} />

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
