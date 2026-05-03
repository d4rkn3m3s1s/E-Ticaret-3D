import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Boxes, AlertTriangle, Ban, RefreshCw, Check, X, TrendingDown,
  TrendingUp, Download, Upload, Search, Filter, BarChart3, Package,
} from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");

function apiReq(path: string, token: string, opts?: RequestInit) {
  return fetch(`${BASE}/api/admin/${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", "X-Admin-Token": token, ...((opts?.headers as any) ?? {}) },
  }).then(r => r.ok ? r.json() : r.json().then((e: any) => Promise.reject(e)));
}

interface InventoryProduct {
  id: number; name: string; slug: string; brand: string; categoryName: string;
  stock: number; price: number; originalPrice?: number; imageUrl: string;
  featured: boolean; newArrival: boolean; isReadySystem: boolean;
}

type StockFilter = "all" | "critical" | "out" | "ok";

export function InventoryTab({ toast, token }: { toast: any; token: string }) {
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [stockEdits, setStockEdits] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState<number | null>(null);
  const [filter, setFilter] = useState<StockFilter>("all");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [bulkValue, setBulkValue] = useState("");
  const [bulkMode, setBulkMode] = useState<"add" | "set" | "percent">("add");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bulkSaving, setBulkSaving] = useState(false);
  const [view, setView] = useState<"table" | "cards">("table");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiReq("products?limit=500", token);
      setProducts(Array.isArray(d) ? d : d.products ?? d);
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const save = async (id: number) => {
    const val = parseInt(stockEdits[id] ?? "");
    if (isNaN(val) || val < 0) return;
    setSaving(id);
    try {
      await apiReq(`products/${id}/stock`, token, { method: "PUT", body: JSON.stringify({ stock: val }) });
      toast({ title: `✓ Stok güncellendi → ${val}` });
      setStockEdits(e => { const n = { ...e }; delete n[id]; return n; });
      setProducts(ps => ps.map(p => p.id === id ? { ...p, stock: val } : p));
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setSaving(null); }
  };

  const handleBulkUpdate = async () => {
    if (!selected.size || !bulkValue) return;
    setBulkSaving(true);
    const val = parseFloat(bulkValue);
    try {
      for (const id of selected) {
        const p = products.find(x => x.id === id);
        if (!p) continue;
        let newStock = val;
        if (bulkMode === "add") newStock = p.stock + val;
        if (bulkMode === "percent") newStock = Math.round(p.stock * (1 + val / 100));
        newStock = Math.max(0, Math.round(newStock));
        await apiReq(`products/${id}/stock`, token, { method: "PUT", body: JSON.stringify({ stock: newStock }) });
        setProducts(ps => ps.map(q => q.id === id ? { ...q, stock: newStock } : q));
      }
      toast({ title: `✓ ${selected.size} ürün stoku güncellendi` });
      setSelected(new Set()); setBulkValue("");
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setBulkSaving(false); }
  };

  const exportCSV = () => {
    const rows = filtered.map(p =>
      `"${p.id}","${p.name}","${p.brand}","${p.categoryName ?? ""}","${p.stock}","${p.price}"`
    );
    const csv = `"ID","Ürün","Marka","Kategori","Stok","Fiyat"\n${rows.join("\n")}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `stok-raporu-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const cats = ["all", ...Array.from(new Set(products.map(p => p.categoryName ?? ""))).sort()];
  const brands = ["all", ...Array.from(new Set(products.map(p => p.brand))).sort()];

  const filtered = products
    .filter(p => filter === "all" ? true : filter === "out" ? p.stock === 0 : filter === "critical" ? p.stock > 0 && p.stock <= 5 : p.stock > 5)
    .filter(p => catFilter === "all" || p.categoryName === catFilter)
    .filter(p => brandFilter === "all" || p.brand === brandFilter)
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.brand.toLowerCase().includes(search.toLowerCase()));

  const outCount = products.filter(p => p.stock === 0).length;
  const critCount = products.filter(p => p.stock > 0 && p.stock <= 5).length;
  const okCount = products.filter(p => p.stock > 5).length;
  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const totalValue = products.reduce((s, p) => s + p.stock * p.price, 0);

  const toggleSelect = (id: number) => setSelected(prev => {
    const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n;
  });
  const toggleAll = () => setSelected(selected.size === filtered.length ? new Set() : new Set(filtered.map(p => p.id)));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// ENVANTER</div>
          <h1 className="font-black text-2xl tracking-wider mt-0.5">STOK YÖNETİMİ</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono font-black text-white/30 hover:text-primary border border-white/8 hover:border-primary/30 transition-all" style={{ clipPath: clip(4) }}>
            <Download className="h-3 w-3" /> CSV İndir
          </button>
          <button onClick={load} className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono font-black text-white/30 hover:text-primary border border-white/8 transition-all" style={{ clipPath: clip(4) }}>
            <RefreshCw className="h-3 w-3" /> Yenile
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Toplam Ürün", value: products.length, icon: Package, color: "#00ff41" },
          { label: "Toplam Stok", value: fmt(totalStock), icon: Boxes, color: "#3b82f6" },
          { label: "Stok Değeri", value: `${(totalValue / 1000).toFixed(0)}K ₺`, icon: BarChart3, color: "#f59e0b" },
          { label: "Kritik Stok", value: critCount, icon: AlertTriangle, color: "#f59e0b", badge: critCount > 0 },
          { label: "Tükenen", value: outCount, icon: Ban, color: "#ef4444", badge: outCount > 0 },
        ].map(k => (
          <div key={k.label} className="p-4 border border-white/8 bg-[#0a0a0a] relative" style={{ clipPath: clip(8) }}>
            {k.badge && <div className="absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse" style={{ background: k.color, boxShadow: `0 0 6px ${k.color}` }} />}
            <div className="flex items-center gap-2 mb-2">
              <k.icon className="h-3.5 w-3.5" style={{ color: k.color }} />
              <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">{k.label}</span>
            </div>
            <div className="font-black text-xl" style={{ color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Stock status filter */}
        <div className="flex gap-1">
          {([
            { id: "all", label: `Tümü (${products.length})`, color: "#00ff41" },
            { id: "ok", label: `Normal (${okCount})`, color: "#22c55e" },
            { id: "critical", label: `Kritik (${critCount})`, color: "#f59e0b" },
            { id: "out", label: `Tükendi (${outCount})`, color: "#ef4444" },
          ] as const).map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className="px-2.5 py-1 text-[9px] font-mono font-black uppercase tracking-widest transition-all"
              style={{ clipPath: clip(4), background: filter === f.id ? `${f.color}20` : "rgba(255,255,255,0.03)", border: `1px solid ${filter === f.id ? f.color : "rgba(255,255,255,0.08)"}`, color: filter === f.id ? f.color : "rgba(255,255,255,0.3)" }}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex-1 flex gap-2">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-white/20" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Ürün ara..." className="w-full pl-7 pr-3 py-1.5 text-[10px] font-mono bg-[#0a0a0a] border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(4) }} />
          </div>
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="px-2 py-1.5 text-[9px] font-mono bg-[#0a0a0a] border border-white/10 text-white/50 outline-none" style={{ clipPath: clip(4) }}>
            {cats.map(c => <option key={c} value={c}>{c === "all" ? "Tüm Kategoriler" : c}</option>)}
          </select>
          <select value={brandFilter} onChange={e => setBrandFilter(e.target.value)} className="px-2 py-1.5 text-[9px] font-mono bg-[#0a0a0a] border border-white/10 text-white/50 outline-none" style={{ clipPath: clip(4) }}>
            {brands.map(b => <option key={b} value={b}>{b === "all" ? "Tüm Markalar" : b}</option>)}
          </select>
        </div>
      </div>

      {/* Bulk update bar */}
      {selected.size > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 p-3 border border-primary/20 bg-primary/4" style={{ clipPath: clip(8) }}>
          <span className="text-[9px] font-mono text-primary/70 font-black">{selected.size} ürün seçili</span>
          <select value={bulkMode} onChange={e => setBulkMode(e.target.value as any)} className="px-2 py-1 text-[9px] font-mono bg-[#0a0a0a] border border-white/10 text-white/50 outline-none" style={{ clipPath: clip(4) }}>
            <option value="set">Stoku Belirle</option>
            <option value="add">Stok Ekle (+)</option>
            <option value="percent">Yüzde Değiştir (%)</option>
          </select>
          <input value={bulkValue} onChange={e => setBulkValue(e.target.value)} type="number" placeholder={bulkMode === "percent" ? "Yüzde..." : "Adet..."} className="w-24 px-2 py-1 text-[10px] font-mono bg-[#0a0a0a] border border-white/10 text-white/70 outline-none focus:border-primary/50" style={{ clipPath: clip(4) }} />
          <button onClick={handleBulkUpdate} disabled={bulkSaving || !bulkValue} className="flex items-center gap-1.5 px-3 py-1 text-[9px] font-mono font-black text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-colors" style={{ clipPath: clip(4) }}>
            {bulkSaving ? <div className="w-3 h-3 border border-black/30 border-t-black rounded-full animate-spin" /> : <Upload className="h-3 w-3" />}
            Uygula
          </button>
          <button onClick={() => setSelected(new Set())} className="text-white/30 hover:text-white"><X className="h-3.5 w-3.5" /></button>
        </motion.div>
      )}

      {/* Products table */}
      {loading ? (
        <div className="py-16 text-center text-[10px] font-mono text-white/20 animate-pulse">Yükleniyor...</div>
      ) : (
        <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
          <table className="w-full text-[10px] font-mono">
            <thead>
              <tr className="border-b border-white/6 bg-white/2">
                <th className="px-3 py-3 text-left">
                  <button onClick={toggleAll} className="text-white/30 hover:text-white transition-colors">
                    {selected.size === filtered.length && filtered.length > 0 ? <Check className="h-3.5 w-3.5 text-primary" /> : <div className="w-3.5 h-3.5 border border-white/20" />}
                  </button>
                </th>
                {["Ürün", "Marka / Kategori", "Mevcut Stok", "Stok Durumu", "Fiyat", "Yeni Stok", ""].map(h => (
                  <th key={h} className="text-left px-3 py-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-[10px] text-white/20">Ürün bulunamadı</td></tr>
              )}
              {filtered.sort((a, b) => a.stock - b.stock).map(p => {
                const isSel = selected.has(p.id);
                return (
                  <tr key={p.id}
                    className={`border-b border-white/4 transition-colors ${p.stock === 0 ? "bg-red-500/4" : p.stock <= 5 ? "bg-amber-500/3" : "hover:bg-white/2"} ${isSel ? "ring-inset ring-1 ring-primary/20" : ""}`}>
                    <td className="px-3 py-2.5">
                      <button onClick={() => toggleSelect(p.id)}>
                        {isSel ? <Check className="h-3.5 w-3.5 text-primary" /> : <div className="w-3.5 h-3.5 border border-white/15" />}
                      </button>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <img src={p.imageUrl} className="h-8 w-8 object-contain opacity-70 shrink-0" />
                        <span className="text-white/70 font-black truncate max-w-[160px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="text-white/50">{p.brand}</div>
                      <div className="text-[8px] text-white/25">{p.categoryName ?? "—"}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`font-black text-base ${p.stock === 0 ? "text-red-400" : p.stock <= 5 ? "text-amber-400" : "text-white/60"}`}>
                        {fmt(p.stock)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      {p.stock === 0 ? (
                        <span className="px-1.5 py-0.5 text-[8px] font-black bg-red-500/20 text-red-400" style={{ clipPath: clip(3) }}>TÜKENDİ</span>
                      ) : p.stock <= 5 ? (
                        <span className="flex items-center gap-1 text-[9px] text-amber-400"><TrendingDown className="h-3 w-3" /> KRİTİK</span>
                      ) : p.stock <= 15 ? (
                        <span className="flex items-center gap-1 text-[9px] text-blue-400"><AlertTriangle className="h-3 w-3" /> DÜŞÜK</span>
                      ) : (
                        <span className="flex items-center gap-1 text-[9px] text-primary/50"><TrendingUp className="h-3 w-3" /> NORMAL</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-white/50">{fmt(p.price)} ₺</td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number" min="0"
                        value={stockEdits[p.id] ?? ""}
                        onChange={e => setStockEdits(ev => ({ ...ev, [p.id]: e.target.value }))}
                        onKeyDown={e => { if (e.key === "Enter") save(p.id); if (e.key === "Escape") setStockEdits(ev => { const n = { ...ev }; delete n[p.id]; return n; }); }}
                        placeholder={String(p.stock)}
                        className="w-20 px-2 py-1 text-[10px] bg-[#0a0a0a] border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors placeholder:text-white/15"
                        style={{ clipPath: clip(4) }}
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      {stockEdits[p.id] !== undefined && (
                        <div className="flex gap-1">
                          <button onClick={() => save(p.id)} disabled={saving === p.id} className="p-1.5 text-black bg-primary hover:bg-primary/90 disabled:opacity-40" style={{ clipPath: clip(3) }}>
                            {saving === p.id ? <div className="w-2.5 h-2.5 border border-black/30 border-t-black rounded-full animate-spin" /> : <Check className="h-2.5 w-2.5" />}
                          </button>
                          <button onClick={() => setStockEdits(ev => { const n = { ...ev }; delete n[p.id]; return n; })} className="p-1.5 text-white/30 border border-white/10 hover:text-white" style={{ clipPath: clip(3) }}>
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length > 0 && (
            <div className="px-4 py-2 border-t border-white/4 bg-white/1 flex items-center justify-between">
              <span className="text-[8px] text-white/20 font-mono">{filtered.length} ürün gösteriliyor</span>
              <span className="text-[8px] text-white/20 font-mono">Toplam stok: {fmt(filtered.reduce((s, p) => s + p.stock, 0))} adet</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
