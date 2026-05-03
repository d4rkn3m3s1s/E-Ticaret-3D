import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Percent, Plus, Edit, Trash2, X, Loader2 } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TYPE_MAP: Record<string, { label: string; color: string; icon: string }> = {
  min_order:    { label: "Min. Sipariş",   color: "#00ff41", icon: "🛒" },
  buy_x_get_y:  { label: "X Al Y Kazan",  color: "#f59e0b", icon: "🎁" },
  free_shipping:{ label: "Ücretsiz Kargo", color: "#3b82f6", icon: "🚚" },
  bundle:       { label: "Bundle",         color: "#a78bfa", icon: "📦" },
};

const emptyForm = () => ({
  name: "", type: "min_order", triggerValue: "", discountValue: "", discountType: "percent", priority: "0", active: true, description: ""
});

export function DiscountRulesTab({ toast, api }: { toast: any; api: any }) {
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editRule, setEditRule] = useState<any>(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setRules(await api("discount-rules")); }
    catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm()); setEditRule(null); setModal(true); };
  const openEdit = (r: any) => {
    setEditRule(r);
    setForm({ name: r.name, type: r.type, triggerValue: String(r.triggerValue), discountValue: String(r.discountValue), discountType: r.discountType, priority: String(r.priority), active: r.active, description: r.description || "" });
    setModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editRule) {
        await api(`discount-rules/${editRule.id}`, { method: "PATCH", body: JSON.stringify(form) });
        toast({ title: "✓ Kural güncellendi" });
      } else {
        await api("discount-rules", { method: "POST", body: JSON.stringify(form) });
        toast({ title: "✓ Kural oluşturuldu" });
      }
      setModal(false); load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu kuralı silmek istediğinizden emin misiniz?")) return;
    await api(`discount-rules/${id}`, { method: "DELETE" });
    toast({ title: "✓ Silindi" }); load();
  };

  const toggleActive = async (r: any) => {
    await api(`discount-rules/${r.id}`, { method: "PATCH", body: JSON.stringify({ ...r, triggerValue: String(r.triggerValue), discountValue: String(r.discountValue), priority: String(r.priority), active: !r.active }) });
    load();
  };

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const getDescription = (r: any) => {
    if (r.type === "min_order") return `Sepet ${Number(r.triggerValue).toLocaleString("tr-TR")}₺ üzerinde → ${r.discountType === "percent" ? `%${r.discountValue}` : `${r.discountValue}₺`} indirim`;
    if (r.type === "buy_x_get_y") return `${r.triggerValue} veya daha fazla ürün → ${r.discountType === "percent" ? `%${r.discountValue}` : `${r.discountValue}₺`} indirim`;
    if (r.type === "free_shipping") return `${Number(r.triggerValue).toLocaleString("tr-TR")}₺ ve üzeri siparişlerde ücretsiz kargo`;
    return r.description;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-mono font-black text-lg tracking-wider">İNDİRİM KURALLARI</h2>
          <p className="text-[10px] text-white/30 font-mono mt-0.5">Otomatik sepet indirimleri ve kampanya kuralları</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-mono font-black text-black bg-primary hover:bg-primary/90 transition-colors" style={{ clipPath: clip(6) }}>
          <Plus className="h-3 w-3" /> Yeni Kural
        </button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Aktif Kural", value: rules.filter(r => r.active).length, color: "#00ff41" },
          { label: "Pasif Kural", value: rules.filter(r => !r.active).length, color: "rgba(255,255,255,0.25)" },
          { label: "Kural Tipi", value: Object.keys(TYPE_MAP).filter(t => rules.some(r => r.type === t)).length, color: "#f59e0b" },
        ].map(s => (
          <div key={s.label} className="p-3 border border-white/6 text-center" style={{ clipPath: clip(8) }}>
            <div className="font-mono font-black text-2xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Summary by type */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(TYPE_MAP).map(([type, cfg]) => {
          const count = rules.filter(r => r.type === type).length;
          const activeForType = rules.filter(r => r.type === type && r.active).length;
          return (
            <div key={type} className="p-3 border border-white/8" style={{ clipPath: clip(8) }}>
              <div className="text-xl mb-1">{cfg.icon}</div>
              <div className="flex items-end gap-1.5">
                <div className="font-mono font-black text-sm" style={{ color: cfg.color }}>{count}</div>
                {count > 0 && <div className="text-[8px] font-mono text-white/25 mb-0.5">({activeForType} aktif)</div>}
              </div>
              <div className="text-[8px] text-white/30 font-mono">{cfg.label}</div>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary/40" /></div>
      ) : (
        <div className="space-y-2">
          {rules.map(r => {
            const cfg = TYPE_MAP[r.type] ?? TYPE_MAP.min_order;
            return (
              <div key={r.id} className={`flex items-center gap-4 p-4 border transition-colors ${r.active ? "border-white/8 hover:border-white/15" : "border-white/4 opacity-50"}`} style={{ clipPath: clip(8) }}>
                <div className="text-2xl">{cfg.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono font-black text-sm text-white/80">{r.name}</span>
                    <span className="text-[8px] px-1.5 py-0.5 font-mono font-black" style={{ color: cfg.color, background: `${cfg.color}10`, border: `1px solid ${cfg.color}30` }}>{cfg.label}</span>
                    <span className="text-[8px] text-white/25 font-mono">öncelik: {r.priority}</span>
                  </div>
                  <div className="text-[10px] text-white/40 font-mono">{getDescription(r)}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleActive(r)}
                    className={`text-[8px] font-mono px-2 py-1 border transition-colors ${r.active ? "border-primary/30 text-primary" : "border-white/10 text-white/30"}`}
                    style={{ clipPath: clip(4) }}>
                    {r.active ? "Aktif" : "Pasif"}
                  </button>
                  <button onClick={() => openEdit(r)} className="p-1.5 text-white/30 hover:text-white border border-white/8 hover:border-white/20 transition-colors" style={{ clipPath: clip(4) }}>
                    <Edit className="h-3 w-3" />
                  </button>
                  <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-400/40 hover:text-red-400 border border-white/8 hover:border-red-400/30 transition-colors" style={{ clipPath: clip(4) }}>
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
          {rules.length === 0 && <div className="py-12 text-center text-white/20 font-mono text-xs">Henüz kural yok</div>}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md border border-primary/30 bg-[#080808]" style={{ clipPath: clip(14) }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
              <div className="flex items-center gap-2"><Percent className="h-4 w-4 text-primary" /><span className="font-mono font-black">{editRule ? "KURALI DÜZENLE" : "YENİ KURAL"}</span></div>
              <button onClick={() => setModal(false)}><X className="h-4 w-4 text-white/30 hover:text-white" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Kural Adı *</label>
                <input required value={form.name} onChange={e => set("name", e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Tip</label>
                  <select value={form.type} onChange={e => set("type", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }}>
                    {Object.entries(TYPE_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Öncelik</label>
                  <input type="number" value={form.priority} onChange={e => set("priority", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Tetikleyici Değer</label>
                  <input required type="number" step="0.01" value={form.triggerValue} onChange={e => set("triggerValue", e.target.value)}
                    placeholder={form.type === "buy_x_get_y" ? "Min ürün sayısı" : "Min. tutar (₺)"}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">İndirim Değeri</label>
                  <input required type="number" step="0.01" value={form.discountValue} onChange={e => set("discountValue", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
              </div>
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">İndirim Türü</label>
                <select value={form.discountType} onChange={e => set("discountType", e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-xs bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }}>
                  <option value="percent">Yüzde (%)</option>
                  <option value="fixed">Sabit Tutar (₺)</option>
                </select>
              </div>
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Açıklama</label>
                <input value={form.description} onChange={e => set("description", e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={saving} className="flex-1 py-2 text-[10px] font-mono font-black text-black bg-primary hover:bg-primary/90 disabled:opacity-50" style={{ clipPath: clip(5) }}>
                  {saving ? "..." : "Kaydet"}
                </button>
                <button type="button" onClick={() => setModal(false)} className="flex-1 py-2 text-[10px] font-mono text-white/40 border border-white/10" style={{ clipPath: clip(5) }}>İptal</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
