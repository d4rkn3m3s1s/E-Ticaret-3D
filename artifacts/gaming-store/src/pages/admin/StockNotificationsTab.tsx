import { useState, useEffect } from "react";
import { Bell, Trash2, RefreshCw, Check, Clock, Package } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const clip = (n = 8) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

interface StockNotifItem {
  id: number;
  email: string;
  productId: number;
  notified: boolean;
  active: boolean;
  createdAt: string;
  product?: { id: number; name: string; stock: number; imageUrl?: string };
}

interface Props { toast: (t: any) => void; api: (p: string, o?: RequestInit) => Promise<any>; }

export function StockNotificationsTab({ toast, api }: Props) {
  const [items, setItems] = useState<StockNotifItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<Set<number>>(new Set());

  const load = async () => {
    setLoading(true);
    try { setItems(await api("stock-notifications")); } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id: number) => {
    setDeleting(s => new Set(s).add(id));
    try {
      await api(`stock-notifications/${id}`, { method: "DELETE" });
      setItems(a => a.filter(x => x.id !== id));
      toast({ title: "Silindi" });
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setDeleting(s => { const n = new Set(s); n.delete(id); return n; }); }
  };

  const waiting = items.filter(i => !i.notified);
  const notified = items.filter(i => i.notified);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest">/// STOK BİLDİRİMLERİ</div>
          <h2 className="font-mono font-black text-xl text-white mt-0.5">Stok Bekleme Listesi</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-white/30">{items.length} kayıt</span>
          <button onClick={load} className="p-1.5 border border-white/10 text-white/30 hover:text-primary hover:border-primary/40 transition-all" style={{ clipPath: clip(4) }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Bekliyor", value: waiting.length, color: "#f59e0b" },
          { label: "Bildirildi", value: notified.length, color: "#00ff41" },
          { label: "Toplam", value: items.length, color: "rgba(255,255,255,0.4)" },
        ].map(s => (
          <div key={s.label} className="p-3 border border-white/6 text-center" style={{ clipPath: clip(8) }}>
            <div className="font-mono font-black text-2xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">{s.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-white/3 animate-pulse" style={{ clipPath: clip(8) }} />)}</div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-white/8" style={{ clipPath: clip(12) }}>
          <Package className="h-10 w-10 text-white/10 mx-auto mb-3" />
          <p className="text-[10px] font-mono text-white/20">Henüz stok bildirimi yok</p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div key={item.id}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-4 p-3 border border-white/8 hover:border-primary/20 transition-colors"
                style={{ clipPath: clip(8) }}>
                {item.product?.imageUrl && (
                  <div className="w-10 h-10 bg-black/50 flex items-center justify-center shrink-0">
                    <img src={item.product.imageUrl} alt="" className="w-8 h-8 object-contain" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-white/70 truncate">{item.product?.name ?? `Ürün #${item.productId}`}</div>
                  <div className="text-[9px] font-mono text-primary/70 mt-0.5">{item.email}</div>
                </div>
                <div className="text-right shrink-0">
                  {item.product && (
                    <div className="text-[9px] font-mono" style={{ color: item.product.stock > 0 ? "#00ff41" : "#ef4444" }}>
                      Stok: {item.product.stock}
                    </div>
                  )}
                  <div className="text-[8px] font-mono text-white/20">
                    {new Date(item.createdAt).toLocaleDateString("tr-TR")}
                  </div>
                </div>
                <div className="shrink-0">
                  {item.notified ? (
                    <span className="flex items-center gap-1 text-[8px] font-mono text-emerald-400 border border-emerald-400/30 px-2 py-0.5">
                      <Check className="h-2.5 w-2.5" /> Bildirildi
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[8px] font-mono text-amber-400/70 border border-amber-400/20 px-2 py-0.5">
                      <Clock className="h-2.5 w-2.5" /> Bekliyor
                    </span>
                  )}
                </div>
                <button onClick={() => remove(item.id)} disabled={deleting.has(item.id)}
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
