import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Plus, X, ChevronDown, Award, TrendingUp, Gift, Loader2 } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TIER_CONFIG: Record<string, { label: string; color: string; min: number }> = {
  bronze:   { label: "Bronze",   color: "#cd7f32", min: 0 },
  silver:   { label: "Silver",   color: "#a8a9ad", min: 1000 },
  gold:     { label: "Gold",     color: "#f59e0b", min: 5000 },
  platinum: { label: "Platinum", color: "#e5e4e2", min: 10000 },
};

export function LoyaltyTab({ toast, api }: { toast: any; api: any }) {
  const [members, setMembers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [txModal, setTxModal] = useState<any>(null);
  const [txList, setTxList] = useState<any[]>([]);
  const [addForm, setAddForm] = useState({ email: "", points: "", description: "" });
  const [addLoading, setAddLoading] = useState(false);
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    try { const d = await api("loyalty"); setMembers(d.members ?? []); setStats(d.stats); }
    catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openTx = async (m: any) => {
    setTxModal(m);
    const txs = await api(`loyalty/${m.id}/transactions`);
    setTxList(txs);
  };

  const handleAddPoints = async (e: React.FormEvent) => {
    e.preventDefault(); setAddLoading(true);
    try {
      await api("loyalty/add-points", { method: "POST", body: JSON.stringify(addForm) });
      toast({ title: "✓ Puan eklendi" }); setAddOpen(false); setAddForm({ email: "", points: "", description: "" }); load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setAddLoading(false); }
  };

  const filtered = members.filter(m =>
    m.email.toLowerCase().includes(search.toLowerCase()) ||
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-mono font-black text-lg tracking-wider">SADAKAT PROGRAMI</h2>
          <p className="text-[10px] text-white/30 font-mono mt-0.5">Üye puanları ve tier yönetimi</p>
        </div>
        <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors" style={{ clipPath: clip(6) }}>
          <Plus className="h-3 w-3" /> Puan Ekle
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Toplam Üye", value: stats.totalMembers, icon: Star, color: "#00ff41" },
            { label: "Toplam Puan", value: Number(stats.totalPoints ?? 0).toLocaleString("tr-TR"), icon: Gift, color: "#f59e0b" },
            { label: "Ort. Puan", value: Math.round(stats.avgPoints ?? 0).toLocaleString("tr-TR"), icon: TrendingUp, color: "#3b82f6" },
            { label: "Aktif Tier'lar", value: "4 seviye", icon: Award, color: "#a78bfa" },
          ].map(s => (
            <div key={s.label} className="p-4 border border-white/8 bg-[#0a0a0a]" style={{ clipPath: clip(8) }}>
              <div className="flex items-center gap-2 mb-2">
                <s.icon className="h-3.5 w-3.5" style={{ color: s.color }} />
                <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">{s.label}</span>
              </div>
              <div className="font-mono font-black text-xl" style={{ color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tier Legend + Distribution */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-wrap gap-2">
          {Object.entries(TIER_CONFIG).map(([key, t]) => (
            <div key={key} className="flex items-center gap-1.5 px-3 py-1 border border-white/8 text-[9px] font-mono" style={{ clipPath: clip(5) }}>
              <div className="w-2 h-2 rounded-full" style={{ background: t.color }} />
              <span style={{ color: t.color }}>{t.label}</span>
              <span className="text-white/25">{t.min.toLocaleString("tr-TR")}+ puan</span>
            </div>
          ))}
        </div>
        {members.length > 0 && (
          <div className="border border-white/6 p-3" style={{ clipPath: clip(8) }}>
            <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest mb-2">/// TİER DAĞILIMI</div>
            <div className="space-y-1.5">
              {Object.entries(TIER_CONFIG).map(([key, t]) => {
                const count = members.filter(m => m.tier === key).length;
                const pct = members.length > 0 ? Math.round((count / members.length) * 100) : 0;
                return (
                  <div key={key} className="flex items-center gap-2">
                    <div className="w-12 text-[8px] font-mono shrink-0" style={{ color: t.color }}>{t.label}</div>
                    <div className="flex-1 h-2 bg-white/5" style={{ clipPath: clip(2) }}>
                      <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, background: t.color, opacity: 0.7 }} />
                    </div>
                    <div className="w-6 text-right text-[8px] font-black font-mono" style={{ color: t.color }}>{count}</div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 text-[7px] font-mono text-white/15 text-right">Toplam: {members.length} üye</div>
          </div>
        )}
      </div>

      {/* Search */}
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="E-posta veya isim ara..."
        className="w-full px-3 py-2 text-xs bg-white/3 border border-white/8 text-white/70 placeholder:text-white/25 outline-none focus:border-primary/40 font-mono"
        style={{ clipPath: clip(6) }} />

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary/40" /></div>
      ) : (
        <div className="border border-white/8 overflow-hidden" style={{ clipPath: clip(10) }}>
          <table className="w-full text-[10px] font-mono">
            <thead>
              <tr className="border-b border-white/8 bg-white/2">
                {["Üye", "Tier", "Aktif Puan", "Toplam Kazanılan", "Sipariş", "Durum", ""].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => {
                const tier = TIER_CONFIG[m.tier] ?? TIER_CONFIG.bronze;
                const activePoints = m.totalPoints - m.usedPoints;
                return (
                  <tr key={m.id} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-black text-white/80">{m.name}</div>
                      <div className="text-white/30 text-[8px]">{m.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 text-[8px] font-black" style={{ background: `${tier.color}20`, color: tier.color, border: `1px solid ${tier.color}40` }}>
                        {tier.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-black text-primary">{activePoints.toLocaleString("tr-TR")}</td>
                    <td className="px-4 py-3 text-white/50">{m.totalPoints.toLocaleString("tr-TR")}</td>
                    <td className="px-4 py-3 text-white/40">{m.ordersCount}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[8px] font-black ${m.active ? "text-primary" : "text-white/25"}`}>
                        {m.active ? "● Aktif" : "○ Pasif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => openTx(m)} className="text-[8px] text-primary/60 hover:text-primary font-mono border border-primary/20 hover:border-primary/50 px-2 py-0.5 transition-colors" style={{ clipPath: clip(4) }}>
                        İşlemler
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-white/20 text-[11px] font-mono">Kayıt bulunamadı</div>
          )}
        </div>
      )}

      {/* Add Points Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setAddOpen(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-sm border border-primary/30 bg-[#080808]" style={{ clipPath: clip(12) }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
              <div className="flex items-center gap-2"><Gift className="h-4 w-4 text-primary" /><span className="font-mono font-black">PUAN EKLE</span></div>
              <button onClick={() => setAddOpen(false)}><X className="h-4 w-4 text-white/30 hover:text-white" /></button>
            </div>
            <form onSubmit={handleAddPoints} className="p-5 space-y-3">
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">E-posta *</label>
                <input required value={addForm.email} onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))} placeholder="musteri@email.com"
                  className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
              </div>
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Puan Miktarı *</label>
                <input required type="number" value={addForm.points} onChange={e => setAddForm(f => ({ ...f, points: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
              </div>
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Açıklama</label>
                <input value={addForm.description} onChange={e => setAddForm(f => ({ ...f, description: e.target.value }))} placeholder="Bonus puan, etkinlik ödülü..."
                  className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }} />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={addLoading} className="flex-1 py-2 text-[10px] font-mono font-black text-black bg-primary hover:bg-primary/90 disabled:opacity-50 transition-colors" style={{ clipPath: clip(5) }}>
                  {addLoading ? "..." : "Ekle"}
                </button>
                <button type="button" onClick={() => setAddOpen(false)} className="flex-1 py-2 text-[10px] font-mono text-white/40 border border-white/10 hover:border-white/20 transition-colors" style={{ clipPath: clip(5) }}>İptal</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Transaction Modal */}
      {txModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setTxModal(null)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-lg border border-white/15 bg-[#080808] max-h-[80vh] overflow-hidden flex flex-col" style={{ clipPath: clip(12) }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 shrink-0">
              <div>
                <div className="font-mono font-black">{txModal.name}</div>
                <div className="text-[9px] text-white/30 font-mono">{txModal.email}</div>
              </div>
              <button onClick={() => setTxModal(null)}><X className="h-4 w-4 text-white/30 hover:text-white" /></button>
            </div>
            <div className="overflow-y-auto p-5 space-y-2">
              {txList.map((tx: any) => (
                <div key={tx.id} className="flex items-center justify-between p-3 border border-white/6" style={{ clipPath: clip(6) }}>
                  <div>
                    <div className="text-[10px] font-mono text-white/70">{tx.description}</div>
                    <div className="text-[8px] text-white/25 mt-0.5">{new Date(tx.createdAt).toLocaleDateString("tr-TR")}</div>
                  </div>
                  <div className={`font-mono font-black text-sm ${tx.points > 0 ? "text-primary" : "text-secondary"}`}>
                    {tx.points > 0 ? "+" : ""}{tx.points} puan
                  </div>
                </div>
              ))}
              {txList.length === 0 && <div className="text-center py-8 text-white/20 text-xs font-mono">İşlem yok</div>}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
