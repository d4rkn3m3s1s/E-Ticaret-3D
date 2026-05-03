import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Mail, Trash2, ToggleLeft, ToggleRight, RefreshCw, Download, Users, CheckCircle, XCircle } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function Btn({ children, variant = "primary", className = "", disabled, onClick }: {
  children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "warning";
  className?: string; disabled?: boolean; onClick?: () => void;
}) {
  const s = { primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" }, danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }, warning: { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }, ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" } };
  return <button onClick={onClick} disabled={disabled} className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40 ${className}`} style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

type Subscriber = { id: number; email: string; active: boolean; source: string; createdAt: string };

export function NewsletterTab({ toast, api }: { toast: any; api: (path: string, opts?: RequestInit) => Promise<any> }) {
  const [subs, setSubs] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api("newsletter");
      setSubs(Array.isArray(data) ? data : []);
    } catch { } finally { setLoading(false); }
  }, [api]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async (id: number) => {
    await api(`newsletter/${id}/toggle`, { method: "PATCH" });
    load();
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Abone silinsin mi?")) return;
    await api(`newsletter/${id}`, { method: "DELETE" });
    toast({ title: "✓ Abone silindi" });
    load();
  };

  const exportCSV = () => {
    const rows = [["ID", "E-posta", "Kaynak", "Aktif", "Kayıt Tarihi"], ...subs.map(s => [s.id, s.email, s.source, s.active ? "Evet" : "Hayır", new Date(s.createdAt).toLocaleDateString("tr-TR")])];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "newsletter-aboneler.csv"; a.click();
  };

  const filtered = subs.filter(s => !search || s.email.toLowerCase().includes(search.toLowerCase()) || s.source.includes(search));
  const activeCount = subs.filter(s => s.active).length;
  const inactiveCount = subs.length - activeCount;

  // Source distribution
  const sourceCounts: Record<string, number> = {};
  for (const s of subs) { const k = s.source || "diğer"; sourceCounts[k] = (sourceCounts[k] || 0) + 1; }
  const sourceEntries = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1]);
  const maxSource = Math.max(...sourceEntries.map(e => e[1]), 1);
  const sourceColors = ["#00ff41", "#3b82f6", "#f59e0b", "#a78bfa", "#ef4444", "#06b6d4"];

  // Growth (last 7 days simulated from createdAt)
  const now = Date.now();
  const dayMs = 86400000;
  const weekGrowth = Array.from({ length: 7 }, (_, i) => {
    const dayStart = now - (6 - i) * dayMs;
    const dayEnd = dayStart + dayMs;
    return { day: i, count: subs.filter(s => { const t = new Date(s.createdAt).getTime(); return t >= dayStart && t < dayEnd; }).length };
  });
  const maxGrowth = Math.max(...weekGrowth.map(d => d.count), 1);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// E-POSTA ABONELERİ</div>
          <h1 className="font-black text-2xl tracking-wider flex items-center gap-2"><Mail className="h-5 w-5 text-primary" />NEWSLETTER</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="flex items-center gap-1.5 text-[9px] text-white/30 hover:text-primary transition-colors font-mono"><RefreshCw className="h-3 w-3" /> Yenile</button>
          <Btn variant="ghost" onClick={exportCSV}><Download className="h-3 w-3 inline mr-1" />CSV İndir</Btn>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Toplam Abone", value: subs.length, icon: Users, color: "#00ff41" },
          { label: "Aktif", value: activeCount, icon: CheckCircle, color: "#00ff41" },
          { label: "Pasif", value: inactiveCount, icon: XCircle, color: "#ef4444" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="border border-white/8 p-4 space-y-1" style={{ clipPath: clip(8) }}>
            <div className="flex items-center gap-2"><Icon className="h-3.5 w-3.5" style={{ color }} /><span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">{label}</span></div>
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {subs.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {/* Source distribution */}
          <div className="border border-white/6 p-4" style={{ clipPath: clip(8) }}>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-3">/// KAYNAK DAĞILIMI</div>
            {sourceEntries.length === 0 ? (
              <div className="text-center py-6 text-white/20 text-xs font-mono">Henüz veri yok</div>
            ) : (
              <div className="space-y-2">
                {sourceEntries.map(([source, count], i) => (
                  <div key={source} className="flex items-center gap-2">
                    <div className="text-[9px] font-mono text-white/40 w-16 shrink-0 capitalize truncate">{source}</div>
                    <div className="flex-1 h-4 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
                      <div className="h-full transition-all duration-500"
                        style={{ width: `${Math.round((count / maxSource) * 100)}%`, background: sourceColors[i % sourceColors.length], opacity: 0.7 }} />
                    </div>
                    <div className="text-[9px] font-black font-mono w-6 text-right" style={{ color: sourceColors[i % sourceColors.length] }}>{count}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 7-day growth */}
          <div className="border border-white/6 p-4" style={{ clipPath: clip(8) }}>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-3">/// 7 GÜNLÜK BÜYÜME</div>
            <div className="flex items-end gap-1.5 h-24 mt-2">
              {weekGrowth.map((d, i) => {
                const days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
                const dayLabel = days[(new Date().getDay() + i - 6 + 7) % 7];
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    {d.count > 0 && <div className="text-[7px] font-mono text-primary/50">{d.count}</div>}
                    <div className="w-full rounded-sm" style={{ height: `${Math.max(Math.round((d.count / maxGrowth) * 60), d.count > 0 ? 4 : 2)}px`, background: d.count > 0 ? "rgba(0,255,65,0.6)" : "rgba(255,255,255,0.05)" }} />
                    <div className="text-[7px] font-mono text-white/20">{dayLabel}</div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 text-[7px] font-mono text-white/15 text-center">
              Bu hafta toplam {weekGrowth.reduce((s, d) => s + d.count, 0)} yeni abone
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="E-posta ara..." className="w-full pl-4 pr-4 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/70 outline-none focus:border-primary/40 placeholder:text-white/15" style={{ clipPath: clip(6) }} />
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 border border-white/6 text-white/20 text-xs font-mono" style={{ clipPath: clip(10) }}>
          {search ? "Eşleşen abone bulunamadı" : "Henüz abone yok — ana sayfadaki form üzerinden aboneler gelecek"}
        </div>
      ) : (
        <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
          <table className="w-full text-[10px] font-mono">
            <thead>
              <tr className="border-b border-white/6 bg-white/2">
                {["#", "E-posta", "Kaynak", "Durum", "Kayıt Tarihi", ""].map(h => <th key={h} className="text-left px-4 py-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3 text-white/20">{s.id}</td>
                  <td className="px-4 py-3 text-white/70">{s.email}</td>
                  <td className="px-4 py-3 text-white/40 capitalize">{s.source}</td>
                  <td className="px-4 py-3">
                    <span className="text-[9px] font-bold px-1.5 py-0.5" style={{ clipPath: clip(3), background: s.active ? "rgba(0,255,65,0.12)" : "rgba(239,68,68,0.1)", color: s.active ? "#00ff41" : "#ef4444" }}>
                      {s.active ? "Aktif" : "Pasif"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/30">{new Date(s.createdAt).toLocaleDateString("tr-TR")}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Btn variant={s.active ? "warning" : "primary"} onClick={() => handleToggle(s.id)}>{s.active ? <ToggleLeft className="h-3 w-3" /> : <ToggleRight className="h-3 w-3" />}</Btn>
                      <Btn variant="danger" onClick={() => handleDelete(s.id)}><Trash2 className="h-3 w-3" /></Btn>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
