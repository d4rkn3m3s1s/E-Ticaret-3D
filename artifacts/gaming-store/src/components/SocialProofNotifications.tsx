import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Eye, Star, Zap } from "lucide-react";

const NAMES = ["Kaan Y.", "Mehmet A.", "Emre K.", "Burak S.", "Çağan D.", "Ali R.", "Ufuk M.", "Serkan T.", "Hasan B.", "Yusuf E.", "Ozan K.", "Deniz A."];
const CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya", "Eskişehir", "Samsun"];
const PRODUCTS = [
  { name: "RTX 4090 24GB", price: "54.999 ₺" },
  { name: "Ryzen 9 7950X3D", price: "18.999 ₺" },
  { name: "ASUS ROG Z790 APEX", price: "17.999 ₺" },
  { name: "Corsair Dominator DDR5", price: "4.999 ₺" },
  { name: "Samsung 990 Pro 2TB", price: "3.499 ₺" },
  { name: "RTX 4070 Ti Super", price: "27.999 ₺" },
  { name: "Intel Core i9-14900K", price: "19.999 ₺" },
  { name: "Noctua NH-D15 Black", price: "2.999 ₺" },
];

const EVENTS = [
  (name: string, city: string, prod: typeof PRODUCTS[0]) => ({
    icon: ShoppingCart,
    iconColor: "#00ff41",
    iconBg: "rgba(0,255,65,0.12)",
    iconBorder: "rgba(0,255,65,0.3)",
    text: <><span className="text-white/80 font-bold">{name}</span> ({city}) <span className="text-white/40">şu an satın aldı</span></>,
    sub: prod.name,
    subColor: "#00ff41",
  }),
  (name: string, city: string, prod: typeof PRODUCTS[0]) => ({
    icon: Eye,
    iconColor: "#60a5fa",
    iconBg: "rgba(96,165,250,0.10)",
    iconBorder: "rgba(96,165,250,0.25)",
    text: <><span className="text-white/80 font-bold">{name}</span> <span className="text-white/40">inceliyor</span></>,
    sub: prod.name,
    subColor: "#60a5fa",
  }),
  (name: string, city: string, prod: typeof PRODUCTS[0]) => ({
    icon: Star,
    iconColor: "#facc15",
    iconBg: "rgba(250,204,21,0.10)",
    iconBorder: "rgba(250,204,21,0.25)",
    text: <><span className="text-white/80 font-bold">{name}</span> <span className="text-white/40">5 yıldız verdi</span></>,
    sub: prod.name,
    subColor: "#facc15",
  }),
  (_name: string, city: string, prod: typeof PRODUCTS[0]) => ({
    icon: Zap,
    iconColor: "hsl(5 100% 55%)",
    iconBg: "rgba(255,60,0,0.10)",
    iconBorder: "rgba(255,60,0,0.25)",
    text: <><span style={{ color: "hsl(5 100% 55%)" }} className="font-bold">Son 3 adet</span> <span className="text-white/40">kaldı!</span></>,
    sub: prod.name,
    subColor: "hsl(5 100% 55%)",
  }),
];

interface Notification {
  id: number;
  icon: typeof ShoppingCart;
  iconColor: string;
  iconBg: string;
  iconBorder: string;
  text: React.ReactNode;
  sub: string;
  subColor: string;
}

let counter = 0;
function makeNotification(): Notification {
  const name = NAMES[Math.floor(Math.random() * NAMES.length)];
  const city = CITIES[Math.floor(Math.random() * CITIES.length)];
  const prod = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
  const eventFn = EVENTS[Math.floor(Math.random() * EVENTS.length)];
  return { id: ++counter, ...eventFn(name, city, prod) };
}

export function SocialProofNotifications() {
  const [toasts, setToasts] = useState<Notification[]>([]);

  useEffect(() => {
    // First notification after 5s, then every 12-18s
    const fire = () => {
      const notif = makeNotification();
      setToasts((prev) => [...prev.slice(-1), notif]); // max 2
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== notif.id));
      }, 5000);
    };

    const firstTimer = setTimeout(() => {
      fire();
      const interval = setInterval(fire, 14000 + Math.random() * 4000);
      return () => clearInterval(interval);
    }, 5000);

    return () => clearTimeout(firstTimer);
  }, []);

  return (
    <div className="fixed bottom-4 left-4 z-40 space-y-2 pointer-events-none" style={{ maxWidth: 280 }}>
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = t.icon;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="relative border bg-[#0d0d0d] px-3 py-2.5 flex items-start gap-2.5 overflow-hidden"
              style={{
                clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                borderColor: "rgba(255,255,255,0.10)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.8)",
              }}
            >
              {/* Left accent line */}
              <div className="absolute left-0 top-0 bottom-0 w-[2px]" style={{ background: t.iconColor }} />

              {/* Shimmer */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{ duration: 1.2, ease: "easeInOut" }}
                className="absolute inset-0 pointer-events-none"
                style={{ background: `linear-gradient(90deg, transparent, ${t.iconColor}10, transparent)` }}
              />

              <div className="shrink-0 w-7 h-7 flex items-center justify-center border rounded-sm"
                style={{ background: t.iconBg, borderColor: t.iconBorder }}>
                <Icon className="h-3.5 w-3.5" style={{ color: t.iconColor }} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] leading-snug text-white/50">{t.text}</p>
                <p className="text-[10px] font-bold truncate mt-0.5" style={{ color: t.subColor }}>{t.sub}</p>
                <p className="text-[8px] text-white/20 mt-0.5 font-mono">Az önce • Tekden Gaming</p>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
