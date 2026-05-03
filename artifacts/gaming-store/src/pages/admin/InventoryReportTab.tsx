import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";
import {
  Boxes, AlertTriangle, Ban, Download, RefreshCw, Package, TrendingDown,
  DollarSign, BarChart3,
} from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");
const fmtK = (n: number) => n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(0)}K` : String(n);

const COLORS = ["#00ff41", "#f59e0b", "#3b82f6", "#a78bfa", "#ec4899", "#06b6d4", "#84cc16", "#ef4444", "#14b8a6", "#fb923c"];

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d0d0d] border border-white/10 px-3 py-2 text-[10px] font-mono" style={{ clipPath: clip(6) }}>
      <div className="text-white/40 mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color }}>{p.name}: <span className="text-white">{typeof p.value === "number" && p.value > 1000 ? `${fmtK(p.value)} ₺` : fmt(p.value)}</span></div>
      ))}
    </div>
  );
}

export function InventoryReportTab({ toast, token }: { toast: any; token: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"brand" | "category">("brand");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/admin/inventory/report`, { headers: { "X-Admin-Token": token } });
      if (r.ok) setData(await r.json());
    } catch { toast({ title: "Rapor yüklenemedi", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const exportCSV = () => {
    if (!data) return;
    const rows = (data.lowStockProducts ?? []).map((p: any) =>
      `"${p.id}","${p.name}","${p.brand}","${p.categoryName ?? ""}","${p.stock}","${p.price}"`
    );
    const csv = `"ID","Ürün","Marka","Kategori","Stok","Fiyat"\n${rows.join("\n")}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `envanter-rapor-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;
  if (!data) return <div className="py-16 text-center text-white/20 font-mono">Rapor yüklenemedi.</div>;

  const chartData = view === "brand"
    ? (data.byBrand ?? []).slice(0, 12).map((b: any, i: number) => ({ name: b.brand, value: b.value, stock: b.stock, fill: COLORS[i % COLORS.length] }))
    : (data.byCategory ?? []).map((c: any, i: number) => ({ name: c.category, value: c.value, stock: c.stock, fill: COLORS[i % COLORS.length] }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// ENVANTER</div>
          <h1 className="font-black text-2xl tracking-wider mt-0.5">ENVANTER RAPORU</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono font-black text-white/30 hover:text-primary border border-white/8 hover:border-primary/30 transition-all" style={{ clipPath: clip(4) }}>
            <Download className="h-3 w-3" /> Kritik Stok CSV
          </button>
          <button onClick={load} className="p-2 text-white/30 hover:text-primary border border-white/8 transition-colors" style={{ clipPath: clip(4) }}>
            <RefreshCw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Package, label: "Toplam Ürün", value: data.summary.totalProducts, color: "#00ff41" },
          { icon: Boxes, label: "Toplam Stok", value: fmt(data.summary.totalStock), color: "#3b82f6" },
          { icon: DollarSign, label: "Stok Değeri", value: `${fmtK(data.summary.totalValue)} ₺`, color: "#f59e0b" },
          { icon: Ban, label: "Tükenmiş", value: data.summary.byStatus.out, color: "#ef4444" },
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

      {/* Stock status breakdown */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Tükendi", val: data.summary.byStatus.out, color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
          { label: "Kritik (1-5)", val: data.summary.byStatus.critical, color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
          { label: "Düşük (6-15)", val: data.summary.byStatus.low, color: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
          { label: "Normal (15+)", val: data.summary.byStatus.ok, color: "#00ff41", bg: "rgba(0,255,65,0.1)" },
        ].map(s => {
          const total = data.summary.totalProducts;
          const pct = total ? Math.round(s.val / total * 100) : 0;
          return (
            <div key={s.label} className="p-3 border border-white/8" style={{ clipPath: clip(6), background: s.bg }}>
              <div className="text-[8px] font-mono text-white/40 uppercase mb-1">{s.label}</div>
              <div className="font-black text-2xl" style={{ color: s.color }}>{s.val}</div>
              <div className="text-[9px] font-mono" style={{ color: s.color }}>%{pct}</div>
              <div className="mt-2 h-1 bg-white/5" style={{ clipPath: clip(2) }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.1 }} className="h-full" style={{ background: s.color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart: Brand or Category */}
      <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
        <div className="flex items-center justify-between mb-4">
          <div className="text-[8px] text-white/30 uppercase tracking-widest">/// STOK DEĞERİ DAĞILIMI</div>
          <div className="flex gap-1">
            {(["brand", "category"] as const).map(v => (
              <button key={v} onClick={() => setView(v)} className="px-2.5 py-1 text-[8px] font-mono font-black uppercase transition-all"
                style={{ clipPath: clip(4), background: view === v ? "rgba(0,255,65,0.15)" : "transparent", border: `1px solid ${view === v ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.08)"}`, color: view === v ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                {v === "brand" ? "Marka" : "Kategori"}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 8 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={fmtK} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="value" name="Stok Değeri" radius={[2, 2, 0, 0]}>
              {chartData.map((entry: any, i: number) => (
                <Cell key={i} fill={entry.fill} fillOpacity={0.75} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Low stock products */}
      <div className="border border-white/6" style={{ clipPath: clip(10) }}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            <div className="text-[8px] font-black text-amber-400/80 uppercase tracking-widest">KRİTİK & TÜKENMİŞ ÜRÜNLER</div>
          </div>
          <span className="text-[8px] font-mono text-white/25">{(data.lowStockProducts ?? []).length} ürün</span>
        </div>
        <table className="w-full text-[10px] font-mono">
          <thead>
            <tr className="border-b border-white/6 bg-white/2">
              {["Ürün", "Marka", "Kategori", "Stok", "Fiyat", "Durum"].map(h => (
                <th key={h} className="text-left px-4 py-2.5 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data.lowStockProducts ?? []).map((p: any) => (
              <tr key={p.id} className={`border-b border-white/4 ${p.stock === 0 ? "bg-red-500/4" : "bg-amber-500/3"}`}>
                <td className="px-4 py-2 text-white/70 font-black">{p.name}</td>
                <td className="px-4 py-2 text-white/40">{p.brand}</td>
                <td className="px-4 py-2 text-white/40">{p.categoryName ?? "—"}</td>
                <td className="px-4 py-2">
                  <span className={`font-black ${p.stock === 0 ? "text-red-400" : "text-amber-400"}`}>{p.stock}</span>
                </td>
                <td className="px-4 py-2 text-primary">{fmt(p.price)} ₺</td>
                <td className="px-4 py-2">
                  {p.stock === 0 ? (
                    <span className="px-1.5 py-0.5 text-[8px] font-black bg-red-500/20 text-red-400" style={{ clipPath: clip(3) }}>TÜKENDİ</span>
                  ) : (
                    <span className="flex items-center gap-1 text-[9px] text-amber-400"><TrendingDown className="h-3 w-3" /> KRİTİK</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Out of stock products */}
      {(data.outOfStock ?? []).length > 0 && (
        <div className="border border-red-500/15 p-4" style={{ clipPath: clip(10) }}>
          <div className="flex items-center gap-2 mb-3">
            <Ban className="h-3.5 w-3.5 text-red-400" />
            <div className="text-[8px] font-black text-red-400/80 uppercase tracking-widest">STOKTA YOK — {data.outOfStock.length} ürün</div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(data.outOfStock ?? []).slice(0, 12).map((p: any) => (
              <div key={p.id} className="flex items-center gap-2 p-2 border border-red-500/15 bg-red-500/5" style={{ clipPath: clip(5) }}>
                <Ban className="h-3 w-3 text-red-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] text-white/60 truncate font-black">{p.name}</div>
                  <div className="text-[8px] text-white/30">{p.brand}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
