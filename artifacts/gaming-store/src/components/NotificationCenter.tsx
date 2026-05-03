import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Check, Package, Tag, Zap, Star } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Notification {
  id: string;
  type: "order" | "deal" | "flash" | "review";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const MOCK_NOTIFS: Notification[] = [
  { id: "1", type: "order", title: "Siparişin Kargoya Verildi", body: "RTX 4090 — TG-20249812 takip numarası ile kargoda.", time: "2 saat önce", read: false },
  { id: "2", type: "deal", title: "Flash Satış Başladı", body: "Ryzen 9 9950X %30 indirimde! Sadece 5 adet kaldı.", time: "3 saat önce", read: false },
  { id: "3", type: "flash", title: "Fiyat Düştü!", body: "Favorilediğin Corsair DDR5 64GB şimdi ₺3.299", time: "5 saat önce", read: true },
  { id: "4", type: "review", title: "Yorum Onaylandı", body: "RTX 4070 Ti Super yorumun yayınlandı. Teşekkürler!", time: "1 gün önce", read: true },
];

const TYPE_CONFIG = {
  order:  { icon: Package, color: "#00ff41" },
  deal:   { icon: Tag, color: "#f59e0b" },
  flash:  { icon: Zap, color: "#ef4444" },
  review: { icon: Star, color: "#a78bfa" },
};

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState(MOCK_NOTIFS);
  const unread = notifs.filter(n => !n.read).length;

  function markAllRead() {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  }

  function dismiss(id: string) {
    setNotifs(prev => prev.filter(n => n.id !== id));
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="relative p-2 border border-white/8 hover:border-white/20 bg-white/2 hover:bg-white/4 transition-all"
        style={{ clipPath: clip(6) }}>
        <Bell className="h-4 w-4 text-white/40" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center rounded-full bg-secondary text-white text-[7px] font-black">
            {unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              className="absolute right-0 top-full mt-2 w-80 border border-white/8 bg-[#080808] z-50 overflow-hidden"
              style={{ clipPath: clip(12), boxShadow: "0 20px 60px rgba(0,0,0,0.8)" }}
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-white/1">
                <div className="flex items-center gap-2">
                  <Bell className="h-3 w-3 text-white/20" />
                  <span className="text-[8px] font-mono font-black text-white/30 uppercase tracking-widest">BİLDİRİMLER</span>
                  {unread > 0 && (
                    <span className="w-4 h-4 flex items-center justify-center rounded-full bg-primary text-black text-[7px] font-black">{unread}</span>
                  )}
                </div>
                {unread > 0 && (
                  <button onClick={markAllRead} className="flex items-center gap-1 text-[7px] font-mono text-white/15 hover:text-primary transition-colors">
                    <Check className="h-2.5 w-2.5" /> Hepsini oku
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-white/3">
                {notifs.length === 0 && (
                  <div className="py-8 text-center text-[9px] font-mono text-white/15">Bildirim yok</div>
                )}
                {notifs.map(notif => {
                  const cfg = TYPE_CONFIG[notif.type];
                  return (
                    <motion.div key={notif.id} layout
                      className={`flex gap-3 px-4 py-3 hover:bg-white/1 transition-colors group ${notif.read ? "opacity-50" : ""}`}>
                      <div className="w-7 h-7 flex items-center justify-center border shrink-0 mt-0.5"
                        style={{ clipPath: clip(4), borderColor: `${cfg.color}25`, background: `${cfg.color}08` }}>
                        <cfg.icon className="h-3 w-3" style={{ color: cfg.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[9px] font-bold text-white/50">{notif.title}</div>
                        <div className="text-[7px] font-mono text-white/20 mt-0.5 leading-relaxed">{notif.body}</div>
                        <div className="text-[6px] font-mono text-white/10 mt-1">{notif.time}</div>
                      </div>
                      <button onClick={() => dismiss(notif.id)}
                        className="text-white/10 hover:text-white/30 transition-colors opacity-0 group-hover:opacity-100 shrink-0">
                        <X className="h-3 w-3" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>

              <div className="px-4 py-2 border-t border-white/5 bg-white/1">
                <button onClick={() => setOpen(false)} className="w-full text-[7px] font-mono text-white/15 hover:text-white/30 transition-colors text-center">
                  Tüm bildirimleri gör
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
