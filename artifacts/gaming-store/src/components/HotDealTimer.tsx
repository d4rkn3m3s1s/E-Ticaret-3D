import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Clock, X, ShoppingCart } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");

const DEALS = [
  { id: 1, name: "MSI RTX 4090 Suprim X 24G", price: 79900, original: 96000, img: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=200&q=80", color: "#00ff41" },
  { id: 2, name: "ASUS ROG Swift 360Hz 27\" OLED", price: 34500, original: 45000, img: "https://images.unsplash.com/photo-1527443224154-c4a573d93494?w=200&q=80", color: "#a78bfa" },
  { id: 3, name: "Corsair Dominator DDR5 64GB 6400MHz", price: 12800, original: 17500, img: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=200&q=80", color: "#00c8ff" },
];

function pad(n: number) { return n.toString().padStart(2, "0"); }

export function HotDealTimer() {
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem("tg_hotdeal_dismissed") === "1");
  const [dealIdx, setDealIdx] = useState(0);
  const [secs, setSecs] = useState(() => {
    const now = new Date();
    const end = new Date(now); end.setHours(now.getHours() + 2, 0, 0, 0);
    return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  });

  useEffect(() => {
    const id = setInterval(() => {
      setSecs(s => {
        if (s <= 1) { setDealIdx(i => (i + 1) % DEALS.length); return 7200; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const dismiss = () => { sessionStorage.setItem("tg_hotdeal_dismissed", "1"); setDismissed(true); };
  const deal = DEALS[dealIdx];
  const h = pad(Math.floor(secs / 3600));
  const m = pad(Math.floor((secs % 3600) / 60));
  const s = pad(secs % 60);
  const disc = Math.round(((deal.original - deal.price) / deal.original) * 100);

  if (dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: 320, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 320, opacity: 0 }}
        transition={{ type: "spring", damping: 22, delay: 5 }}
        className="fixed bottom-20 right-16 z-[155] w-72"
        style={{ filter: "drop-shadow(0 20px 50px rgba(0,0,0,0.9))" }}
      >
        <div className="border overflow-hidden" style={{ clipPath: clip(14), borderColor: `${deal.color}30`, background: "#0c0c0c" }}>
          {/* Top bar */}
          <div className="flex items-center gap-2 px-3 py-2 border-b"
            style={{ borderColor: `${deal.color}20`, background: `${deal.color}08` }}>
            <Zap className="h-3 w-3" style={{ color: deal.color }} />
            <span className="text-[8px] font-mono font-black uppercase tracking-widest" style={{ color: deal.color }}>
              FLASH FIRSAT — KAÇIRMA!
            </span>
            <div className="ml-auto flex items-center gap-1">
              <Clock className="h-2.5 w-2.5 text-white/20" />
              {[h, m, s].map((v, i) => (
                <span key={i}>
                  <span className="font-mono font-black text-xs text-white/60">{v}</span>
                  {i < 2 && <span className="text-white/15 mx-0.5">:</span>}
                </span>
              ))}
            </div>
            <button onClick={dismiss} className="ml-1 text-white/15 hover:text-white/40 transition-colors">
              <X className="h-3 w-3" />
            </button>
          </div>

          {/* Deal content */}
          <AnimatePresence mode="wait">
            <motion.div key={dealIdx}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="p-3 flex items-center gap-3">
              <div className="w-14 h-14 shrink-0 bg-black/50 flex items-center justify-center border border-white/6"
                style={{ clipPath: clip(5) }}>
                <img src={deal.img} alt={deal.name} className="max-h-full max-w-full object-contain p-1"
                  onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = "0"; }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-bold text-white/60 line-clamp-2 leading-tight mb-1.5">{deal.name}</div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-base" style={{ color: deal.color }}>{fmt(deal.price)}₺</span>
                  <span className="text-white/20 line-through text-[9px] font-mono">{fmt(deal.original)}₺</span>
                  <span className="text-[7px] font-black px-1 py-0.5" style={{ background: `${deal.color}20`, color: deal.color, clipPath: clip(3) }}>
                    %{disc}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* CTA */}
          <div className="px-3 pb-3">
            <Link href={`/products/${deal.id}`}>
              <button className="w-full flex items-center justify-center gap-1.5 py-2 font-black text-xs uppercase tracking-widest text-black"
                style={{ clipPath: clip(8), background: `linear-gradient(135deg,${deal.color},${deal.color}cc)` }}>
                <ShoppingCart className="h-3 w-3" />
                Hemen Al
              </button>
            </Link>
          </div>

          {/* Deal dots */}
          <div className="flex justify-center gap-1 pb-2">
            {DEALS.map((_, i) => (
              <button key={i} onClick={() => setDealIdx(i)}
                className="w-1.5 h-1.5 rounded-full transition-all"
                style={{ background: dealIdx === i ? deal.color : "rgba(255,255,255,0.1)" }} />
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
