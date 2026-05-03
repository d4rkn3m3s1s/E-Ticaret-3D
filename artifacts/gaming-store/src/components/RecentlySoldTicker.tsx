import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya", "Adana", "Gaziantep", "Kayseri", "Trabzon"];
const NAMES = ["Mert A.", "Elif K.", "Can D.", "Zeynep Y.", "Burak S.", "Fatma Ö.", "Emre T.", "Selin A.", "Tolga K.", "Ayşe G."];

interface SoldEvent {
  id: number;
  productName: string;
  city: string;
  name: string;
  price: number;
  imageUrl?: string;
  timeAgo: string;
}

const FALLBACK_EVENTS: SoldEvent[] = [
  { id: 1, productName: "NVIDIA RTX 4090 24GB", city: "İstanbul", name: "Mert A.", price: 54999, timeAgo: "3 dk önce" },
  { id: 2, productName: "AMD Ryzen 9 7950X3D", city: "Ankara", name: "Elif K.", price: 24999, timeAgo: "7 dk önce" },
  { id: 3, productName: "ASUS ROG Swift OLED", city: "İzmir", name: "Can D.", price: 16499, timeAgo: "12 dk önce" },
  { id: 4, productName: "Corsair DDR5 64GB Kit", city: "Bursa", name: "Zeynep Y.", price: 7499, timeAgo: "18 dk önce" },
  { id: 5, productName: "Samsung 990 Pro 2TB", city: "Antalya", name: "Burak S.", price: 3999, timeAgo: "25 dk önce" },
];

export function RecentlySoldTicker() {
  const [events, setEvents] = useState<SoldEvent[]>(FALLBACK_EVENTS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/products?limit=12&featured=true`)
      .then(r => r.ok ? r.json() : null)
      .then((d: any) => {
        const products = Array.isArray(d) ? d : (d?.products ?? []);
        if (products.length > 0) {
          const newEvents: SoldEvent[] = products.slice(0, 8).map((p: any, i: number) => ({
            id: p.id,
            productName: p.name,
            city: CITIES[i % CITIES.length],
            name: NAMES[i % NAMES.length],
            price: p.price,
            imageUrl: p.imageUrl,
            timeAgo: `${(i + 1) * 4 + Math.floor(Math.random() * 8)} dk önce`,
          }));
          setEvents(newEvents);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrentIdx(i => (i + 1) % events.length);
        setVisible(true);
      }, 400);
    }, 5500);
    return () => clearInterval(id);
  }, [events.length]);

  if (events.length === 0) return null;

  const ev = events[currentIdx];

  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.div
          key={currentIdx}
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 left-6 z-40 max-w-[280px]"
        >
          <div
            className="flex items-center gap-3 p-3 border border-primary/20 bg-[#0c0c0c]/95 backdrop-blur-md shadow-2xl"
            style={{
              clipPath: clip(8),
              boxShadow: "0 8px 32px rgba(0,0,0,0.8), 0 0 0 1px rgba(0,255,65,0.08)",
            }}
          >
            {/* Cart icon */}
            <div className="shrink-0 p-2 bg-primary/12 border border-primary/25" style={{ clipPath: clip(5) }}>
              <ShoppingCart className="h-3.5 w-3.5 text-primary" />
            </div>

            {/* Product image */}
            {ev.imageUrl && (
              <div className="w-9 h-9 bg-black/40 flex items-center justify-center shrink-0 border border-white/6">
                <img src={ev.imageUrl} alt={ev.productName} className="max-w-full max-h-full object-contain p-0.5" />
              </div>
            )}

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="text-[9px] font-mono text-white/60 truncate">{ev.name} · {ev.city}</div>
              <div className="text-[10px] font-black text-white/85 truncate leading-tight">{ev.productName}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[9px] font-mono font-black text-primary">{ev.price.toLocaleString("tr-TR")} ₺</span>
                <span className="text-[7px] text-white/25 font-mono">{ev.timeAgo}</span>
              </div>
            </div>

            {/* Live dot */}
            <div className="shrink-0 flex flex-col items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" style={{ boxShadow: "0 0 6px rgba(0,255,65,0.8)" }} />
              <span className="text-[6px] font-mono text-white/20 uppercase tracking-widest">canlı</span>
            </div>
          </div>

          {/* Progress bar */}
          <motion.div
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: 5.5, ease: "linear" }}
            className="h-[1px] origin-left"
            style={{ background: "rgba(0,255,65,0.4)" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
