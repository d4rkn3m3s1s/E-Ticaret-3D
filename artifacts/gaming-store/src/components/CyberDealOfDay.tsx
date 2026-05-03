import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Zap, ShoppingCart, Clock, Eye, Heart, Star } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function pad(n: number) { return String(Math.max(0, n)).padStart(2, "0"); }

export function CyberDealOfDay() {
  // End of today
  const [end] = useState(() => {
    const d = new Date();
    d.setHours(23, 59, 59, 0);
    return d;
  });
  const [time, setTime] = useState({ h: 0, m: 0, s: 0 });
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = end.getTime() - Date.now();
      setTime({ h: Math.floor(diff / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [end]);

  return (
    <div className="border overflow-hidden" style={{ clipPath: clip(14), borderColor: "rgba(255,107,0,0.25)", background: "linear-gradient(135deg,rgba(255,107,0,0.08),transparent 60%),#070707" }}>
      <div className="h-0.5 bg-gradient-to-r from-[#ff6b00] via-[#ff6b0060] to-transparent" />

      <div className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-1.5 border border-[#ff6b00]/40 bg-[#ff6b00]/10 px-2.5 py-1" style={{ clipPath: clip(4) }}>
            <Zap className="h-3 w-3 text-[#ff6b00]" />
            <span className="text-[8px] font-black uppercase text-[#ff6b00]" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Günün Fırsatı</span>
          </div>
          <div className="flex items-center gap-1">
            {["h", "m", "s"].map((unit, i) => (
              <div key={unit} className="flex items-center gap-0.5">
                <motion.div key={unit === "h" ? time.h : unit === "m" ? time.m : time.s}
                  initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                  className="font-black font-mono text-[9px] border border-[#ff6b00]/25 bg-[#ff6b00]/08 px-1.5 py-0.5 text-[#ff6b00]"
                  style={{ clipPath: clip(3), fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {pad(unit === "h" ? time.h : unit === "m" ? time.m : time.s)}
                </motion.div>
                {i < 2 && <span className="text-[#ff6b00]/40 text-[9px] font-bold">:</span>}
              </div>
            ))}
            <span className="text-[6px] font-mono text-white/20 ml-0.5">kaldı</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
          {/* Product */}
          <div className="md:col-span-3">
            <div className="flex items-start gap-4">
              <div className="w-24 h-24 flex items-center justify-center border border-[#ff6b00]/20 bg-[#ff6b00]/05 text-5xl shrink-0"
                style={{ clipPath: clip(10) }}>
                🎮
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[6px] font-mono text-white/20 uppercase">ASUS ROG</span>
                  <span className="text-[6px] font-black border border-yellow-400/30 bg-yellow-400/8 text-yellow-400 px-1.5 py-0.5" style={{ clipPath: clip(3) }}>⭐ EN İYİ FIYAT</span>
                </div>
                <div className="text-xl font-black text-white/80 leading-tight mb-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  ASUS ROG STRIX RTX 4090 OC 24GB GDDR6X
                </div>
                <div className="flex items-center gap-1 mb-3">
                  {[1,2,3,4,5].map(s => <Star key={s} className="h-2.5 w-2.5 text-yellow-400 fill-yellow-400" />)}
                  <span className="text-[7px] font-mono text-white/20">(2,847 değerlendirme)</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["24GB GDDR6X", "PCIe 5.0", "DLSS 3.5", "Ada Lovelace"].map(f => (
                    <span key={f} className="text-[6px] font-mono border border-white/8 bg-white/2 px-2 py-0.5" style={{ clipPath: clip(3) }}>{f}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="text-4xl font-black text-[#ff6b00]" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>59.999₺</div>
              <div className="flex flex-col">
                <span className="text-[8px] font-mono text-white/20 line-through">69.999₺</span>
                <span className="text-[8px] font-black text-[#ff6b00] border border-[#ff6b00]/30 px-1.5 leading-4" style={{ clipPath: clip(3) }}>-%14</span>
              </div>
            </div>
            <div className="text-[7px] font-mono text-white/20 mb-3 flex items-center gap-1">
              <Eye className="h-2.5 w-2.5" />
              1.247 kişi şu an inceliyor
            </div>

            {/* Stock bar */}
            <div className="mb-3">
              <div className="flex justify-between text-[6px] font-mono text-white/20 mb-1">
                <span>Stok durumu</span>
                <span className="text-[#ff6b00]">Sadece 7 adet kaldı!</span>
              </div>
              <div className="h-1.5 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
                <div className="h-full bg-gradient-to-r from-[#ff6b00]/40 to-[#ff6b00]" style={{ width: "93%" }} />
              </div>
            </div>

            <div className="flex gap-2">
              <Link href="/products/1">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-4 py-2.5 text-[9px] font-black uppercase text-black"
                  style={{ clipPath: clip(6), background: "#ff6b00", fontFamily: "'Barlow Condensed',sans-serif" }}>
                  <ShoppingCart className="h-3.5 w-3.5" /> Sepete Ekle
                </motion.button>
              </Link>
              <button onClick={() => setWishlisted(w => !w)}
                className="p-2.5 border transition-all"
                style={{ clipPath: clip(5), borderColor: wishlisted ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.08)", background: wishlisted ? "rgba(239,68,68,0.08)" : "transparent" }}>
                <Heart className="h-4 w-4" style={{ color: wishlisted ? "#ef4444" : "rgba(255,255,255,0.2)", fill: wishlisted ? "#ef4444" : "transparent" }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
