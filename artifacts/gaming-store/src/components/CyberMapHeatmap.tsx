import { motion } from "framer-motion";
import { MapPin, Users, Zap } from "lucide-react";
import { useEffect, useState } from "react";

interface City {
  name: string;
  x: number;
  y: number;
  orders: number;
  pulse?: boolean;
}

const TR_CITIES: City[] = [
  { name: "İstanbul", x: 18, y: 30, orders: 1847, pulse: true },
  { name: "Ankara", x: 42, y: 38, orders: 934 },
  { name: "İzmir", x: 14, y: 52, orders: 612 },
  { name: "Bursa", x: 28, y: 32, orders: 423 },
  { name: "Antalya", x: 37, y: 70, orders: 387 },
  { name: "Adana", x: 53, y: 68, orders: 298 },
  { name: "Gaziantep", x: 62, y: 65, orders: 267 },
  { name: "Konya", x: 47, y: 52, orders: 231 },
  { name: "Trabzon", x: 68, y: 22, orders: 189 },
  { name: "Samsun", x: 56, y: 20, orders: 167 },
  { name: "Diyarbakır", x: 72, y: 55, orders: 145 },
  { name: "Kayseri", x: 55, y: 44, orders: 198 },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const maxOrders = Math.max(...TR_CITIES.map(c => c.orders));

export function CyberMapHeatmap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [liveOrder, setLiveOrder] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      const city = TR_CITIES[Math.floor(Math.random() * TR_CITIES.length)];
      setLiveOrder(city.name);
      setTimeout(() => setLiveOrder(null), 1800);
    }, 2500);
    return () => clearInterval(id);
  }, []);

  const totalOrders = TR_CITIES.reduce((s, c) => s + c.orders, 0);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Türkiye Sipariş Haritası</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-2.5 w-2.5 text-white/20" />
          <span className="text-[7px] font-mono text-white/20">{totalOrders.toLocaleString("tr-TR")} sipariş</span>
        </div>
      </div>

      <div className="p-4">
        {/* Map area */}
        <div className="relative w-full" style={{ paddingBottom: "45%" }}>
          <div className="absolute inset-0 border border-white/4 bg-white/1 overflow-hidden" style={{ clipPath: clip(8) }}>
            {/* Grid overlay */}
            <div className="absolute inset-0 opacity-[0.04]" style={{
              backgroundImage: "linear-gradient(rgba(0,255,65,0.8) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,65,0.8) 1px,transparent 1px)",
              backgroundSize: "20px 20px",
            }} />

            {/* Cities */}
            {TR_CITIES.map(city => {
              const size = 4 + (city.orders / maxOrders) * 12;
              const opacity = 0.3 + (city.orders / maxOrders) * 0.7;
              const isHovered = hovered === city.name;
              const isLive = liveOrder === city.name;
              return (
                <div key={city.name}
                  onMouseEnter={() => setHovered(city.name)}
                  onMouseLeave={() => setHovered(null)}
                  className="absolute cursor-pointer group"
                  style={{ left: `${city.x}%`, top: `${city.y}%`, transform: "translate(-50%,-50%)" }}>
                  {/* Pulse ring for high traffic */}
                  {(city.pulse || isLive) && (
                    <motion.div className="absolute rounded-full border border-primary/40"
                      style={{ width: size * 3, height: size * 3, left: -size * 1.5 + size / 2, top: -size * 1.5 + size / 2 }}
                      animate={{ scale: [1, 1.8, 1], opacity: [0.4, 0, 0.4] }}
                      transition={{ duration: 2, repeat: Infinity }} />
                  )}
                  {/* Live order flash */}
                  {isLive && (
                    <motion.div className="absolute rounded-full bg-primary/20"
                      style={{ width: size * 2, height: size * 2, left: -size / 2, top: -size / 2 }}
                      animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
                      transition={{ duration: 0.8 }} />
                  )}
                  {/* Dot */}
                  <div className="rounded-full transition-all duration-200"
                    style={{
                      width: size,
                      height: size,
                      background: isHovered ? "#00ff41" : isLive ? "#00ff41" : "#00ff41",
                      opacity: isHovered ? 1 : opacity,
                      boxShadow: isHovered || isLive ? `0 0 12px #00ff41` : `0 0 4px #00ff4130`,
                    }} />
                  {/* Tooltip */}
                  {isHovered && (
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 whitespace-nowrap z-20">
                      <div className="border border-primary/30 bg-[#080808]/95 px-2 py-1" style={{ clipPath: clip(4) }}>
                        <div className="text-[7px] font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{city.name}</div>
                        <div className="text-[6px] font-mono text-white/30">{city.orders.toLocaleString("tr-TR")} sipariş</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Scan line */}
            <motion.div className="absolute inset-x-0 h-px bg-primary/10 pointer-events-none"
              animate={{ top: ["0%", "100%"] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }} />
          </div>
        </div>

        {/* Top cities */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {TR_CITIES.sort((a, b) => b.orders - a.orders).slice(0, 3).map((city, i) => (
            <div key={city.name} className="border border-white/6 bg-white/1 p-2 text-center" style={{ clipPath: clip(5) }}>
              <div className="text-[7px] font-mono text-white/20 mb-0.5">#{i + 1}</div>
              <div className="text-[8px] font-black text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{city.name}</div>
              <div className="text-[8px] font-black text-primary font-mono">{city.orders.toLocaleString("tr-TR")}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
