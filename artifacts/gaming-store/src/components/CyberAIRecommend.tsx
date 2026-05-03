import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Sparkles, ChevronRight, RefreshCw } from "lucide-react";
import { Link } from "wouter";

interface Recommendation {
  id: number;
  name: string;
  reason: string;
  price: number;
  match: number;
  emoji: string;
  category: string;
}

const ALL_RECS: Recommendation[] = [
  { id: 1, name: "RTX 4090 ASUS ROG STRIX 24GB", reason: "Son aramalarınıza göre yüksek performanslı GPU arıyorsunuz", price: 59999, match: 97, emoji: "🎮", category: "Ekran Kartı" },
  { id: 2, name: "Samsung 990 Pro 4TB NVMe", reason: "Mevcut sisteminizle uyumlu, en hızlı SSD seçeneği", price: 7499, match: 94, emoji: "💾", category: "Depolama" },
  { id: 3, name: "Logitech G Pro X 2 Lightspeed", reason: "Favori oyunlarınıza göre hassas optik sensör tercih edilmeli", price: 4299, match: 91, emoji: "🖱️", category: "Mouse" },
  { id: 4, name: "LG 27GR95QE-B 27\" OLED 240Hz", reason: "Mevcut GPU'nuzla 1440p@240Hz maksimum performans", price: 18999, match: 89, emoji: "🖥️", category: "Monitör" },
  { id: 5, name: "Corsair Vengeance DDR5-6000 32GB", reason: "Anakartınız DDR5'i destekliyor, upgrade zamanı", price: 4999, match: 88, emoji: "🧠", category: "RAM" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberAIRecommend() {
  const [recs, setRecs] = useState(ALL_RECS.slice(0, 3));
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    setTimeout(() => setScanning(false), 1800);
  }, []);

  const refresh = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    const shuffled = [...ALL_RECS].sort(() => Math.random() - 0.5);
    setRecs(shuffled.slice(0, 3));
    setLoading(false);
  };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <motion.div animate={{ rotate: scanning ? 360 : 0 }} transition={{ duration: 1.5, repeat: scanning ? Infinity : 0, ease: "linear" }}>
            <Bot className="h-3.5 w-3.5 text-primary" />
          </motion.div>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>AI Öneri Motoru</span>
          {scanning && <span className="text-[7px] font-mono text-primary animate-pulse">Analiz ediliyor...</span>}
        </div>
        <button onClick={refresh} disabled={loading}
          className="flex items-center gap-1 text-[7px] font-mono text-white/20 hover:text-white/50 transition-colors disabled:opacity-40">
          <RefreshCw className={`h-2.5 w-2.5 ${loading ? "animate-spin" : ""}`} />
          Yenile
        </button>
      </div>

      <AnimatePresence mode="wait">
        {scanning ? (
          <motion.div key="scanning" exit={{ opacity: 0 }} className="p-6 space-y-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 bg-white/2 border border-white/4 overflow-hidden relative" style={{ clipPath: clip(5) }}>
                <motion.div className="absolute inset-0 -translate-x-full"
                  animate={{ translateX: ["−100%", "200%"] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                  style={{ background: "linear-gradient(90deg,transparent,rgba(0,255,65,0.06),transparent)" }} />
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="divide-y divide-white/4">
            {recs.map((rec, i) => (
              <motion.div key={`${rec.id}-${i}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}>
                <Link href={`/products/${rec.id}`}>
                  <div className="flex items-start gap-3 px-4 py-3 hover:bg-white/2 transition-colors group cursor-pointer">
                    <div className="text-2xl shrink-0">{rec.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <Sparkles className="h-2.5 w-2.5 text-primary/60 shrink-0" />
                        <span className="text-[6px] font-mono text-white/20 uppercase">{rec.category}</span>
                        <div className="ml-auto shrink-0 text-[8px] font-black font-mono" style={{ color: rec.match > 90 ? "#00ff41" : "#f59e0b" }}>
                          %{rec.match} eşleşme
                        </div>
                      </div>
                      <div className="text-[9px] font-bold text-white/65 line-clamp-1 group-hover:text-white/85 transition-colors"
                        style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{rec.name}</div>
                      <div className="text-[7px] font-mono text-white/20 mt-0.5 line-clamp-1">{rec.reason}</div>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-[10px] font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                          {rec.price.toLocaleString("tr-TR")} ₺
                        </span>
                        <ChevronRight className="h-3 w-3 text-white/15 group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="px-4 py-2.5 border-t border-white/5 bg-white/1">
        <div className="text-[6px] font-mono text-white/15 text-center">
          AI, göz atma geçmişiniz ve tercihlerinize göre öneri üretir.
        </div>
      </div>
    </div>
  );
}
