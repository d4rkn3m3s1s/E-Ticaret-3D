import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { RotateCcw, X, Loader2, Check } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending:    { label: "Bekliyor",      color: "#f59e0b" },
  approved:   { label: "Onaylandı",     color: "#3b82f6" },
  received:   { label: "Alındı",        color: "#a78bfa" },
  processing: { label: "İşlemde",       color: "#06b6d4" },
  resolved:   { label: "Çözümlendi",   color: "#00ff41" },
  rejected:   { label: "Reddedildi",   color: "#ef4444" },
};

const REASON_MAP: Record<string, string> = {
  defective: "Arızalı Ürün",
  wrong_item: "Yanlış Ürün",
  not_as_described: "Açıklamaya Uymayan",
  changed_mind: "Fikir Değişikliği",
  other: "Diğer",
};

const RESOLUTION_OPTIONS = [
  { value: "refund", label: "İade" },
  { value: "replacement", label: "Değişim" },
  { value: "repair", label: "Onarım" },
  { value: "store_credit", label: "Mağaza Kredisi" },
];

export function RmaTab({ toast, api }: { toast: any; api: any }) {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<any>(null);
  const [editForm, setEditForm] = useState({ status: "", resolution: "", adminNote: "" });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try { setRequests(await api("rma")); }
    catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openDetail = (r: any) => {
    setDetail(r);
    setEditForm({ status: r.status, resolution: r.resolution || "", adminNote: r.adminNote || "" });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api(`rma/${detail.id}`, { method: "PATCH", body: JSON.stringify(editForm) });
      toast({ title: "✓ RMA güncellendi" }); setDetail(null); load();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const filtered = filter === "all" ? requests : requests.filter(r => r.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-mono font-black text-lg tracking-wider">İADE / RMA TAKİBİ</h2>
          <p className="text-[10px] text-white/30 font-mono mt-0.5">Müşteri iade ve değişim talepleri</p>
        </div>
        <div className="flex items-center gap-2">
          {["all", "pending", "approved", "resolved"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-[9px] font-mono px-2 py-1 border transition-colors ${filter === f ? "border-primary/50 text-primary bg-primary/5" : "border-white/10 text-white/30 hover:border-white/25"}`}
              style={{ clipPath: clip(4) }}>
              {f === "all" ? "Tümü" : STATUS_MAP[f]?.label ?? f}
            </button>
          ))}
        </div>
      </div>

      {/* Pipeline Funnel */}
      {requests.length > 0 && (() => {
        const stages = Object.entries(STATUS_MAP).map(([key, { label, color }]) => ({
          key, label, color, count: requests.filter(r => r.status === key).length
        }));
        const maxCount = Math.max(...stages.map(s => s.count), 1);
        return (
          <div className="border border-white/6 p-4" style={{ clipPath: clip(8) }}>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-4">/// İADE DURUM HUNİSİ</div>
            <div className="flex items-stretch gap-1">
              {stages.map(({ key, label, color, count }, i) => (
                <div key={key} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="w-full flex items-end justify-center" style={{ height: 60 }}>
                    <div className="w-full transition-all duration-500 flex items-end justify-center pb-1"
                      style={{ height: `${Math.max(Math.round((count / maxCount) * 56), count > 0 ? 8 : 4)}px`, background: `${color}25`, border: `1px solid ${color}40` }}>
                      {count > 0 && <span className="text-[8px] font-black font-mono" style={{ color }}>{count}</span>}
                    </div>
                  </div>
                  <div className="text-[6px] font-mono text-center leading-tight" style={{ color: count > 0 ? color : "rgba(255,255,255,0.2)" }}>{label}</div>
                  {i < stages.length - 1 && (
                    <div className="absolute" style={{ display: "none" }} />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[8px] font-mono">
              <span className="text-white/20">Toplam: <span className="text-white/50 font-black">{requests.length} talep</span></span>
              <span className="text-primary/40">
                Çözüm oranı: <span className="text-primary font-black">
                  {requests.length > 0 ? Math.round((requests.filter(r => r.status === "resolved").length / requests.length) * 100) : 0}%
                </span>
              </span>
            </div>
          </div>
        );
      })()}

      {/* Stats */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {Object.entries(STATUS_MAP).map(([key, { label, color }]) => {
          const count = requests.filter(r => r.status === key).length;
          return (
            <div key={key} className="p-2.5 border border-white/6 text-center" style={{ clipPath: clip(6) }}>
              <div className="font-mono font-black text-lg" style={{ color }}>{count}</div>
              <div className="text-[7px] text-white/25 font-mono uppercase tracking-widest mt-0.5">{label}</div>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary/40" /></div>
      ) : (
        <div className="border border-white/8 overflow-hidden" style={{ clipPath: clip(10) }}>
          <table className="w-full text-[10px] font-mono">
            <thead>
              <tr className="border-b border-white/8 bg-white/2">
                {["RMA Kodu", "Sipariş", "Müşteri", "Ürün", "Neden", "Durum", "Tarih", ""].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const st = STATUS_MAP[r.status] ?? STATUS_MAP.pending;
                return (
                  <tr key={r.id} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3 font-black text-primary/80">{r.rmaCode}</td>
                    <td className="px-4 py-3 text-white/50">{r.orderId}</td>
                    <td className="px-4 py-3">
                      <div className="text-white/70">{r.customerName}</div>
                      <div className="text-white/25 text-[8px]">{r.email}</div>
                    </td>
                    <td className="px-4 py-3 text-white/60 max-w-[140px] truncate">{r.productName}</td>
                    <td className="px-4 py-3 text-white/40">{REASON_MAP[r.reason] ?? r.reason}</td>
                    <td className="px-4 py-3">
                      <span className="px-1.5 py-0.5 text-[8px] font-black" style={{ color: st.color, background: `${st.color}15`, border: `1px solid ${st.color}35` }}>{st.label}</span>
                    </td>
                    <td className="px-4 py-3 text-white/30">{new Date(r.createdAt).toLocaleDateString("tr-TR")}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => openDetail(r)} className="text-[8px] text-primary/60 hover:text-primary border border-primary/20 hover:border-primary/50 px-2 py-0.5 transition-colors" style={{ clipPath: clip(4) }}>
                        Düzenle
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="py-10 text-center text-white/20 text-xs font-mono">Sonuç yok</div>}
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setDetail(null)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-lg border border-white/15 bg-[#080808]" style={{ clipPath: clip(14) }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
              <div className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-primary" /><span className="font-mono font-black">{detail.rmaCode}</span></div>
              <button onClick={() => setDetail(null)}><X className="h-4 w-4 text-white/30 hover:text-white" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-[10px] font-mono">
                {[
                  { label: "Müşteri", value: detail.customerName },
                  { label: "Sipariş", value: detail.orderId },
                  { label: "Ürün", value: detail.productName },
                  { label: "Neden", value: REASON_MAP[detail.reason] ?? detail.reason },
                ].map(f => (
                  <div key={f.label} className="p-2.5 border border-white/6" style={{ clipPath: clip(5) }}>
                    <div className="text-[7px] text-white/25 uppercase tracking-widest mb-1">{f.label}</div>
                    <div className="text-white/70 font-black truncate">{f.value}</div>
                  </div>
                ))}
              </div>
              {detail.description && (
                <div className="p-3 border border-white/6 text-[10px] text-white/50 font-mono" style={{ clipPath: clip(6) }}>
                  {detail.description}
                </div>
              )}
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Durum</label>
                <select value={editForm.status} onChange={e => setEditForm(f => ({ ...f, status: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }}>
                  {Object.entries(STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Çözüm</label>
                <select value={editForm.resolution} onChange={e => setEditForm(f => ({ ...f, resolution: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono" style={{ clipPath: clip(5) }}>
                  <option value="">Seçin...</option>
                  {RESOLUTION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Admin Notu</label>
                <textarea value={editForm.adminNote} onChange={e => setEditForm(f => ({ ...f, adminNote: e.target.value }))} rows={2}
                  className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono resize-none" style={{ clipPath: clip(5) }} />
              </div>
              <div className="flex gap-2">
                <button onClick={handleSave} disabled={saving} className="flex-1 py-2 text-[10px] font-mono font-black text-black bg-primary hover:bg-primary/90 disabled:opacity-50" style={{ clipPath: clip(5) }}>
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </button>
                <button onClick={() => setDetail(null)} className="flex-1 py-2 text-[10px] font-mono text-white/40 border border-white/10" style={{ clipPath: clip(5) }}>İptal</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
