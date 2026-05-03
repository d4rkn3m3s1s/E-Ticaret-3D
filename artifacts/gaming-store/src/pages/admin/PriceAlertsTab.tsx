import { useState, useEffect } from "react";
import { Bell, Trash2, RefreshCw, Check, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const clip = (n = 8) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

interface PriceAlertItem {
  id: number;
  email: string;
  productId: number;
  targetPrice: number;
  triggered: boolean;
  active: boolean;
  createdAt: string;
  product?: { id: number; name: string; price: number; imageUrl?: string };
}

interface Props { toast: (t: any) => void; api: (p: string, o?: RequestInit) => Promise<any>; }

export function PriceAlertsTab({ toast, api }: Props) {
  const [alerts, setAlerts] = useState<PriceAlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<Set<number>>(new Set());

  const load = async () => {
    setLoading(true);
    try { setAlerts(await api("price-alerts")); } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id: number) => {
    setDeleting(s => new Set(s).add(id));
    try {
      await api(`price-alerts/${id}`, { method: "DELETE" });
      setAlerts(a => a.filter(x => x.id !== id));
      toast({ title: "Silindi" });
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setDeleting(s => { const n = new Set(s); n.delete(id); return n; }); }
  };

  const active = alerts.filter(a => a.active && !a.triggered);
  const triggered = alerts.filter(a => a.triggered);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest">/// FİYAT ALARMLARI</div>
          <h2 className="font-mono font-black text-xl text-white mt-0.5">Fiyat Alarm Listesi</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-white/30">{alerts.length} toplam</span>
          <button onClick={load} className="p-1.5 border border-white/10 text-white/30 hover:text-primary hover:border-primary/40 transition-all" style={{ clipPath: clip(4) }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Aktif", value: active.length, color: "#00ff41" },
          { label: "Tetiklendi", value: triggered.length, color: "#3b82f6" },
          { label: "Toplam", value: alerts.length, color: "rgba(255,255,255,0.4)" },
        ].map(s => (
          <div key={s.label} className="p-3 border border-white/6 text-center" style={{ clipPath: clip(8) }}>
            <div className="font-mono font-black text-2xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-white/3 animate-pulse" style={{ clipPath: clip(8) }} />)}</div>
      ) : alerts.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-white/8" style={{ clipPath: clip(12) }}>
          <Bell className="h-10 w-10 text-white/10 mx-auto mb-3" />
          <p className="text-[10px] font-mono text-white/20">Henüz fiyat alarmı yok</p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {alerts.map((alert) => (
              <motion.div key={alert.id}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-4 p-3 border border-white/8 hover:border-primary/20 transition-colors"
                style={{ clipPath: clip(8) }}>
                {alert.product?.imageUrl && (
                  <div className="w-10 h-10 bg-black/50 flex items-center justify-center shrink-0">
                    <img src={alert.product.imageUrl} alt="" className="w-8 h-8 object-contain" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-white/70 truncate">{alert.product?.name ?? `Ürün #${alert.productId}`}</div>
                  <div className="text-[9px] font-mono text-white/30 mt-0.5">
                    <span className="text-primary/70">{alert.email}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[9px] font-mono text-white/40">
                    Hedef: <span className="text-amber-400 font-black">{alert.targetPrice.toLocaleString("tr-TR")} ₺</span>
                  </div>
                  {alert.product && (
                    <div className="text-[9px] font-mono text-white/25">
                      Şu an: {alert.product.price.toLocaleString("tr-TR")} ₺
                    </div>
                  )}
                </div>
                <div className="shrink-0">
                  {alert.triggered ? (
                    <span className="flex items-center gap-1 text-[8px] font-mono text-emerald-400 border border-emerald-400/30 px-2 py-0.5">
                      <Check className="h-2.5 w-2.5" /> Tetiklendi
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[8px] font-mono text-primary/60 border border-primary/20 px-2 py-0.5">
                      <Clock className="h-2.5 w-2.5" /> Bekliyor
                    </span>
                  )}
                </div>
                <button onClick={() => remove(alert.id)} disabled={deleting.has(alert.id)}
                  className="p-1.5 text-white/20 hover:text-red-400 transition-colors border border-white/6 hover:border-red-400/30 shrink-0 disabled:opacity-30"
                  style={{ clipPath: clip(4) }}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
