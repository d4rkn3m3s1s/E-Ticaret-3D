import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Eye, Star, Zap } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const NAMES = ["Ahmet K.", "Zeynep M.", "Burak Ö.", "Ayşe T.", "Mert D.", "Selin A.", "Emre Y.", "Fatma Ş."];
const PRODUCTS = ["RTX 4090 ASUS ROG", "Ryzen 9 9950X", "Samsung 990 Pro 2TB", "G.Skill Trident Z DDR5", "MSI MAG B650", "Corsair RM1000x", "Logitech G Pro X2", "HyperX Cloud Alpha"];
const ACTIONS = [
  { type: "buy", icon: ShoppingCart, color: "#00ff41", label: "satın aldı" },
  { type: "view", icon: Eye, color: "#00c8ff", label: "inceledi" },
  { type: "review", icon: Star, color: "#fbbf24", label: "yorum yaptı" },
  { type: "wishlist", icon: Zap, color: "#a78bfa", label: "favoriledi" },
];

interface Activity {
  id: number;
  name: string;
  product: string;
  action: typeof ACTIONS[number];
  ago: number;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateActivity(id: number): Activity {
  return {
    id,
    name: pickRandom(NAMES),
    product: pickRandom(PRODUCTS),
    action: pickRandom(ACTIONS),
    ago: Math.floor(Math.random() * 30) + 1,
  };
}

export function LiveActivityFeed() {
  const [items, setItems] = useState<Activity[]>(() =>
    Array.from({ length: 3 }, (_, i) => generateActivity(i))
  );
  const [nextId, setNextId] = useState(100);

  useEffect(() => {
    const t = setInterval(() => {
      setNextId(n => {
        const newItem = generateActivity(n);
        setItems(prev => [newItem, ...prev].slice(0, 5));
        return n + 1;
      });
    }, 4500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        <span className="text-[7px] font-mono text-white/15 uppercase tracking-widest">CANLI AKTİVİTE</span>
      </div>
      <AnimatePresence>
        {items.map((item) => (
          <motion.div key={item.id}
            initial={{ opacity: 0, x: -12, height: 0 }}
            animate={{ opacity: 1, x: 0, height: "auto" }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2.5 p-2.5 border border-white/4 bg-[#080808]"
            style={{ clipPath: clip(6) }}>
            <div className="w-6 h-6 flex items-center justify-center border shrink-0"
              style={{ clipPath: clip(3), borderColor: `${item.action.color}25`, background: `${item.action.color}08` }}>
              <item.action.icon className="h-2.5 w-2.5" style={{ color: item.action.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[8px] font-mono text-white/40 truncate">
                <span className="text-white/60 font-black">{item.name}</span>{" "}
                <span style={{ color: item.action.color }}>{item.action.label}</span>{" "}
                <span className="text-white/25">{item.product}</span>
              </div>
            </div>
            <div className="text-[6px] font-mono text-white/10 shrink-0">{item.ago}dk</div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
