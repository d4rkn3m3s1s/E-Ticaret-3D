import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Package, Truck, CheckCircle } from "lucide-react";

interface OrderDot {
  id: number;
  city: string;
  x: number;
  y: number;
  status: "ordered" | "shipped" | "delivered";
  product: string;
  time: string;
}

const CITIES: Omit<OrderDot, "id" | "status" | "product" | "time">[] = [
  { city: "İstanbul", x: 18, y: 28 },
  { city: "Ankara", x: 42, y: 34 },
  { city: "İzmir", x: 10, y: 42 },
  { city: "Bursa", x: 22, y: 32 },
  { city: "Antalya", x: 32, y: 58 },
  { city: "Adana", x: 50, y: 55 },
  { city: "Konya", x: 42, y: 48 },
  { city: "Gaziantep", x: 60, y: 55 },
  { city: "Mersin", x: 46, y: 58 },
  { city: "Samsun", x: 52, y: 22 },
  { city: "Trabzon", x: 68, y: 18 },
  { city: "Erzurum", x: 74, y: 28 },
  { city: "Diyarbakır", x: 70, y: 46 },
];

const PRODUCTS = ["RTX 4090", "Ryzen 9", "Samsung SSD", "ROG Headset", "Razer Mouse", "Corsair RAM"];
const STATUSES: OrderDot["status"][] = ["ordered", "shipped", "delivered"];

const STATUS_CONFIG = {
  ordered: { color: "#ff6b00", icon: Package, label: "Sipariş Alındı" },
  shipped: { color: "#00d4ff", icon: Truck, label: "Kargoda" },
  delivered: { color: "#00ff41", icon: CheckCircle, label: "Teslim Edildi" },
};

let nextDotId = 1;

export function RealTimeOrderMap() {
  const [dots, setDots] = useState<OrderDot[]>([]);

  useEffect(() => {
    const add = () => {
      const city = CITIES[Math.floor(Math.random() * CITIES.length)];
      const dot: OrderDot = {
        id: nextDotId++,
        ...city,
        status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
        product: PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)],
        time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
      };
      setDots(prev => [...prev.slice(-12), dot]);
    };

    add();
    const id = setInterval(add, 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <MapPin className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Canlı Sipariş Haritası</span>
        <motion.div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
          animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
      </div>

      <div className="relative p-3">
        {/* Stylized Turkey map background */}
        <div className="relative h-40 bg-black/30 overflow-hidden border border-white/4"
          style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: "linear-gradient(rgba(0,255,65,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.5) 1px, transparent 1px)", backgroundSize: "20% 20%" }} />

          {/* Turkey silhouette approximation with text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[8px] font-mono text-white/6 uppercase tracking-[0.5em]">TÜRKİYE</span>
          </div>

          {/* Order dots */}
          <AnimatePresence>
            {dots.map(dot => {
              const cfg = STATUS_CONFIG[dot.status];
              const Icon = cfg.icon;
              return (
                <motion.div key={dot.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  style={{ position: "absolute", left: `${dot.x}%`, top: `${dot.y}%`, transform: "translate(-50%,-50%)" }}
                  className="group cursor-pointer z-10">
                  {/* Pulse ring */}
                  <motion.div className="absolute inset-0 rounded-full"
                    style={{ background: cfg.color, opacity: 0.3 }}
                    animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }} />

                  {/* Dot */}
                  <div className="w-3 h-3 rounded-full border flex items-center justify-center relative"
                    style={{ background: `${cfg.color}20`, borderColor: `${cfg.color}60` }}>
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.color }} />
                  </div>

                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                    <div className="border border-white/10 bg-[#080808]/95 px-2 py-1"
                      style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                      <div className="text-[6px] font-black font-mono" style={{ color: cfg.color }}>{dot.city}</div>
                      <div className="text-[5px] font-mono text-white/50">{dot.product}</div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Legend */}
        <div className="flex gap-4 mt-2 justify-center">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
            const Icon = cfg.icon;
            return (
              <div key={key} className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.color }} />
                <span className="text-[6px] font-mono text-white/25">{cfg.label}</span>
              </div>
            );
          })}
        </div>

        {/* Recent orders */}
        <div className="mt-2 space-y-1 max-h-16 overflow-hidden">
          <AnimatePresence initial={false}>
            {dots.slice(-3).reverse().map(dot => {
              const cfg = STATUS_CONFIG[dot.status];
              return (
                <motion.div key={dot.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-[7px] font-mono text-white/25">
                  <div className="w-1 h-1 rounded-full shrink-0" style={{ background: cfg.color }} />
                  <span className="text-white/40 font-black">{dot.city}</span>
                  <span>{dot.product}</span>
                  <span className="ml-auto" style={{ color: cfg.color }}>{dot.time}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
