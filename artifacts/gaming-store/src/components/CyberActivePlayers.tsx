import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Eye, ShoppingCart, Search } from "lucide-react";

interface Activity {
  id: number;
  type: "viewing" | "bought" | "searching";
  product: string;
  city: string;
  time: number;
  emoji: string;
}

const PRODUCTS = [
  { name: "RTX 4090 ASUS ROG", emoji: "🎮" },
  { name: "Samsung 990 Pro 4TB", emoji: "💾" },
  { name: "Logitech G Pro X 2", emoji: "🖱️" },
  { name: "LG OLED 27GR95QE", emoji: "🖥️" },
  { name: "Corsair DDR5-6000 32GB", emoji: "🧠" },
  { name: "Razer Kraken V3 HyperSense", emoji: "🎧" },
];
const CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya", "Trabzon"];
const TYPES: Activity["type"][] = ["viewing", "bought", "searching"];

let actId = 0;

function genActivity(): Activity {
  const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
  return {
    id: actId++,
    type: TYPES[Math.floor(Math.random() * TYPES.length)],
    product: product.name,
    city: CITIES[Math.floor(Math.random() * CITIES.length)],
    time: Date.now(),
    emoji: product.emoji,
  };
}

const TYPE_CONFIG = {
  viewing: { icon: Eye, label: "inceliyor", color: "#00d4ff" },
  bought: { icon: ShoppingCart, label: "satın aldı", color: "#00ff41" },
  searching: { icon: Search, label: "arıyor", color: "#a78bfa" },
};

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberActivePlayers() {
  const [activities, setActivities] = useState<Activity[]>(() => [genActivity(), genActivity(), genActivity()]);
  const [onlineCount, setOnlineCount] = useState(1247);

  useEffect(() => {
    const addActivity = setInterval(() => {
      const newAct = genActivity();
      setActivities(prev => [newAct, ...prev].slice(0, 5));
      setOnlineCount(c => c + Math.round((Math.random() - 0.4) * 3));
    }, 2500);
    return () => clearInterval(addActivity);
  }, []);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <motion.div className="w-1.5 h-1.5 rounded-full bg-primary"
            animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Canlı Aktivite</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-2.5 w-2.5 text-white/20" />
          <motion.span key={onlineCount} initial={{ scale: 1.1 }} animate={{ scale: 1 }}
            className="text-[8px] font-black font-mono text-primary">
            {onlineCount.toLocaleString("tr-TR")}
          </motion.span>
          <span className="text-[6px] font-mono text-white/20">çevrimiçi</span>
        </div>
      </div>

      <div className="p-3 space-y-1.5 min-h-[140px]">
        <AnimatePresence initial={false}>
          {activities.map(act => {
            const cfg = TYPE_CONFIG[act.type];
            const Icon = cfg.icon;
            const secondsAgo = Math.round((Date.now() - act.time) / 1000);
            return (
              <motion.div key={act.id}
                initial={{ opacity: 0, y: -8, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-2 border border-white/5 bg-white/1 px-3 py-2"
                style={{ clipPath: clip(5) }}>
                <span className="text-base shrink-0">{act.emoji}</span>
                <Icon className="h-2.5 w-2.5 shrink-0" style={{ color: cfg.color }} />
                <div className="flex-1 min-w-0">
                  <span className="text-[7px] font-mono" style={{ color: cfg.color }}>{act.city}'den biri </span>
                  <span className="text-[7px] font-mono text-white/30 truncate">{act.product}</span>
                  <span className="text-[7px] font-mono text-white/20"> {cfg.label}</span>
                </div>
                <span className="text-[5px] font-mono text-white/15 shrink-0">{secondsAgo < 5 ? "şimdi" : `${secondsAgo}sn`}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
