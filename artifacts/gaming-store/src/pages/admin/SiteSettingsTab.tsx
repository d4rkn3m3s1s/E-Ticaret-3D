import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Save, RefreshCw, Settings, Globe, Mail, Phone, MapPin, Clock, Package, DollarSign, Eye, Zap, Instagram, Twitter, Youtube } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const TOKEN = () => localStorage.getItem("tg_admin_token") ?? "";

function GInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <input className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props} />
    </div>
  );
}

function Toggle({ value, onChange, label, description }: { value: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <div className="flex items-start justify-between p-3 border border-white/6 group" style={{ clipPath: clip(6) }}>
      <div>
        <div className="text-[10px] font-mono font-black text-white/70">{label}</div>
        {description && <div className="text-[8px] text-white/25 mt-0.5 font-mono">{description}</div>}
      </div>
      <button onClick={() => onChange(!value)} className="flex items-center gap-2 ml-4 shrink-0" style={{ color: value ? "#00ff41" : "rgba(255,255,255,0.2)" }}>
        <div className="w-10 h-5 border border-current relative transition-colors" style={{ background: value ? "rgba(0,255,65,0.15)" : "transparent" }}>
          <div className="absolute top-0.5 h-4 w-4 transition-all" style={{ left: value ? "calc(100% - 18px)" : "2px", background: value ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
        </div>
        <span className="text-[9px] font-mono font-black">{value ? "Açık" : "Kapalı"}</span>
      </button>
    </div>
  );
}

const CATEGORIES = [
  { key: "general", label: "Genel", icon: Settings, color: "#00ff41" },
  { key: "contact", label: "İletişim", icon: Phone, color: "#3b82f6" },
  { key: "shipping", label: "Kargo", icon: Package, color: "#f59e0b" },
  { key: "finance", label: "Finans", icon: DollarSign, color: "#a78bfa" },
  { key: "social", label: "Sosyal Medya", icon: Globe, color: "#ec4899" },
  { key: "ui", label: "Arayüz", icon: Eye, color: "#06b6d4" },
  { key: "inventory", label: "Envanter", icon: Zap, color: "#84cc16" },
  { key: "system", label: "Sistem", icon: Settings, color: "#ef4444" },
];

export function SiteSettingsTab({ toast }: { toast: any }) {
  const [settings, setSettings] = useState<any[]>([]);
  const [edited, setEdited] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeCategory, setActiveCategory] = useState("general");
  const [hasChanges, setHasChanges] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetch(`${BASE}/api/admin/site-settings`, { headers: { "X-Admin-Token": TOKEN() } }).then(r => r.json());
      setSettings(Array.isArray(data) ? data : []);
      setEdited({});
      setHasChanges(false);
    } catch { toast({ title: "Yüklenemedi", variant: "destructive" }); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleChange = (key: string, value: string) => {
    setEdited(e => ({ ...e, [key]: value }));
    setHasChanges(true);
  };

  const handleToggle = (key: string, current: string) => {
    const newVal = current === "true" ? "false" : "true";
    handleChange(key, newVal);
  };

  const save = async () => {
    if (!hasChanges) return;
    setSaving(true);
    try {
      await fetch(`${BASE}/api/admin/site-settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Admin-Token": TOKEN() },
        body: JSON.stringify(edited),
      });
      toast({ title: "✓ Ayarlar kaydedildi" });
      load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const getValue = (setting: any) => edited[setting.key] !== undefined ? edited[setting.key] : setting.value;

  const filteredSettings = settings.filter(s => s.category === activeCategory);
  const boolKeys = ["maintenance_mode", "order_email_notify", "hero_auto_play", "show_price_history", "show_view_count"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// YAPILANDIRMA</div>
          <h1 className="font-black text-2xl tracking-wider mt-0.5">SİTE AYARLARI</h1>
          {hasChanges && <div className="text-[9px] text-amber-400 font-mono mt-1">● Kaydedilmemiş değişiklikler var</div>}
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="p-2 text-white/30 hover:text-primary border border-white/8 transition-colors" style={{ clipPath: clip(5) }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button onClick={save} disabled={!hasChanges || saving}
            className="flex items-center gap-2 px-4 py-2 text-[10px] font-mono font-black uppercase tracking-widest transition-all disabled:opacity-40"
            style={{ clipPath: clip(6), background: hasChanges ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${hasChanges ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`, color: hasChanges ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
            <Save className="h-3.5 w-3.5" />
            {saving ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const active = activeCategory === cat.key;
          const catSettings = settings.filter(s => s.category === cat.key);
          const hasEdits = catSettings.some(s => edited[s.key] !== undefined);
          return (
            <button key={cat.key} onClick={() => setActiveCategory(cat.key)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono font-black uppercase tracking-widest transition-all relative"
              style={{ clipPath: clip(5), background: active ? `${cat.color}15` : "rgba(255,255,255,0.04)", border: `1px solid ${active ? cat.color + "40" : "rgba(255,255,255,0.08)"}`, color: active ? cat.color : "rgba(255,255,255,0.3)" }}>
              <Icon className="h-3 w-3" />
              {cat.label}
              {hasEdits && <div className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute -top-0.5 -right-0.5" />}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
      ) : (
        <motion.div key={activeCategory} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.15 }}>
          {/* Active category settings */}
          <div className="space-y-3">
            {filteredSettings.length === 0 && (
              <div className="text-center py-12 text-white/20 border border-white/6 font-mono text-[10px]" style={{ clipPath: clip(10) }}>Bu kategoride ayar bulunamadı</div>
            )}
            {filteredSettings.map(setting => {
              const isBool = boolKeys.includes(setting.key);
              const currentVal = getValue(setting);
              const isEdited = edited[setting.key] !== undefined;

              if (isBool) {
                return (
                  <div key={setting.key} className={isEdited ? "ring-1 ring-amber-400/30" : ""} style={{ clipPath: clip(6) }}>
                    <Toggle
                      value={currentVal === "true"}
                      onChange={() => handleToggle(setting.key, currentVal)}
                      label={setting.label || setting.key}
                      description={setting.description ?? undefined}
                    />
                  </div>
                );
              }

              return (
                <div key={setting.key} className={`p-3 border bg-[#0a0a0a] space-y-1.5 transition-colors ${isEdited ? "border-amber-400/30 bg-amber-400/3" : "border-white/6"}`} style={{ clipPath: clip(6) }}>
                  <div className="flex items-center justify-between">
                    <div className="text-[9px] font-mono font-black text-white/50 uppercase tracking-widest">{setting.label || setting.key}</div>
                    {isEdited && <span className="text-[8px] text-amber-400 font-mono">● Değiştirildi</span>}
                  </div>
                  {setting.description && <div className="text-[8px] text-white/20 font-mono">{setting.description}</div>}
                  <input
                    value={currentVal}
                    onChange={e => handleChange(setting.key, e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0d0d0d] border border-white/8 text-white/80 outline-none focus:border-primary/40 transition-colors"
                    style={{ clipPath: clip(4) }}
                  />
                  <div className="text-[7px] font-mono text-white/15">key: {setting.key}</div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Footer save bar */}
      {hasChanges && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="sticky bottom-0 flex items-center justify-between p-4 border border-amber-400/30 bg-[#0a0800]"
          style={{ clipPath: clip(8) }}>
          <div className="text-[9px] font-mono text-amber-400">
            ● {Object.keys(edited).length} ayar değiştirildi — kaydetmeyi unutmayın
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setEdited({}); setHasChanges(false); }}
              className="px-3 py-1.5 text-[9px] font-mono border border-white/10 text-white/30 transition-colors hover:border-white/20" style={{ clipPath: clip(4) }}>
              Geri Al
            </button>
            <button onClick={save} disabled={saving}
              className="px-4 py-1.5 text-[9px] font-mono font-black uppercase transition-all disabled:opacity-40"
              style={{ clipPath: clip(5), background: "rgba(0,255,65,0.15)", border: "1px solid rgba(0,255,65,0.4)", color: "#00ff41" }}>
              <Save className="h-3 w-3 inline mr-1" />{saving ? "..." : "Kaydet"}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
