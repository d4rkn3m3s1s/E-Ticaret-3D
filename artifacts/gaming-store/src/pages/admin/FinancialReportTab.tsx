import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";
import {
  DollarSign, ShoppingBag, TrendingUp, CreditCard, MapPin, RefreshCw,
  FileDown, Package, Activity, Percent,
} from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");
const fmtK = (n: number) => n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(0)}K` : String(n);

const COLORS = ["#00ff41", "#f59e0b", "#3b82f6", "#a78bfa", "#ec4899", "#06b6d4", "#84cc16", "#ef4444"];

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

export function FinancialReportTab({ toast, token, onExport }: { toast: any; token: string; onExport: (t: string) => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/admin/financial-report`, { headers: { "X-Admin-Token": token } });
      if (r.ok) setData(await r.json());
    } catch { toast({ title: "Rapor yüklenemedi", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;
  if (!data) return <div className="py-16 text-center text-white/20 font-mono">Finansal veri yüklenemedi.</div>;

  const paymentData = (data.byPayment ?? []).map((p: any, i: number) => ({ ...p, fill: COLORS[i % COLORS.length] }));
  const cityData = (data.topCities ?? []).slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// FİNANSAL</div>
          <h1 className="font-black text-2xl tracking-wider mt-0.5">FİNANSAL RAPOR</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onExport("orders")} className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono font-black text-white/30 hover:text-primary border border-white/8 hover:border-primary/30 transition-all" style={{ clipPath: clip(4) }}>
            <FileDown className="h-3 w-3" /> Sipariş CSV
          </button>
          <button onClick={load} className="p-2 text-white/30 hover:text-primary border border-white/8 transition-colors" style={{ clipPath: clip(4) }}>
            <RefreshCw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: DollarSign, label: "Toplam Ciro", value: `${fmtK(data.summary.totalRevenue)} ₺`, color: "#00ff41" },
          { icon: ShoppingBag, label: "Toplam Sipariş", value: data.summary.totalOrders, color: "#3b82f6" },
          { icon: Activity, label: "Ort. Sipariş", value: `${fmt(data.summary.avgOrder)} ₺`, color: "#f59e0b" },
          { icon: Percent, label: "Aktif Kupon", value: data.activeCoupons, color: "#a78bfa" },
        ].map(k => (
          <div key={k.label} className="p-4 border border-white/8 bg-[#0a0a0a]" style={{ clipPath: clip(8) }}>
            <div className="flex items-center gap-2 mb-2">
              <k.icon className="h-3.5 w-3.5" style={{ color: k.color }} />
              <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">{k.label}</span>
            </div>
            <div className="font-black text-xl" style={{ color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Status breakdown */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: "Teslim Edildi", key: "delivered", color: "#00ff41" },
          { label: "İşlemde", key: "processing", color: "#3b82f6" },
          { label: "Kargoda", key: "shipped", color: "#a78bfa" },
          { label: "Beklemede", key: "pending", color: "#f59e0b" },
          { label: "İptal", key: "cancelled", color: "#ef4444" },
        ].map(({ label, key, color }) => {
          const s = data.byStatus?.[key] ?? { count: 0, revenue: 0 };
          const pct = data.summary.totalOrders ? Math.round(s.count / data.summary.totalOrders * 100) : 0;
          return (
            <div key={key} className="p-4 border border-white/8" style={{ clipPath: clip(8) }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-mono text-white/40 uppercase truncate">{label}</span>
                <span className="text-[9px] font-mono font-black shrink-0" style={{ color }}>{pct}%</span>
              </div>
              <div className="font-black text-2xl" style={{ color }}>{s.count}</div>
              <div className="text-[9px] text-white/30 mt-1">{fmtK(s.revenue)} ₺</div>
              <div className="mt-2 h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(2) }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} className="h-full" style={{ background: color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment method + City charts */}
      <div className="grid grid-cols-2 gap-4">
        <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
          <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// ÖDEME YÖNTEMİ</div>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={paymentData} dataKey="revenue" cx="50%" cy="50%" outerRadius={60} innerRadius={35}>
                  {paymentData.map((p: any, i: number) => <Cell key={i} fill={p.fill} fillOpacity={0.8} />)}
                </Pie>
                <Tooltip formatter={(v: any) => [`${fmtK(v)} ₺`]} contentStyle={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.1)", fontSize: 9 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {paymentData.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-[9px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
                    <span className="text-white/50">{p.method}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-white/70">{p.count}</div>
                    <div className="text-white/25">{fmtK(p.revenue)} ₺</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
          <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// ŞEHİR BAZINDA GELİR</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={cityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={fmtK} />
              <YAxis type="category" dataKey="city" tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 9 }} axisLine={false} tickLine={false} width={60} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="revenue" name="Gelir" fill="rgba(0,255,65,0.6)" radius={[0, 2, 2, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Coupon stats */}
      <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
        <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// KUPON KULLANIMI</div>
        <div className="flex items-center gap-8">
          <div>
            <div className="text-[9px] text-white/30 mb-1">Toplam Kullanım</div>
            <div className="font-black text-3xl text-primary">{fmt(data.couponsUsed)}</div>
          </div>
          <div>
            <div className="text-[9px] text-white/30 mb-1">Aktif Kuponlar</div>
            <div className="font-black text-3xl text-amber-400">{data.activeCoupons}</div>
          </div>
          <div className="flex-1 p-3 border border-primary/15 bg-primary/4" style={{ clipPath: clip(6) }}>
            <div className="text-[9px] font-mono text-primary/60">
              Kuponlar toplam sipariş sayısının <span className="font-black text-primary">
                {data.summary.totalOrders ? Math.round(data.couponsUsed / data.summary.totalOrders * 100) : 0}%
              </span>'inde kullanıldı.
              Aktif kupon sayısı <span className="font-black text-amber-400">{data.activeCoupons}</span>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
