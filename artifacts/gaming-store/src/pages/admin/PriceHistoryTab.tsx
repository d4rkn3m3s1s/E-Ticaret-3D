import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingDown, TrendingUp, History, Plus, RefreshCw, X, Save, Search, Minus } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");

function GInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <input className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props} />
    </div>
  );
}

function GSelect({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <select className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props}>{children}</select>
    </div>
  );
}

function Btn({ children, variant = "primary", disabled, onClick, type = "button" }: {
  children: React.ReactNode; variant?: "primary" | "ghost" | "danger";
  disabled?: boolean; onClick?: () => void; type?: "button" | "submit";
}) {
  const s = {
    primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" },
    ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" },
    danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" },
  };
  return <button type={type} onClick={onClick} disabled={disabled} className="px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40" style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

const CHANGE_TYPE_COLORS: Record<string, string> = {
  discount: "#00ff41",
  increase: "#ef4444",
  manual: "#f59e0b",
  flash: "#3b82f6",
  seasonal: "#a78bfa",
  promo: "#ec4899",
};

const CHANGE_TYPE_LABELS: Record<string, string> = {
  discount: "İndirim",
  increase: "Fiyat Artışı",
  manual: "Manuel",
  flash: "Flash Satış",
  seasonal: "Sezonluk",
  promo: "Promosyon",
};

const EMPTY_FORM = { productId: "", price: "", originalPrice: "", changeType: "manual", note: "" };

export function PriceHistoryTab({ toast, products }: { toast: any; products?: any[] }) {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const token = localStorage.getItem("tg_admin_token") ?? "";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/admin/price-history?limit=100`, { headers: { "X-Admin-Token": token } });
      if (r.ok) setHistory(await r.json());
    } catch { toast({ title: "Yüklenemedi", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productId || !form.price) {
      toast({ title: "Hata", description: "Ürün ID ve fiyat gerekli", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const r = await fetch(`${BASE}/api/admin/products/${form.productId}/price-history`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token },
        body: JSON.stringify({ price: parseFloat(form.price), originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : undefined, changeType: form.changeType, note: form.note || undefined }),
      });
      if (!r.ok) throw new Error("API hatası");
      toast({ title: "✓ Fiyat değişimi kaydedildi" });
      setForm(null);
      load();
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  const filtered = history.filter(h => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (h.productName ?? "").toLowerCase().includes(q) || String(h.productId).includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// FİYAT YÖNETİMİ</div>
          <h1 className="font-black text-2xl tracking-wider">FİYAT GEÇMİŞİ</h1>
        </div>
        <div className="flex gap-2">
          <Btn onClick={load} disabled={loading}>
            <RefreshCw className={`h-3 w-3 inline mr-1 ${loading ? "animate-spin" : ""}`} />Yenile
          </Btn>
          <Btn onClick={() => setForm({ ...EMPTY_FORM })}>
            <Plus className="h-3 w-3 inline mr-1" />Fiyat Değişimi Ekle
          </Btn>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Toplam Kayıt", value: String(history.length), color: "#00ff41" },
          { label: "İndirim", value: String(history.filter(h => h.changeType === "discount").length), color: "#00ff41" },
          { label: "Fiyat Artışı", value: String(history.filter(h => h.changeType === "increase").length), color: "#ef4444" },
          { label: "Flash Satış", value: String(history.filter(h => h.changeType === "flash").length), color: "#3b82f6" },
        ].map((k, i) => (
          <div key={i} className="p-3 border border-white/8 bg-[#0d0d0d]" style={{ clipPath: clip(8) }}>
            <div className="font-mono font-black text-xl" style={{ color: k.color }}>{k.value}</div>
            <div className="text-[9px] text-white/25 uppercase tracking-widest font-mono mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/20" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Ürün adı veya ID ile ara..."
          className="w-full pl-9 pr-4 py-2.5 text-xs font-mono bg-[#0a0a0a] border border-white/8 text-white/70 placeholder:text-white/15 outline-none focus:border-primary/30 transition-colors"
          style={{ clipPath: clip(6) }}
        />
      </div>

      {/* Add Form Modal */}
      <AnimatePresence>
        {form && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setForm(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md border border-primary/30 bg-[#080808]" style={{ clipPath: clip(16) }}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
                <div className="flex items-center gap-3">
                  <History className="h-4 w-4 text-primary" />
                  <h3 className="font-mono font-black text-base">FİYAT DEĞİŞİMİ EKLE</h3>
                </div>
                <button onClick={() => setForm(null)} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-3">
                {products && products.length > 0 ? (
                  <div>
                    <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">Ürün *</div>
                    <select
                      className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 transition-colors"
                      style={{ clipPath: clip(5) }}
                      value={form.productId}
                      onChange={e => setForm((f: any) => ({ ...f, productId: e.target.value }))}
                      required
                    >
                      <option value="">Ürün seçin...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (#{p.id}) — {fmt(p.price)} ₺</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <GInput label="Ürün ID *" type="number" value={form.productId} required
                    onChange={e => setForm((f: any) => ({ ...f, productId: e.target.value }))} placeholder="Örn: 42" />
                )}
                <div className="grid grid-cols-2 gap-3">
                  <GInput label="Yeni Fiyat (₺) *" type="number" step="0.01" value={form.price} required
                    onChange={e => setForm((f: any) => ({ ...f, price: e.target.value }))} placeholder="4999.99" />
                  <GInput label="Orijinal Fiyat (₺)" type="number" step="0.01" value={form.originalPrice}
                    onChange={e => setForm((f: any) => ({ ...f, originalPrice: e.target.value }))} placeholder="Opsiyonel" />
                </div>
                <GSelect label="Değişim Tipi" value={form.changeType} onChange={e => setForm((f: any) => ({ ...f, changeType: e.target.value }))}>
                  {Object.entries(CHANGE_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </GSelect>
                <GInput label="Not (Opsiyonel)" value={form.note}
                  onChange={e => setForm((f: any) => ({ ...f, note: e.target.value }))} placeholder="Sebebi açıklayın..." />
                <div className="flex gap-3 pt-2">
                  <Btn type="submit" disabled={saving}>
                    <Save className="h-3 w-3 inline mr-1" />{saving ? "Kaydediliyor..." : "Kaydet"}
                  </Btn>
                  <Btn variant="ghost" onClick={() => setForm(null)}>İptal</Btn>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* History Table */}
      {loading ? (
        <div className="py-16 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center border border-white/6" style={{ clipPath: clip(12) }}>
          <History className="h-8 w-8 text-white/10 mx-auto mb-3" />
          <div className="text-white/20 font-mono text-sm">{search ? "Sonuç bulunamadı." : "Henüz fiyat geçmişi yok."}</div>
        </div>
      ) : (
        <div className="border border-white/8 overflow-hidden" style={{ clipPath: clip(12) }}>
          <div className="px-4 py-2 border-b border-white/6 flex items-center gap-2">
            <History className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-mono font-black text-white/50 uppercase tracking-widest">
              {filtered.length} kayıt
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] font-mono">
              <thead>
                <tr className="border-b border-white/6">
                  {["Tarih", "Ürün", "Yeni Fiyat", "Orijinal Fiyat", "Tip", "Not"].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-[9px] text-white/25 uppercase tracking-widest font-black">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((h, i) => {
                  const color = CHANGE_TYPE_COLORS[h.changeType] ?? "#00ff41";
                  return (
                    <motion.tr key={h.id ?? i}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className="border-b border-white/4 hover:bg-white/2 transition-colors">
                      <td className="px-4 py-3 text-white/30">
                        {new Date(h.createdAt).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-white/70 font-bold truncate max-w-[180px]">{h.productName ?? `#${h.productId}`}</div>
                        <div className="text-[9px] text-white/25">ID: {h.productId}</div>
                      </td>
                      <td className="px-4 py-3 font-black" style={{ color }}>
                        {fmt(h.price)} ₺
                      </td>
                      <td className="px-4 py-3 text-white/40">
                        {h.originalPrice ? `${fmt(h.originalPrice)} ₺` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-1.5 py-0.5 text-[8px] font-mono font-black uppercase"
                          style={{ background: `${color}15`, border: `1px solid ${color}30`, color, clipPath: clip(3) }}>
                          {CHANGE_TYPE_LABELS[h.changeType] ?? h.changeType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white/30 max-w-[160px] truncate">{h.note ?? "—"}</td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
