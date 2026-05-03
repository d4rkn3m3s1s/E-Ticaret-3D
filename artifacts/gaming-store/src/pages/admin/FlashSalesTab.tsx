import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Plus, Trash2, ToggleLeft, ToggleRight, RefreshCw, Clock, Package, TrendingUp } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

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
function Btn({ children, variant = "primary", className = "", disabled, onClick, type = "button" }: {
  children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "warning";
  className?: string; disabled?: boolean; onClick?: () => void; type?: "button" | "submit";
}) {
  const s = { primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" }, danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }, warning: { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }, ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" } };
  return <button type={type} onClick={onClick} disabled={disabled} className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40 ${className}`} style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

function TimeLeft({ endsAt }: { endsAt: string }) {
  const [left, setLeft] = useState("");
  useEffect(() => {
    const calc = () => {
      const diff = new Date(endsAt).getTime() - Date.now();
      if (diff <= 0) { setLeft("Bitti"); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setLeft(`${h}s ${m}d ${s}sn`);
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  return <span className="font-mono text-[10px] tabular-nums" style={{ color: left === "Bitti" ? "#ef4444" : "#f59e0b" }}>{left}</span>;
}

type FlashSale = { id: number; productId: number; label: string; discountPercent: number; durationHours: number; targetStock: number; soldCount: number; active: boolean; startsAt: string; endsAt: string; product: any };

export function FlashSalesTab({ toast, products, api }: { toast: any; products: any[]; api: (path: string, opts?: RequestInit) => Promise<any> }) {
  const [sales, setSales] = useState<FlashSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ productId: "", label: "FLASH FIRSAT", discountPercent: "15", durationHours: "24", targetStock: "100", active: true });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api("flash-sales");
      setSales(Array.isArray(data) ? data : []);
    } catch { } finally { setLoading(false); }
  }, [api]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productId) { toast({ title: "Ürün seçin", variant: "destructive" }); return; }
    setSaving(true);
    try {
      await api("flash-sales", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      toast({ title: "✓ Flash satış oluşturuldu" });
      setShowForm(false);
      setForm({ productId: "", label: "FLASH FIRSAT", discountPercent: "15", durationHours: "24", targetStock: "100", active: true });
      load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const handleToggle = async (id: number) => {
    await api(`flash-sales/${id}/toggle`, { method: "PATCH" });
    load();
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Silinsin mi?")) return;
    await api(`flash-sales/${id}`, { method: "DELETE" });
    toast({ title: "✓ Flash satış silindi" });
    load();
  };

  const active = sales.filter(s => s.active).length;
  const totalSold = sales.reduce((a, s) => a + s.soldCount, 0);
  const avgDiscount = sales.length ? (sales.reduce((a, s) => a + s.discountPercent, 0) / sales.length).toFixed(0) : "0";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// ZAMANA KARŞI İNDİRİMLER</div>
          <h1 className="font-black text-2xl tracking-wider flex items-center gap-2"><Flame className="h-5 w-5 text-orange-400" />FLASH SATIŞLAR</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="flex items-center gap-1.5 text-[9px] text-white/30 hover:text-primary transition-colors font-mono"><RefreshCw className="h-3 w-3" /> Yenile</button>
          <Btn onClick={() => setShowForm(v => !v)}><Plus className="h-3 w-3 inline mr-1" />Yeni Flash Satış</Btn>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Toplam Flash", value: sales.length, icon: Flame, color: "#f97316" },
          { label: "Aktif", value: active, icon: TrendingUp, color: "#00ff41" },
          { label: "Toplam Satış", value: totalSold, icon: Package, color: "#3b82f6" },
          { label: "Ort. İndirim", value: `%${avgDiscount}`, icon: Clock, color: "#f59e0b" },
        ].slice(0, 3).map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="border border-white/8 p-4 space-y-1" style={{ clipPath: clip(8) }}>
            <div className="flex items-center gap-2"><Icon className="h-3.5 w-3.5" style={{ color }} /><span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">{label}</span></div>
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form onSubmit={handleCreate} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="border border-orange-500/20 bg-orange-500/3 p-5 space-y-4" style={{ clipPath: clip(12) }}>
            <div className="text-[9px] font-mono text-orange-400/70 uppercase tracking-widest">/// YENİ FLASH SATIŞ OLUŞTUR</div>
            <div className="grid grid-cols-2 gap-3">
              <GSelect label="Ürün Seçin *" value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))}>
                <option value="">— Ürün seçin —</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </GSelect>
              <GInput label="Etiket" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="FLASH FIRSAT" />
              <GInput label="İndirim %" type="number" min="1" max="90" value={form.discountPercent} onChange={e => setForm(f => ({ ...f, discountPercent: e.target.value }))} />
              <GInput label="Süre (Saat)" type="number" min="1" max="720" value={form.durationHours} onChange={e => setForm(f => ({ ...f, durationHours: e.target.value }))} />
              <GInput label="Hedef Stok" type="number" min="1" value={form.targetStock} onChange={e => setForm(f => ({ ...f, targetStock: e.target.value }))} />
            </div>
            <div className="flex gap-2 pt-1">
              <Btn type="submit" disabled={saving}>{saving ? "Oluşturuluyor..." : <><Flame className="h-3 w-3 inline mr-1" />Oluştur</>}</Btn>
              <Btn variant="ghost" onClick={() => setShowForm(false)}>İptal</Btn>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
      ) : sales.length === 0 ? (
        <div className="text-center py-16 border border-white/6 text-white/20 text-xs font-mono" style={{ clipPath: clip(10) }}>Henüz flash satış oluşturulmadı — sağ üstten başlayın</div>
      ) : (
        <div className="space-y-3">
          {sales.map(s => {
            const pct = s.targetStock > 0 ? Math.min((s.soldCount / s.targetStock) * 100, 100) : 0;
            const discountedPrice = s.product ? s.product.price * (1 - s.discountPercent / 100) : 0;
            return (
              <motion.div key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border p-4 flex items-center gap-4" style={{ clipPath: clip(10), borderColor: s.active ? "rgba(249,115,22,0.2)" : "rgba(255,255,255,0.06)", background: s.active ? "rgba(249,115,22,0.03)" : "transparent" }}>
                {/* Product thumb */}
                <div className="w-12 h-12 shrink-0 border border-white/8 bg-white/4 flex items-center justify-center overflow-hidden" style={{ clipPath: clip(4) }}>
                  {s.product?.imageUrl ? <img src={s.product.imageUrl} alt="" className="w-full h-full object-cover" /> : <Package className="h-5 w-5 text-white/20" />}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-sm truncate">{s.product?.name ?? `Ürün #${s.productId}`}</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5" style={{ background: "rgba(249,115,22,0.15)", color: "#f97316", clipPath: clip(3) }}>%{s.discountPercent} İNDİRİM</span>
                    <span className="text-[9px] font-mono text-white/30">{s.label}</span>
                  </div>
                  {s.product && (
                    <div className="text-[10px] font-mono text-white/40">
                      <span className="line-through mr-1">{fmt(Math.round(s.product.price))}₺</span>
                      <span className="text-orange-400 font-bold">{fmt(Math.round(discountedPrice))}₺</span>
                    </div>
                  )}
                  {/* Progress bar */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-white/8 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: pct > 75 ? "#ef4444" : pct > 50 ? "#f59e0b" : "#00ff41" }} />
                    </div>
                    <span className="text-[9px] font-mono text-white/30 shrink-0">{s.soldCount}/{s.targetStock}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] font-mono text-white/30">
                    <Clock className="h-2.5 w-2.5" /><span>Bitiş:</span><TimeLeft endsAt={s.endsAt} />
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Btn variant={s.active ? "warning" : "primary"} onClick={() => handleToggle(s.id)}>{s.active ? <ToggleLeft className="h-3 w-3" /> : <ToggleRight className="h-3 w-3" />}</Btn>
                  <Btn variant="danger" onClick={() => handleDelete(s.id)}><Trash2 className="h-3 w-3" /></Btn>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
