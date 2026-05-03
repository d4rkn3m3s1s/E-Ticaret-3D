import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Save, X, ToggleLeft, ToggleRight, RefreshCw, Package, Edit, ShoppingCart } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");
const TOKEN = () => localStorage.getItem("tg_admin_token") ?? "";

function GInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <input className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props} />
    </div>
  );
}
function GTextarea({ label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <textarea className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors resize-none" style={{ clipPath: clip(5) }} rows={3} {...props} />
    </div>
  );
}
function Btn({ children, variant = "primary", disabled, onClick }: { children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "warning"; disabled?: boolean; onClick?: () => void }) {
  const s = { primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" }, danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }, warning: { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }, ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" } };
  return <button onClick={onClick} disabled={disabled} className="px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40" style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

const COLOR_PRESETS = ["#00ff41", "#f59e0b", "#ef4444", "#3b82f6", "#a78bfa", "#ec4899", "#06b6d4"];

const EMPTY_FORM = {
  title: "", description: "", badge: "BUNDLE DEAL", productIds: [] as number[],
  discountPercent: 10, discountAmount: 0, discountType: "percent",
  accentColor: "#00ff41", active: true, sortOrder: 0, endsAt: "",
};

export function BundleDealsTab({ toast, products }: { toast: any; products: any[] }) {
  const [bundles, setBundles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [productSearch, setProductSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetch(`${BASE}/api/admin/bundles`, { headers: { "X-Admin-Token": TOKEN() } }).then(r => r.json());
      setBundles(Array.isArray(data) ? data : []);
    } catch { toast({ title: "Yüklenemedi", variant: "destructive" }); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = async (id: number) => {
    await fetch(`${BASE}/api/admin/bundles/${id}/toggle`, { method: "PATCH", headers: { "X-Admin-Token": TOKEN() } });
    load();
  };

  const remove = async (id: number) => {
    await fetch(`${BASE}/api/admin/bundles/${id}`, { method: "DELETE", headers: { "X-Admin-Token": TOKEN() } });
    toast({ title: "✓ Bundle silindi" }); load();
  };

  const save = async () => {
    if (!form?.title) return;
    setSaving(true);
    try {
      const method = form.id ? "PUT" : "POST";
      const url = form.id ? `${BASE}/api/admin/bundles/${form.id}` : `${BASE}/api/admin/bundles`;
      await fetch(url, { method, headers: { "Content-Type": "application/json", "X-Admin-Token": TOKEN() }, body: JSON.stringify({ ...form }) });
      toast({ title: form.id ? "✓ Bundle güncellendi" : "✓ Bundle eklendi" });
      setForm(null); load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const toggleProduct = (productId: number) => {
    setForm((f: any) => {
      const ids: number[] = f.productIds || [];
      const next = ids.includes(productId) ? ids.filter((id: number) => id !== productId) : [...ids, productId];
      return { ...f, productIds: next };
    });
  };

  const filteredProducts = products.filter(p =>
    !productSearch || p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.brand.toLowerCase().includes(productSearch.toLowerCase())
  ).slice(0, 20);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// PAKET FIRSATLAR</div>
          <h1 className="font-black text-2xl tracking-wider mt-0.5">BUNDLE DEALS</h1>
          <div className="text-[9px] text-white/25 font-mono mt-1">{bundles.filter(b => b.active).length} aktif bundle — ana sayfada görünür</div>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="p-2 text-white/30 hover:text-primary border border-white/8 transition-colors" style={{ clipPath: clip(5) }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <Btn onClick={() => setForm({ ...EMPTY_FORM })}><Plus className="h-3 w-3 inline mr-1" />Bundle Ekle</Btn>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Aktif Bundle", value: bundles.filter(b => b.active).length, color: "#00ff41" },
          { label: "Pasif Bundle", value: bundles.filter(b => !b.active).length, color: "rgba(255,255,255,0.25)" },
          { label: "Toplam Ürün", value: bundles.reduce((sum, b) => sum + (b.products?.length ?? 0), 0), color: "#3b82f6" },
          { label: "Toplam Tasarruf", value: `${fmt(bundles.reduce((sum, b) => sum + (b.savings ?? 0), 0))} ₺`, color: "#f59e0b" },
        ].map(s => (
          <div key={s.label} className="p-3 border border-white/6 text-center" style={{ clipPath: clip(8) }}>
            <div className="font-mono font-black text-xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Form */}
      <AnimatePresence>
        {form !== null && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="border border-primary/20 bg-primary/3 p-5 space-y-4" style={{ clipPath: clip(12) }}>
            <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">{form.id ? "/// BUNDLE DÜZENLE" : "/// YENİ BUNDLE"}</div>
            <div className="grid grid-cols-2 gap-3">
              <GInput label="Başlık *" value={form.title} onChange={e => setForm((f: any) => ({ ...f, title: e.target.value }))} placeholder="Ultimate Gaming Bundle" />
              <GInput label="Rozet" value={form.badge} onChange={e => setForm((f: any) => ({ ...f, badge: e.target.value }))} placeholder="BUNDLE DEAL" />
            </div>
            <GTextarea label="Açıklama" value={form.description || ""} onChange={e => setForm((f: any) => ({ ...f, description: e.target.value }))} placeholder="Bundle açıklaması..." />

            <div className="grid grid-cols-3 gap-3">
              <div>
                <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">İndirim Tipi</div>
                <select value={form.discountType} onChange={e => setForm((f: any) => ({ ...f, discountType: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50" style={{ clipPath: clip(5) }}>
                  <option value="percent">Yüzde (%)</option>
                  <option value="fixed">Sabit (₺)</option>
                </select>
              </div>
              <GInput label={form.discountType === "percent" ? "İndirim (%)" : "İndirim (₺)"} type="number" step="0.1"
                value={form.discountType === "percent" ? form.discountPercent : form.discountAmount}
                onChange={e => setForm((f: any) => ({ ...f, [f.discountType === "percent" ? "discountPercent" : "discountAmount"]: Number(e.target.value) }))} />
              <GInput label="Bitiş Tarihi" type="datetime-local" value={form.endsAt || ""}
                onChange={e => setForm((f: any) => ({ ...f, endsAt: e.target.value }))} />
            </div>

            {/* Color selection */}
            <div>
              <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-2">Vurgu Rengi</div>
              <div className="flex gap-2">
                {COLOR_PRESETS.map(color => (
                  <button key={color} onClick={() => setForm((f: any) => ({ ...f, accentColor: color }))}
                    className="w-7 h-7 border-2 transition-all"
                    style={{ background: color, borderColor: form.accentColor === color ? "white" : "transparent" }} />
                ))}
              </div>
            </div>

            {/* Product selection */}
            <div>
              <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-2">
                ÜRÜN SEÇ ({form.productIds?.length || 0} seçili)
              </div>
              <input
                placeholder="Ürün ara..."
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/40 mb-2"
                style={{ clipPath: clip(5) }}
              />
              <div className="max-h-48 overflow-y-auto space-y-1">
                {filteredProducts.map(p => {
                  const selected = (form.productIds || []).includes(p.id);
                  return (
                    <button key={p.id} onClick={() => toggleProduct(p.id)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-[10px] font-mono border transition-all"
                      style={{ clipPath: clip(4), borderColor: selected ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.06)", background: selected ? "rgba(0,255,65,0.08)" : "transparent" }}>
                      <div className="w-4 h-4 border flex items-center justify-center shrink-0" style={{ borderColor: selected ? "#00ff41" : "rgba(255,255,255,0.2)", background: selected ? "rgba(0,255,65,0.2)" : "transparent" }}>
                        {selected && <span className="text-[8px] text-primary">✓</span>}
                      </div>
                      <img src={p.imageUrl} alt={p.name} className="w-6 h-6 object-contain opacity-70" />
                      <div className="flex-1 min-w-0">
                        <div className="text-white/70 truncate">{p.name}</div>
                        <div className="text-[8px] text-white/30">{p.brand} — {fmt(p.price)} ₺</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <Btn onClick={save} disabled={saving}><Save className="h-3 w-3 inline mr-1" />{saving ? "..." : "Kaydet"}</Btn>
              <Btn variant="ghost" onClick={() => setForm(null)}><X className="h-3 w-3 inline mr-1" />İptal</Btn>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bundle list */}
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {bundles.map(bundle => (
            <motion.div key={bundle.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="border p-4 transition-colors" style={{ clipPath: clip(10), borderColor: bundle.active ? `${bundle.accentColor}25` : "rgba(255,255,255,0.06)", background: bundle.active ? `${bundle.accentColor}04` : "transparent" }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 text-[8px] font-mono font-black uppercase" style={{ background: `${bundle.accentColor}20`, border: `1px solid ${bundle.accentColor}40`, color: bundle.accentColor }}>{bundle.badge}</span>
                    {!bundle.active && <span className="px-1.5 py-0.5 text-[8px] font-mono bg-red-500/10 border border-red-500/30 text-red-400">Pasif</span>}
                  </div>
                  <div className="font-black text-white/80 text-sm">{bundle.title}</div>
                  {bundle.description && <div className="text-[9px] text-white/30 font-mono mt-1 line-clamp-1">{bundle.description}</div>}

                  {/* Products */}
                  {bundle.products && bundle.products.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      {bundle.products.map((p: any) => p && (
                        <div key={p.id} className="flex items-center gap-1 px-2 py-0.5 bg-white/4 border border-white/6 text-[8px] font-mono text-white/40" style={{ clipPath: clip(3) }}>
                          <img src={p.imageUrl} alt={p.name} className="w-4 h-4 object-contain" />
                          <span className="max-w-[100px] truncate">{p.name}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Pricing */}
                  <div className="flex items-center gap-4 mt-2 text-[10px] font-mono">
                    <span className="text-white/30">Toplam: {fmt(bundle.totalPrice || 0)} ₺</span>
                    <span style={{ color: bundle.accentColor }}>Bundle: {fmt(bundle.totalBundlePrice || 0)} ₺</span>
                    <span className="text-emerald-400">Tasarruf: {fmt(bundle.savings || 0)} ₺ (%{bundle.savingsPercent || 0})</span>
                  </div>
                </div>

                <div className="flex gap-1.5 shrink-0">
                  <Btn variant={bundle.active ? "warning" : "primary"} onClick={() => toggle(bundle.id)}>
                    {bundle.active ? <ToggleLeft className="h-3 w-3" /> : <ToggleRight className="h-3 w-3" />}
                  </Btn>
                  <Btn onClick={() => setForm({ ...bundle, productIds: (bundle.products || []).map((p: any) => p?.id).filter(Boolean) })}><Edit className="h-3 w-3" /></Btn>
                  <Btn variant="danger" onClick={() => remove(bundle.id)}><Trash2 className="h-3 w-3" /></Btn>
                </div>
              </div>
            </motion.div>
          ))}
          {bundles.length === 0 && (
            <div className="text-center py-16 text-white/20 border border-white/6 font-mono" style={{ clipPath: clip(10) }}>
              <Package className="h-8 w-8 mx-auto mb-3 opacity-20" />
              <div>Henüz bundle eklenmedi</div>
              <div className="text-[9px] mt-1">Bundle'lar ana sayfada özel bir bölümde görünür</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
