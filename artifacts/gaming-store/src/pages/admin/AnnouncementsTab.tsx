import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Save, X, ToggleLeft, ToggleRight, RefreshCw, Megaphone, GripVertical, ExternalLink, Edit } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function GInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <input className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props} />
    </div>
  );
}

function Btn({ children, variant = "primary", className = "", disabled, onClick, type = "button" }: {
  children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "warning";
  className?: string; disabled?: boolean; onClick?: () => void; type?: "button" | "submit";
}) {
  const s = {
    primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" },
    danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" },
    warning: { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" },
    ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" },
  };
  return <button type={type} onClick={onClick} disabled={disabled} className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40 ${className}`} style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

const ICON_OPTIONS = ["⚡", "🚀", "🔥", "🎮", "⭐", "💥", "🏆", "🎁", "💰", "🛒", "📦", "🎯", "✅", "❄️", "🌟"];
const COLOR_PRESETS = [
  { color: "#00ff41", bg: "rgba(0,255,65,0.08)", label: "Yeşil" },
  { color: "#f59e0b", bg: "rgba(245,158,11,0.08)", label: "Amber" },
  { color: "#ef4444", bg: "rgba(239,68,68,0.06)", label: "Kırmızı" },
  { color: "#3b82f6", bg: "rgba(59,130,246,0.08)", label: "Mavi" },
  { color: "#a78bfa", bg: "rgba(167,139,250,0.06)", label: "Mor" },
  { color: "#ec4899", bg: "rgba(236,72,153,0.06)", label: "Pembe" },
  { color: "#06b6d4", bg: "rgba(6,182,212,0.06)", label: "Cyan" },
];

const EMPTY_FORM = { message: "", link: "", linkText: "", color: "#00ff41", bgColor: "rgba(0,255,65,0.08)", icon: "⚡", active: true, sortOrder: 0 };

export function AnnouncementsTab({ toast, api }: { toast: any; api: (path: string, opts?: RequestInit) => Promise<any> }) {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetch(`${BASE}/api/admin/announcements`, { headers: { "X-Admin-Token": localStorage.getItem("tg_admin_token") ?? "" } }).then(r => r.json());
      setAnnouncements(data);
    } catch { toast({ title: "Yüklenemedi", variant: "destructive" }); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = async (id: number) => {
    try {
      await fetch(`${BASE}/api/admin/announcements/${id}/toggle`, { method: "PATCH", headers: { "X-Admin-Token": localStorage.getItem("tg_admin_token") ?? "" } });
      load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
  };

  const remove = async (id: number) => {
    try {
      await fetch(`${BASE}/api/admin/announcements/${id}`, { method: "DELETE", headers: { "X-Admin-Token": localStorage.getItem("tg_admin_token") ?? "" } });
      toast({ title: "✓ Duyuru silindi" });
      load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
  };

  const save = async () => {
    if (!form?.message) return;
    setSaving(true);
    try {
      const token = localStorage.getItem("tg_admin_token") ?? "";
      if (form.id) {
        await fetch(`${BASE}/api/admin/announcements/${form.id}`, { method: "PUT", headers: { "Content-Type": "application/json", "X-Admin-Token": token }, body: JSON.stringify(form) });
        toast({ title: "✓ Duyuru güncellendi" });
      } else {
        await fetch(`${BASE}/api/admin/announcements`, { method: "POST", headers: { "Content-Type": "application/json", "X-Admin-Token": token }, body: JSON.stringify(form) });
        toast({ title: "✓ Duyuru eklendi" });
      }
      setForm(null);
      load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const activeCount = announcements.filter(a => a.active).length;
  const passiveCount = announcements.filter(a => !a.active).length;
  const withLinkCount = announcements.filter(a => !!a.link).length;
  const colorDist = announcements.reduce((acc, a) => { acc[a.color] = (acc[a.color] ?? 0) + 1; return acc; }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// İLETİŞİM YÖNETIMI</div>
          <h1 className="font-black text-2xl tracking-wider mt-0.5">DUYURULAR</h1>
          <div className="text-[9px] text-white/25 font-mono mt-1">{activeCount} aktif duyuru — sitede üst barda görünür</div>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="p-2 text-white/30 hover:text-primary border border-white/8 transition-colors" style={{ clipPath: clip(5) }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <Btn onClick={() => setForm({ ...EMPTY_FORM })}><Plus className="h-3 w-3 inline mr-1" />Duyuru Ekle</Btn>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Aktif", value: activeCount, color: "#00ff41" },
          { label: "Pasif", value: passiveCount, color: "rgba(255,255,255,0.25)" },
          { label: "Linkli", value: withLinkCount, color: "#3b82f6" },
          { label: "Toplam", value: announcements.length, color: "#f59e0b" },
        ].map(s => (
          <div key={s.label} className="p-3 border border-white/6 text-center" style={{ clipPath: clip(8) }}>
            <div className="font-mono font-black text-2xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Color theme distribution */}
      {announcements.length > 0 && (
        <div className="border border-white/6 p-4" style={{ clipPath: clip(8) }}>
          <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-3">/// RENK TEMA DAĞILIMI</div>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(colorDist) as [string, number][]).map(([color, count]) => {
              const preset = COLOR_PRESETS.find(p => p.color === color);
              return (
                <div key={color} className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/6 text-[8px] font-mono" style={{ clipPath: clip(4) }}>
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span style={{ color }}>{preset?.label ?? color}</span>
                  <span className="text-white/25">{count}x</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Preview bar */}
      {announcements.filter(a => a.active).length > 0 && (
        <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(8) }}>
          <div className="text-[8px] font-mono text-white/25 px-3 pt-3 uppercase tracking-widest">/// ÖNİZLEME — aktif duyurular</div>
          <div className="p-3 space-y-1.5">
            {announcements.filter(a => a.active).slice(0, 3).map(a => (
              <div key={a.id} className="flex items-center gap-2 px-3 py-2 text-[10px] font-mono" style={{ background: a.bgColor, borderLeft: `2px solid ${a.color}` }}>
                <span>{a.icon}</span>
                <span style={{ color: a.color }}>{a.message}</span>
                {a.link && <span className="opacity-50 ml-auto">[{a.linkText || a.link}]</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form */}
      <AnimatePresence>
        {form !== null && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="border border-primary/20 bg-primary/3 p-5 space-y-4" style={{ clipPath: clip(12) }}>
            <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">{form.id ? "/// DUYURU DÜZENLE" : "/// YENİ DUYURU"}</div>

            <GInput label="Mesaj *" value={form.message} onChange={e => setForm((f: any) => ({ ...f, message: e.target.value }))} placeholder="⚡ RTX 4090'da %10 indirim — bugün sona eriyor!" />

            <div className="grid grid-cols-2 gap-3">
              <GInput label="Link URL (opsiyonel)" value={form.link || ""} onChange={e => setForm((f: any) => ({ ...f, link: e.target.value }))} placeholder="/products?category=gpu" />
              <GInput label="Link Metni (opsiyonel)" value={form.linkText || ""} onChange={e => setForm((f: any) => ({ ...f, linkText: e.target.value }))} placeholder="İncele" />
            </div>

            {/* Icon selection */}
            <div>
              <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-2">İkon Seç</div>
              <div className="flex flex-wrap gap-1.5">
                {ICON_OPTIONS.map(icon => (
                  <button key={icon} onClick={() => setForm((f: any) => ({ ...f, icon }))}
                    className="w-8 h-8 flex items-center justify-center text-base border transition-all"
                    style={{ borderColor: form.icon === icon ? "rgba(0,255,65,0.6)" : "rgba(255,255,255,0.08)", background: form.icon === icon ? "rgba(0,255,65,0.12)" : "transparent" }}>
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Color presets */}
            <div>
              <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-2">Renk Teması</div>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map(preset => (
                  <button key={preset.color} onClick={() => setForm((f: any) => ({ ...f, color: preset.color, bgColor: preset.bg }))}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-mono border transition-all"
                    style={{ borderColor: form.color === preset.color ? preset.color : "rgba(255,255,255,0.08)", background: form.color === preset.color ? `${preset.color}15` : "transparent", color: preset.color }}>
                    <div className="w-2 h-2 rounded-full" style={{ background: preset.color }} />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <GInput label="Sıra No" type="number" value={form.sortOrder} onChange={e => setForm((f: any) => ({ ...f, sortOrder: Number(e.target.value) }))} />
              <div className="col-span-2 flex items-end gap-2">
                <button onClick={() => setForm((f: any) => ({ ...f, active: !f.active }))}
                  className={`flex items-center gap-2 px-3 py-2 border text-[9px] font-mono transition-all`}
                  style={{ clipPath: clip(4), background: form.active ? "rgba(0,255,65,0.12)" : "transparent", borderColor: form.active ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.1)", color: form.active ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                  {form.active ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                  {form.active ? "Aktif" : "Pasif"}
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <Btn onClick={save} disabled={saving}><Save className="h-3 w-3 inline mr-1" />{saving ? "Kaydediliyor..." : "Kaydet"}</Btn>
              <Btn variant="ghost" onClick={() => setForm(null)}><X className="h-3 w-3 inline mr-1" />İptal</Btn>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Announcement list */}
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-2">
          {announcements.map(a => (
            <motion.div key={a.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="border p-4 flex items-center gap-4 transition-colors group"
              style={{ clipPath: clip(10), borderColor: a.active ? `${a.color}25` : "rgba(255,255,255,0.06)", background: a.active ? `${a.color}04` : "transparent" }}>

              {/* Drag handle (visual only) */}
              <GripVertical className="h-4 w-4 text-white/10 group-hover:text-white/25 transition-colors shrink-0 cursor-grab" />

              {/* Icon + color dot */}
              <div className="w-8 h-8 flex items-center justify-center border shrink-0" style={{ borderColor: `${a.color}30`, background: a.bgColor }}>
                <span className="text-base">{a.icon}</span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-mono text-white/80 truncate">{a.message}</div>
                {a.link && (
                  <div className="flex items-center gap-1 mt-0.5 text-[9px] font-mono" style={{ color: `${a.color}60` }}>
                    <ExternalLink className="h-2.5 w-2.5" />
                    <span className="truncate">{a.link}</span>
                    {a.linkText && <span className="text-white/25 ml-1">— "{a.linkText}"</span>}
                  </div>
                )}
              </div>

              {/* Sort order badge */}
              <div className="text-[9px] font-mono text-white/20 shrink-0">#{a.sortOrder}</div>

              {/* Status */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: a.active ? a.color : "rgba(255,255,255,0.15)", boxShadow: a.active ? `0 0 4px ${a.color}` : "none" }} />
                <span className="text-[8px] font-mono" style={{ color: a.active ? a.color : "rgba(255,255,255,0.2)" }}>{a.active ? "Aktif" : "Pasif"}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-1.5 shrink-0">
                <Btn variant={a.active ? "warning" : "primary"} onClick={() => toggle(a.id)}>
                  {a.active ? <ToggleLeft className="h-3 w-3" /> : <ToggleRight className="h-3 w-3" />}
                </Btn>
                <Btn onClick={() => setForm({ ...a })}><Edit className="h-3 w-3" /></Btn>
                <Btn variant="danger" onClick={() => remove(a.id)}><Trash2 className="h-3 w-3" /></Btn>
              </div>
            </motion.div>
          ))}
          {announcements.length === 0 && (
            <div className="text-center py-16 text-white/20 border border-white/6 font-mono" style={{ clipPath: clip(10) }}>
              <Megaphone className="h-8 w-8 mx-auto mb-3 opacity-20" />
              <div>Henüz duyuru eklenmedi</div>
              <div className="text-[9px] mt-1">Duyurular sitenin üst scrolling bar'ında görünür</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
