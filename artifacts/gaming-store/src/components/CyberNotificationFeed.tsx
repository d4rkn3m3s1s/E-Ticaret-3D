import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, ShoppingCart, Tag, Star, Zap, Package, Users, TrendingUp, X } from "lucide-react";

interface Notification {
  id: number;
  type: "purchase" | "deal" | "review" | "stock" | "achievement" | "social";
  title: string;
  body: string;
  time: string;
  read: boolean;
  color: string;
  icon: React.ElementType;
}

const ICON_MAP = {
  purchase: ShoppingCart,
  deal: Tag,
  review: Star,
  stock: Package,
  achievement: Zap,
  social: Users,
};

const COLOR_MAP = {
  purchase: "#00ff41",
  deal: "#f97316",
  review: "#fbbf24",
  stock: "#00d4ff",
  achievement: "#a78bfa",
  social: "#34d399",
};

const INITIAL: Notification[] = [
  { id: 1, type: "purchase", title: "Siparişin Yola Çıktı!", body: "TG-20240815 siparişin kargoda. Tahmini varış: 16 Ağu.", time: "2dk önce", read: false, color: COLOR_MAP.purchase, icon: ICON_MAP.purchase },
  { id: 2, type: "deal", title: "Flash Fırsat!", body: "RTX 4080 SUPER %22 indirimde — yalnızca 4s kaldı!", time: "8dk önce", read: false, color: COLOR_MAP.deal, icon: ICON_MAP.deal },
  { id: 3, type: "achievement", title: "Yeni Başarım!", body: "\"5. Alışveriş\" rozetini kazandın. +500 TP eklendi.", time: "1s önce", read: false, color: COLOR_MAP.achievement, icon: ICON_MAP.achievement },
  { id: 4, type: "stock", title: "Stok Uyarısı", body: "İzleme listedeki RTX 4090 stoka girdi! (8 adet)", time: "3s önce", read: true, color: COLOR_MAP.stock, icon: ICON_MAP.stock },
  { id: 5, type: "review", title: "İnceleme Puanlandı", body: "RTX 4070 incelemeniz 48 kişi tarafından yararlı bulundu.", time: "5s önce", read: true, color: COLOR_MAP.review, icon: ICON_MAP.review },
  { id: 6, type: "social", title: "Arkadaşın Aktif", body: "ProGamer_TR takip listene eklediğin ürünü satın aldı.", time: "8s önce", read: true, color: COLOR_MAP.social, icon: ICON_MAP.social },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberNotificationFeed() {
  const [notifications, setNotifications] = useState(INITIAL);
  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = (id: number) => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));
  const dismiss = (id: number) => setNotifications(ns => ns.filter(n => n.id !== id));
  const markAllRead = () => setNotifications(ns => ns.map(n => ({ ...n, read: true })));

  // Simulate new notification every 20s
  useEffect(() => {
    const id = window.setTimeout(() => {
      setNotifications(ns => [{
        id: Date.now(),
        type: "deal",
        title: "Anlık İndirim!",
        body: "Corsair K100 RGB %15 indirime girdi — stok sınırlı!",
        time: "az önce",
        read: false,
        color: COLOR_MAP.deal,
        icon: ICON_MAP.deal,
      }, ...ns.slice(0, 7)]);
    }, 20000);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Bell className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Bildirimler</span>
          {unreadCount > 0 && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="text-[6px] font-black px-1.5 py-0.5 rounded-full"
              style={{ background: "#00ff41", color: "#000" }}>
              {unreadCount}
            </motion.span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead}
            className="text-[7px] font-mono text-white/20 hover:text-primary transition-colors">
            Tümünü okundu işaretle
          </button>
        )}
      </div>

      <div className="max-h-80 overflow-y-auto divide-y divide-white/4">
        <AnimatePresence>
          {notifications.map((n, i) => {
            const Icon = n.icon;
            return (
              <motion.div key={n.id}
                initial={{ opacity: 0, x: -8, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                exit={{ opacity: 0, x: 8, height: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => markRead(n.id)}
                className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-white/2"
                style={{ background: n.read ? "transparent" : `${n.color}04` }}>

                {!n.read && <div className="w-1 h-1 rounded-full mt-2 shrink-0" style={{ background: n.color }} />}
                {n.read && <div className="w-1 h-1 shrink-0 mt-2" />}

                <div className="w-6 h-6 flex items-center justify-center border shrink-0"
                  style={{ clipPath: clip(4), borderColor: `${n.color}30`, background: `${n.color}10` }}>
                  <Icon className="h-3 w-3" style={{ color: n.color }} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[8px] font-black text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{n.title}</div>
                  <div className="text-[7px] font-mono text-white/30 leading-relaxed mt-0.5">{n.body}</div>
                  <div className="text-[6px] font-mono text-white/15 mt-0.5">{n.time}</div>
                </div>

                <button onClick={e => { e.stopPropagation(); dismiss(n.id); }}
                  className="text-white/10 hover:text-white/40 transition-colors shrink-0 mt-0.5">
                  <X className="h-3 w-3" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {notifications.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-10">
            <Bell className="h-8 w-8 text-white/10" />
            <span className="text-[8px] font-mono text-white/20">Bildirim yok</span>
          </div>
        )}
      </div>

      {notifications.length > 0 && (
        <div className="px-4 py-2 border-t border-white/5 bg-black/20">
          <button className="w-full text-[7px] font-mono text-white/15 hover:text-white/40 transition-colors">
            Tüm bildirim geçmişi →
          </button>
        </div>
      )}
    </div>
  );
}
