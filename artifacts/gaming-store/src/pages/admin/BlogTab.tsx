import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Plus, Edit, Trash2, Eye, X, Loader2 } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const CAT_MAP: Record<string, string> = {
  rehber: "Rehber", haber: "Haber", inceleme: "İnceleme", karsilastirma: "Karşılaştırma"
};

const emptyForm = () => ({
  slug: "", title: "", excerpt: "", content: "", category: "rehber",
  tags: "", author: "Tekden Gaming", imageUrl: "", published: false, featured: false,
  readingTime: "5", metaTitle: "", metaDescription: ""
});

export function BlogTab({ toast, api }: { toast: any; api: any }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"new" | "edit" | null>(null);
  const [editPost, setEditPost] = useState<any>(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try { setPosts(await api("blog")); }
    catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm()); setEditPost(null); setModal("new"); };
  const openEdit = (p: any) => {
    setEditPost(p);
    setForm({ slug: p.slug, title: p.title, excerpt: p.excerpt || "", content: p.content, category: p.category, tags: p.tags || "", author: p.author, imageUrl: p.imageUrl || "", published: p.published, featured: p.featured, readingTime: String(p.readingTime), metaTitle: p.metaTitle || "", metaDescription: p.metaDescription || "" });
    setModal("edit");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editPost) {
        await api(`blog/${editPost.id}`, { method: "PATCH", body: JSON.stringify(form) });
        toast({ title: "✓ Yazı güncellendi" });
      } else {
        await api("blog", { method: "POST", body: JSON.stringify(form) });
        toast({ title: "✓ Yazı oluşturuldu" });
      }
      setModal(null); load();
    } catch (err: any) { toast({ title: err.message || "Hata", variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu yazıyı silmek istediğinizden emin misiniz?")) return;
    await api(`blog/${id}`, { method: "DELETE" });
    toast({ title: "✓ Silindi" }); load();
  };

  const togglePublish = async (p: any) => {
    await api(`blog/${p.id}`, { method: "PATCH", body: JSON.stringify({ published: !p.published, slug: p.slug, title: p.title, content: p.content, category: p.category, author: p.author }) });
    load();
  };

  const filtered = filter === "all" ? posts : filter === "published" ? posts.filter(p => p.published) : posts.filter(p => !p.published);

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-mono font-black text-lg tracking-wider">BLOG / İÇERİK</h2>
          <p className="text-[10px] text-white/30 font-mono mt-0.5">SEO odaklı rehber ve haber yazıları</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-mono font-black text-black bg-primary hover:bg-primary/90 transition-colors" style={{ clipPath: clip(6) }}>
          <Plus className="h-3 w-3" /> Yeni Yazı
        </button>
      </div>

      {/* Stats strip */}
      {posts.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Toplam Yazı", value: posts.length, color: "#00ff41" },
            { label: "Yayında", value: posts.filter(p => p.published).length, color: "#3b82f6" },
            { label: "Taslak", value: posts.filter(p => !p.published).length, color: "#f59e0b" },
            { label: "Toplam Görüntülenme", value: posts.reduce((a, p) => a + (p.viewCount || 0), 0).toLocaleString("tr-TR"), color: "#a78bfa" },
          ].map(s => (
            <div key={s.label} className="p-3 border border-white/6 text-center" style={{ clipPath: clip(6) }}>
              <div className="font-mono font-black text-xl" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Category distribution */}
      {posts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(CAT_MAP).map(([key, label]) => {
            const count = posts.filter(p => p.category === key).length;
            return count > 0 ? (
              <button key={key} onClick={() => setFilter(key === filter ? "all" : key)}
                className={`flex items-center gap-1.5 px-2.5 py-1 border text-[9px] font-mono transition-colors ${filter === key ? "border-primary/40 text-primary bg-primary/5" : "border-white/8 text-white/30 hover:border-white/20"}`}
                style={{ clipPath: clip(4) }}>
                {label} <span className="opacity-60">({count})</span>
              </button>
            ) : null;
          })}
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-2">
        {[{ v: "all", l: "Tümü" }, { v: "published", l: "Yayında" }, { v: "draft", l: "Taslak" }].map(f => (
          <button key={f.v} onClick={() => setFilter(f.v)}
            className={`text-[9px] font-mono px-2.5 py-1 border transition-colors ${filter === f.v ? "border-primary/50 text-primary bg-primary/5" : "border-white/10 text-white/30 hover:border-white/25"}`}
            style={{ clipPath: clip(4) }}>{f.l}</button>
        ))}
        <span className="text-[9px] text-white/20 font-mono ml-2">{filtered.length} yazı</span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary/40" /></div>
      ) : (
        <div className="grid gap-3">
          {filtered.map(p => (
            <div key={p.id} className="flex items-start gap-4 p-4 border border-white/8 hover:border-white/15 transition-colors" style={{ clipPath: clip(8) }}>
              {p.imageUrl && <img src={p.imageUrl} alt="" className="w-16 h-16 object-cover shrink-0 border border-white/8" />}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[8px] px-1.5 py-0.5 font-black font-mono text-primary/60 border border-primary/20 bg-primary/5">
                    {CAT_MAP[p.category] ?? p.category}
                  </span>
                  {p.featured && <span className="text-[8px] px-1.5 py-0.5 font-mono text-yellow-400/60 border border-yellow-400/20 bg-yellow-400/5">Öne Çıkan</span>}
                  <span className={`text-[8px] px-1.5 py-0.5 font-mono font-black ${p.published ? "text-primary border border-primary/20" : "text-white/25 border border-white/10"}`}>
                    {p.published ? "● Yayında" : "○ Taslak"}
                  </span>
                </div>
                <div className="font-mono font-black text-sm text-white/80 truncate">{p.title}</div>
                <div className="text-[10px] text-white/35 mt-0.5 line-clamp-1">{p.excerpt}</div>
                <div className="flex items-center gap-3 mt-2 text-[8px] text-white/25 font-mono">
                  <span><Eye className="h-2.5 w-2.5 inline mr-1" />{p.viewCount}</span>
                  <span>{p.readingTime} dk okuma</span>
                  <span>{new Date(p.createdAt).toLocaleDateString("tr-TR")}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => togglePublish(p)}
                  className={`text-[8px] font-mono px-2 py-1 border transition-colors ${p.published ? "border-secondary/30 text-secondary hover:bg-secondary/5" : "border-primary/30 text-primary hover:bg-primary/5"}`}
                  style={{ clipPath: clip(4) }}>
                  {p.published ? "Gizle" : "Yayınla"}
                </button>
                <button onClick={() => openEdit(p)} className="p-1.5 text-white/30 hover:text-white border border-white/8 hover:border-white/20 transition-colors" style={{ clipPath: clip(4) }}>
                  <Edit className="h-3 w-3" />
                </button>
                <button onClick={() => handleDelete(p.id)} className="p-1.5 text-red-400/40 hover:text-red-400 border border-white/8 hover:border-red-400/30 transition-colors" style={{ clipPath: clip(4) }}>
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="py-12 text-center text-white/20 font-mono text-xs">Yazı bulunamadı</div>}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModal(null)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto border border-primary/30 bg-[#080808]" style={{ clipPath: clip(16) }}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 sticky top-0 bg-[#080808] z-10">
              <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" /><span className="font-mono font-black">{modal === "edit" ? "YAZIY DÜZENLE" : "YENİ YAZI"}</span></div>
              <button onClick={() => setModal(null)}><X className="h-4 w-4 text-white/30 hover:text-white" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Başlık *</label>
                  <input required value={form.title} onChange={e => { set("title", e.target.value); if (!editPost) set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9ğüşıöç]+/g, "-").replace(/^-|-$/g, "")); }}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Slug *</label>
                  <input required value={form.slug} onChange={e => set("slug", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Kategori</label>
                  <select value={form.category} onChange={e => set("category", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }}>
                    {Object.entries(CAT_MAP).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Özet</label>
                  <input value={form.excerpt} onChange={e => set("excerpt", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Görsel URL</label>
                  <input value={form.imageUrl} onChange={e => set("imageUrl", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Okuma Süresi (dk)</label>
                  <input type="number" value={form.readingTime} onChange={e => set("readingTime", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
                <div className="col-span-2">
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">İçerik *</label>
                  <textarea required rows={8} value={form.content} onChange={e => set("content", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono resize-y" style={{ clipPath: clip(5) }} />
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Meta Başlık</label>
                  <input value={form.metaTitle} onChange={e => set("metaTitle", e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
                <div>
                  <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Etiketler</label>
                  <input value={form.tags} onChange={e => set("tags", e.target.value)} placeholder="gpu,nvidia,inceleme"
                    className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
                </div>
              </div>
              <div className="flex items-center gap-6">
                {[{ k: "published", l: "Yayınla" }, { k: "featured", l: "Öne Çıkar" }].map(({ k, l }) => (
                  <button key={k} type="button" onClick={() => set(k, !(form as any)[k])}
                    className="flex items-center gap-2 text-xs font-mono transition-colors"
                    style={{ color: (form as any)[k] ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                    <div className="w-7 h-4 border border-current relative transition-colors" style={{ background: (form as any)[k] ? "rgba(0,255,65,0.15)" : "transparent" }}>
                      <div className="absolute top-0.5 h-3 w-3 transition-all" style={{ left: (form as any)[k] ? "calc(100% - 14px)" : "2px", background: "currentColor" }} />
                    </div>
                    {l}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="flex-1 py-2.5 text-[10px] font-mono font-black text-black bg-primary hover:bg-primary/90 disabled:opacity-50" style={{ clipPath: clip(6) }}>
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </button>
                <button type="button" onClick={() => setModal(null)} className="px-6 py-2.5 text-[10px] font-mono text-white/40 border border-white/10 hover:border-white/20" style={{ clipPath: clip(6) }}>İptal</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
