import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Package, Tag, Zap, Trophy, X, CheckCheck } from "lucide-react";

interface Notification {
  id: number;
  type: "order" | "deal" | "stock" | "achievement";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const SAMPLE: Notification[] = [
  { id: 1, type: "order", title: "Siparişin Yolda!", body: "RTX 4070 siparişin kargoya verildi — GTI Kargo", time: "5dk", read: false },
  { id: 2, type: "deal", title: "Fiyat Düştü!", body: "Wishlist'indeki RTX 4080 %12 indi", time: "1s", read: false },
  { id: 3, type: "stock", title: "Stok Uyarısı", body: "PS5 DualSense tekrar stokta!", time: "2s", read: true },
  { id: 4, type: "achievement", title: "Başarı Kilidi Açıldı!", body: "İlk 5 siparişini tamamladın → +500 XP", time: "1g", read: true },
];

const TYPE_CONFIG = {
  order: { icon: Package, color: "#00d4ff" },
  deal: { icon: Tag, color: "#00ff41" },
  stock: { icon: Zap, color: "#ff6b00" },
  achievement: { icon: Trophy, color: "#ff00aa" },
};

export function CyberNotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState(SAMPLE);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifs.filter(n => !n.read).length;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const markAll = () => setNotifs(n => n.map(x => ({ ...x, read: true })));
  const dismiss = (id: number) => setNotifs(n => n.filter(x => x.id !== id));

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(p => !p)}
        className="relative p-2 text-white/40 hover:text-white/80 transition-colors">
        <Bell className="h-4.5 w-4.5" />
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[8px] font-black text-black flex items-center justify-center"
            style={{ background: "#00ff41", boxShadow: "0 0 8px rgba(0,255,65,0.6)" }}>
            {unread}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full mt-2 w-80 z-50 border border-white/10 bg-[#070707] shadow-2xl"
            style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                Bildirimler
              </span>
              {unread > 0 && (
                <button onClick={markAll} className="flex items-center gap-1 text-[8px] font-mono text-primary/60 hover:text-primary transition-colors">
                  <CheckCheck className="h-2.5 w-2.5" /> Tümünü okundu işaretle
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-white/4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
              {notifs.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="h-6 w-6 text-white/10 mx-auto mb-2" />
                  <div className="text-[9px] font-mono text-white/20">Bildirim yok</div>
                </div>
              ) : notifs.map(n => {
                const cfg = TYPE_CONFIG[n.type];
                const Icon = cfg.icon;
                return (
                  <motion.div key={n.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/2 ${!n.read ? "bg-primary/3" : ""}`}>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}30` }}>
                      <Icon className="h-3 w-3" style={{ color: cfg.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-white/80">{n.title}</span>
                        {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                      </div>
                      <div className="text-[8px] font-mono text-white/35 mt-0.5">{n.body}</div>
                      <div className="text-[7px] font-mono text-white/20 mt-1">{n.time} önce</div>
                    </div>
                    <button onClick={() => dismiss(n.id)} className="p-0.5 text-white/15 hover:text-white/40 transition-colors shrink-0">
                      <X className="h-3 w-3" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
