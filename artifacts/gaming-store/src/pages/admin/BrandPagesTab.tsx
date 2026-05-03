import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, RefreshCw, Save, X, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const clip = (n = 8) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

interface BrandPageItem {
  id: number; slug: string; name: string; logo?: string; coverColor: string;
  description?: string; heroText?: string; founded?: string; origin?: string;
  featured: boolean; sortOrder: number; active: boolean; createdAt: string;
}

const emptyForm = () => ({
  slug: "", name: "", logo: "", coverColor: "#00ff41", description: "", heroText: "",
  founded: "", origin: "", featured: false, sortOrder: 0, active: true,
});

interface Props { toast: (t: any) => void; api: (p: string, o?: RequestInit) => Promise<any>; }

export function BrandPagesTab({ toast, api }: Props) {
  const [brands, setBrands] = useState<BrandPageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editBrand, setEditBrand] = useState<BrandPageItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Set<number>>(new Set());

  const load = async () => {
    setLoading(true);
    try { setBrands(await api("brand-pages")); } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openEdit = (b: BrandPageItem) => {
    setEditBrand(b);
    setForm({ slug: b.slug, name: b.name, logo: b.logo ?? "", coverColor: b.coverColor, description: b.description ?? "", heroText: b.heroText ?? "", founded: b.founded ?? "", origin: b.origin ?? "", featured: b.featured, sortOrder: b.sortOrder, active: b.active });
    setCreating(false);
  };

  const openCreate = () => { setEditBrand(null); setForm(emptyForm()); setCreating(true); };
  const close = () => { setEditBrand(null); setCreating(false); setForm(emptyForm()); };

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.name) { toast({ title: "Marka adı gerekli", variant: "destructive" }); return; }
    if (!editBrand && !form.slug) { toast({ title: "Slug gerekli", variant: "destructive" }); return; }
    setSaving(true);
    try {
      if (editBrand) {
        const updated = await api(`brand-pages/${editBrand.id}`, { method: "PUT", body: JSON.stringify(form) });
        setBrands(prev => prev.map(b => b.id === editBrand.id ? updated : b));
        toast({ title: "✓ Marka güncellendi" });
      } else {
        const created = await api("brand-pages", { method: "POST", body: JSON.stringify(form) });
        setBrands(prev => [...prev, created]);
        toast({ title: "✓ Marka oluşturuldu" });
      }
      close();
    } catch (e: any) { toast({ title: "Hata", description: e?.message, variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const remove = async (id: number) => {
    if (!confirm("Markayı silmek istiyor musun?")) return;
    setDeleting(s => new Set(s).add(id));
    try {
      await api(`brand-pages/${id}`, { method: "DELETE" });
      setBrands(b => b.filter(x => x.id !== id));
      toast({ title: "Silindi" });
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setDeleting(s => { const n = new Set(s); n.delete(id); return n; }); }
  };

  const isOpen = !!editBrand || creating;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest">/// MARKA YÖNETİMİ</div>
          <h2 className="font-mono font-black text-xl text-white">Marka Sayfaları</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="p-1.5 border border-white/10 text-white/30 hover:text-primary hover:border-primary/40 transition-all" style={{ clipPath: clip(4) }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button onClick={openCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
            style={{ clipPath: clip(6) }}>
            <Plus className="h-3.5 w-3.5" /> Yeni Marka
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      {brands.length > 0 && (() => {
        const active = brands.filter(b => b.active).length;
        const featured = brands.filter(b => b.featured).length;
        const inactive = brands.length - active;
        const stats = [
          { label: "Toplam Marka", value: brands.length, color: "#00ff41" },
          { label: "Aktif", value: active, color: "#22c55e" },
          { label: "Öne Çıkan", value: featured, color: "#f59e0b" },
          { label: "Pasif", value: inactive, color: "#6b7280" },
        ];
        return (
          <div className="grid grid-cols-4 gap-2">
            {stats.map(s => (
              <div key={s.label} className="border border-white/6 p-3 text-center" style={{ clipPath: clip(8), background: `${s.color}08` }}>
                <div className="font-mono font-black text-xl" style={{ color: s.color }}>{s.value}</div>
                <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        );
      })()}

      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="border border-primary/30 bg-[#0a0a0a] p-5 space-y-3" style={{ clipPath: clip(12) }}>
            <div className="flex items-center justify-between mb-2">
              <div className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-widest">
                {editBrand ? "MARKA DÜZENLE" : "YENİ MARKA"}
              </div>
              <button onClick={close} className="text-white/20 hover:text-white"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {!editBrand && (
                <div>
                  <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Slug</div>
                  <input value={form.slug} onChange={e => set("slug", e.target.value.toLowerCase().replace(/\s/g, "-"))}
                    className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                    style={{ clipPath: clip(5) }} placeholder="asus-rog" />
                </div>
              )}
              <div className={!editBrand ? "" : "col-span-1"}>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Marka Adı</div>
                <input value={form.name} onChange={e => set("name", e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                  style={{ clipPath: clip(5) }} placeholder="ASUS ROG" />
              </div>
              <div>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Hero Metin</div>
                <input value={form.heroText} onChange={e => set("heroText", e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                  style={{ clipPath: clip(5) }} placeholder="Republic of Gamers" />
              </div>
              <div>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Renk</div>
                <div className="flex items-center gap-2">
                  <input type="color" value={form.coverColor} onChange={e => set("coverColor", e.target.value)} className="w-8 h-8 rounded border-0 cursor-pointer bg-transparent" />
                  <input value={form.coverColor} onChange={e => set("coverColor", e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                    style={{ clipPath: clip(5) }} />
                </div>
              </div>
              <div>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Kuruluş</div>
                <input value={form.founded} onChange={e => set("founded", e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                  style={{ clipPath: clip(5) }} placeholder="1989" />
              </div>
              <div>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Köken</div>
                <input value={form.origin} onChange={e => set("origin", e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                  style={{ clipPath: clip(5) }} placeholder="Tayvan" />
              </div>
              <div className="col-span-2">
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Açıklama</div>
                <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3}
                  className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors resize-none"
                  style={{ clipPath: clip(5) }} placeholder="Marka hakkında açıklama..." />
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-4">
                {[["featured","Öne Çıkan"],["active","Aktif"]].map(([k, lbl]) => (
                  <button key={k} type="button" onClick={() => set(k, !form[k as keyof typeof form])}
                    className="text-[10px] font-mono transition-colors flex items-center gap-2"
                    style={{ color: form[k as keyof typeof form] ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                    <div className="w-8 h-4 border border-current relative" style={{ background: form[k as keyof typeof form] ? "rgba(0,255,65,0.15)" : "transparent" }}>
                      <div className="absolute top-0.5 h-3 w-3 transition-all" style={{ left: form[k as keyof typeof form] ? "calc(100% - 14px)" : "2px", background: form[k as keyof typeof form] ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
                    </div>
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={close} className="px-3 py-1.5 text-[10px] font-mono text-white/30 border border-white/10 hover:border-white/30 transition-colors" style={{ clipPath: clip(5) }}>İptal</button>
                <button onClick={save} disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-[10px] font-mono font-black uppercase text-black bg-primary hover:bg-primary/90 transition-colors disabled:opacity-60"
                  style={{ clipPath: clip(5) }}>
                  <Save className="h-3 w-3" />{saving ? "..." : "Kaydet"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-white/3 animate-pulse" style={{ clipPath: clip(8) }} />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <AnimatePresence>
            {brands.map(brand => (
              <motion.div key={brand.id}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}
                className="p-4 border border-white/8 hover:border-primary/20 transition-colors relative overflow-hidden group"
                style={{ clipPath: clip(10), background: `linear-gradient(135deg, #0d0d0d 0%, ${brand.coverColor}06 100%)` }}>
                <div className="absolute top-0 left-0 w-1 h-full" style={{ background: brand.coverColor + "60" }} />
                <div className="pl-3 flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-black text-sm" style={{ color: brand.coverColor }}>{brand.name}</span>
                      {brand.featured && <span className="text-[7px] font-mono px-1 py-0.5 bg-primary/10 text-primary border border-primary/20">ÖNE ÇIKAN</span>}
                      {!brand.active && <span className="text-[7px] font-mono px-1 py-0.5 bg-secondary/10 text-secondary border border-secondary/20">PASİF</span>}
                    </div>
                    {brand.heroText && <div className="text-[9px] text-white/30 font-mono">{brand.heroText}</div>}
                    <div className="text-[8px] text-white/20 font-mono mt-0.5">{brand.slug} {brand.origin && `• ${brand.origin}`} {brand.founded && `• ${brand.founded}`}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(brand)} className="p-1.5 text-white/30 hover:text-primary transition-colors border border-white/8 hover:border-primary/30" style={{ clipPath: clip(4) }}>
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => remove(brand.id)} disabled={deleting.has(brand.id)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors border border-white/8 hover:border-red-400/30 disabled:opacity-30" style={{ clipPath: clip(4) }}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
