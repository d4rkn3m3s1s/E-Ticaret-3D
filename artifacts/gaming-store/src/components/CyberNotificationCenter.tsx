import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Package, Zap, Tag, Trophy, Settings, CheckCheck } from "lucide-react";

interface Notif {
  id: number;
  type: "order" | "deal" | "achievement" | "system";
  title: string;
  body: string;
  time: string;
  read: boolean;
  color: string;
}

const NOTIFS: Notif[] = [
  { id: 1, type: "order", title: "Siparişin Kargoda!", body: "RTX 4090 — Kargo takip numarası: TK123456789TR", time: "2 dk önce", read: false, color: "#00ff41" },
  { id: 2, type: "deal", title: "Flash İndirim Başladı!", body: "Razer DeathAdder V3 — %40 indirim — Son 2 saat!", time: "15 dk önce", read: false, color: "#ff6b00" },
  { id: 3, type: "achievement", title: "Yeni Başarım!", body: "\"Sadakat Ustası\" başarımını kazandın. +500 XP", time: "1 saat önce", read: false, color: "#f59e0b" },
  { id: 4, type: "deal", title: "Wishlist İndirimi", body: "Samsung 990 Pro SSD fiyatı düştü! ₺1,200 daha ucuz", time: "3 saat önce", read: true, color: "#00d4ff" },
  { id: 5, type: "system", title: "Güncelleme", body: "Platform v3.1.0 yayınlandı. Yeni özellikler mevcut!", time: "1 gün önce", read: true, color: "#a78bfa" },
];

const TYPE_ICONS = {
  order: Package,
  deal: Tag,
  achievement: Trophy,
  system: Settings,
};

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberNotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState(NOTIFS);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unread = notifs.filter(n => !n.read).length;

  const markAll = () => setNotifs(n => n.map(x => ({ ...x, read: true })));
  const dismiss = (id: number) => setNotifs(n => n.filter(x => x.id !== id));
  const markRead = (id: number) => setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x));

  const filtered = notifs.filter(n => filter === "all" || !n.read);

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="relative p-2 border border-white/8 bg-[#060606] hover:border-white/20 transition-all"
        style={{ clipPath: clip(5) }}>
        <Bell className="h-4 w-4 text-white/40" />
        {unread > 0 && (
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center text-[7px] font-black text-black">
            {unread}
          </motion.div>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              className="absolute top-full right-0 mt-2 w-72 border border-white/10 bg-[#070707] z-50 shadow-2xl"
              style={{ clipPath: clip(10) }}>

              <div className="h-0.5 bg-primary/40" />

              {/* Header */}
              <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Bell className="h-3 w-3 text-primary" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-white/60">Bildirimler</span>
                  {unread > 0 && (
                    <span className="text-[6px] font-black px-1 py-0.5 border border-primary/40 bg-primary/10 text-primary">{unread} yeni</span>
                  )}
                </div>
                <button onClick={markAll} className="flex items-center gap-0.5 text-[7px] font-mono text-white/20 hover:text-primary transition-colors">
                  <CheckCheck className="h-2.5 w-2.5" /> Tümünü Oku
                </button>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-white/5">
                {(["all", "unread"] as const).map(t => (
                  <button key={t} onClick={() => setFilter(t)}
                    className={`flex-1 py-1.5 text-[7px] font-black uppercase tracking-widest transition-all ${filter === t ? "text-primary border-b border-primary" : "text-white/20 hover:text-white/40"}`}>
                    {t === "all" ? "Tümü" : "Okunmamış"}
                  </button>
                ))}
              </div>

              {/* Notif list */}
              <div className="max-h-64 overflow-y-auto divide-y divide-white/4">
                <AnimatePresence>
                  {filtered.map((notif, i) => {
                    const Icon = TYPE_ICONS[notif.type];
                    return (
                      <motion.div key={notif.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8, height: 0 }}
                        transition={{ delay: i * 0.04 }}
                        onClick={() => markRead(notif.id)}
                        className={`flex items-start gap-2.5 px-3 py-2.5 cursor-pointer transition-colors ${!notif.read ? "bg-white/2" : "hover:bg-white/1"}`}>

                        <div className="w-6 h-6 flex items-center justify-center border shrink-0 mt-0.5"
                          style={{ clipPath: clip(3), borderColor: `${notif.color}30`, background: `${notif.color}10` }}>
                          <Icon className="h-2.5 w-2.5" style={{ color: notif.color }} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1 mb-0.5">
                            <span className="text-[8px] font-bold text-white/70 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{notif.title}</span>
                            {!notif.read && <div className="w-1 h-1 rounded-full bg-primary shrink-0" />}
                          </div>
                          <div className="text-[7px] font-mono text-white/30 line-clamp-2">{notif.body}</div>
                          <div className="text-[6px] font-mono text-white/15 mt-0.5">{notif.time}</div>
                        </div>

                        <button onClick={(e) => { e.stopPropagation(); dismiss(notif.id); }}
                          className="p-0.5 text-white/10 hover:text-white/40 transition-colors shrink-0">
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {filtered.length === 0 && (
                  <div className="py-8 text-center text-[8px] font-mono text-white/15">
                    {filter === "unread" ? "Okunmamış bildirim yok" : "Bildirim yok"}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
