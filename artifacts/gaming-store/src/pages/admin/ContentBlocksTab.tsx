import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, RefreshCw, Save, X, Check, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const clip = (n = 8) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

interface ContentBlock {
  id: number; key: string; title: string; blockType: string;
  content: string; active: boolean; sortOrder: number; updatedAt: string;
}

const emptyForm = () => ({ key: "", title: "", blockType: "text", content: "", active: true, sortOrder: 0 });

interface Props { toast: (t: any) => void; api: (p: string, o?: RequestInit) => Promise<any>; }

export function ContentBlocksTab({ toast, api }: Props) {
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [editBlock, setEditBlock] = useState<ContentBlock | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Set<number>>(new Set());

  const load = async () => {
    setLoading(true);
    try { setBlocks(await api("content-blocks")); } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openEdit = (b: ContentBlock) => {
    setEditBlock(b);
    setForm({ key: b.key, title: b.title, blockType: b.blockType, content: b.content, active: b.active, sortOrder: b.sortOrder });
    setCreating(false);
  };

  const openCreate = () => {
    setEditBlock(null);
    setForm(emptyForm());
    setCreating(true);
  };

  const close = () => { setEditBlock(null); setCreating(false); setForm(emptyForm()); };

  const save = async () => {
    if (!form.title) { toast({ title: "Başlık gerekli", variant: "destructive" }); return; }
    setSaving(true);
    try {
      if (editBlock) {
        const updated = await api(`content-blocks/${editBlock.id}`, { method: "PUT", body: JSON.stringify(form) });
        setBlocks(prev => prev.map(b => b.id === editBlock.id ? updated : b));
        toast({ title: "✓ Blok güncellendi" });
      } else {
        if (!form.key) { toast({ title: "Key gerekli", variant: "destructive" }); setSaving(false); return; }
        const created = await api("content-blocks", { method: "POST", body: JSON.stringify(form) });
        setBlocks(prev => [...prev, created]);
        toast({ title: "✓ Blok oluşturuldu" });
      }
      close();
    } catch (e: any) { toast({ title: "Hata", description: e?.message, variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const remove = async (id: number) => {
    if (!confirm("Bloğu silmek istiyor musun?")) return;
    setDeleting(s => new Set(s).add(id));
    try {
      await api(`content-blocks/${id}`, { method: "DELETE" });
      setBlocks(b => b.filter(x => x.id !== id));
      toast({ title: "Silindi" });
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setDeleting(s => { const n = new Set(s); n.delete(id); return n; }); }
  };

  const isOpen = !!editBlock || creating;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest">/// İÇERİK</div>
          <h2 className="font-mono font-black text-xl text-white">İçerik Blok Yöneticisi</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="p-1.5 border border-white/10 text-white/30 hover:text-primary hover:border-primary/40 transition-all" style={{ clipPath: clip(4) }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button onClick={openCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
            style={{ clipPath: clip(6) }}>
            <Plus className="h-3.5 w-3.5" /> Yeni Blok
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      {blocks.length > 0 && (() => {
        const active = blocks.filter(b => b.active).length;
        const passive = blocks.length - active;
        const types = [...new Set(blocks.map(b => b.blockType))];
        const stats = [
          { label: "Toplam Blok", value: blocks.length, color: "#00ff41" },
          { label: "Aktif", value: active, color: "#22c55e" },
          { label: "Pasif", value: passive, color: "#6b7280" },
          { label: "Blok Tipi", value: types.length, color: "#3b82f6" },
        ];
        return (
          <div className="grid grid-cols-4 gap-2">
            {stats.map(s => (
              <div key={s.label} className="border border-white/6 p-3 text-center" style={{ clipPath: clip(8), background: `${s.color}08` }}>
                <div className="font-mono font-black text-lg" style={{ color: s.color }}>{s.value}</div>
                <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Form Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="border border-primary/30 bg-[#0a0a0a] p-5 space-y-3" style={{ clipPath: clip(12) }}>
            <div className="flex items-center justify-between mb-2">
              <div className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-widest">
                {editBlock ? "BLOK DÜZENLE" : "YENİ BLOK"}
              </div>
              <button onClick={close} className="text-white/20 hover:text-white"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {!editBlock && (
                <div>
                  <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Key (slug)</div>
                  <input value={form.key} onChange={e => setForm(f => ({ ...f, key: e.target.value.toLowerCase().replace(/\s/g, "_") }))}
                    className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                    style={{ clipPath: clip(5) }} placeholder="hero_announcement" />
                </div>
              )}
              <div className={editBlock ? "col-span-2" : ""}>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Başlık</div>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                  style={{ clipPath: clip(5) }} placeholder="Başlık..." />
              </div>
              <div>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Tür</div>
                <select value={form.blockType} onChange={e => setForm(f => ({ ...f, blockType: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/60 outline-none focus:border-primary/50 transition-colors"
                  style={{ clipPath: clip(5) }}>
                  <option value="text">Metin</option>
                  <option value="html">HTML</option>
                  <option value="json">JSON</option>
                  <option value="markdown">Markdown</option>
                </select>
              </div>
              <div>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Sıra</div>
                <input type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors"
                  style={{ clipPath: clip(5) }} />
              </div>
            </div>
            <div>
              <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">İçerik</div>
              <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={4}
                className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors resize-none"
                style={{ clipPath: clip(5) }} placeholder="İçeriği buraya girin..." />
            </div>
            <div className="flex items-center justify-between pt-1">
              <button type="button" onClick={() => setForm(f => ({ ...f, active: !f.active }))}
                className="text-[10px] font-mono transition-colors flex items-center gap-2"
                style={{ color: form.active ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                <div className="w-8 h-4 border border-current relative" style={{ background: form.active ? "rgba(0,255,65,0.15)" : "transparent" }}>
                  <div className="absolute top-0.5 h-3 w-3 transition-all" style={{ left: form.active ? "calc(100% - 14px)" : "2px", background: form.active ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
                </div>
                {form.active ? "Aktif" : "Pasif"}
              </button>
              <div className="flex gap-2">
                <button onClick={close} className="px-3 py-1.5 text-[10px] font-mono text-white/30 border border-white/10 hover:border-white/30 transition-colors" style={{ clipPath: clip(5) }}>İptal</button>
                <button onClick={save} disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-[10px] font-mono font-black uppercase text-black bg-primary hover:bg-primary/90 transition-colors disabled:opacity-60"
                  style={{ clipPath: clip(5) }}>
                  <Save className="h-3 w-3" />{saving ? "Kaydediliyor..." : "Kaydet"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blocks list */}
      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-14 bg-white/3 animate-pulse" style={{ clipPath: clip(8) }} />)}</div>
      ) : blocks.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-white/8" style={{ clipPath: clip(12) }}>
          <Layers className="h-10 w-10 text-white/10 mx-auto mb-3" />
          <p className="text-[10px] font-mono text-white/20">İçerik bloğu bulunamadı</p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {blocks.map(block => (
              <motion.div key={block.id}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-4 p-3 border border-white/8 hover:border-primary/20 transition-colors group"
                style={{ clipPath: clip(8) }}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-bold text-white/70">{block.title}</span>
                    <span className="text-[8px] font-mono px-1.5 py-0.5 border" style={{ borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.3)" }}>{block.blockType}</span>
                    {!block.active && <span className="text-[8px] font-mono px-1.5 py-0.5 border border-secondary/30 text-secondary/60">Pasif</span>}
                  </div>
                  <div className="text-[9px] font-mono text-white/25 truncate max-w-xs">{block.content.slice(0, 80)}{block.content.length > 80 ? "..." : ""}</div>
                </div>
                <div className="shrink-0 text-[8px] font-mono text-white/20 hidden md:block">
                  {block.key}
                </div>
                <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(block)}
                    className="p-1.5 text-white/30 hover:text-primary transition-colors border border-white/8 hover:border-primary/30"
                    style={{ clipPath: clip(4) }}>
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => remove(block.id)} disabled={deleting.has(block.id)}
                    className="p-1.5 text-white/20 hover:text-red-400 transition-colors border border-white/8 hover:border-red-400/30 disabled:opacity-30"
                    style={{ clipPath: clip(4) }}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
