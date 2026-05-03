import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Zap, Clock, ArrowRight, Flame } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const FALLBACK = "/images/placeholder.png";

interface Deal {
  id: number;
  name: string;
  price: number;
  originalPrice: number;
  imageUrl?: string | null;
  stock: number;
  soldPercent?: number;
  endsAt?: Date;
}

interface Props {
  deal: Deal;
  featured?: boolean;
}

function pad(n: number) { return String(n).padStart(2, "0"); }

export function DailyDealCard({ deal, featured = false }: Props) {
  const discount = Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100);
  const endTime = deal.endsAt ?? new Date(Date.now() + 8 * 3600 * 1000);
  const [rem, setRem] = useState(Math.max(0, endTime.getTime() - Date.now()));

  useEffect(() => {
    const t = setInterval(() => setRem(r => Math.max(0, r - 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(rem / 3600000);
  const m = Math.floor((rem % 3600000) / 60000);
  const s = Math.floor((rem % 60000) / 1000);
  const soldPct = deal.soldPercent ?? 42;

  return (
    <Link href={`${BASE}/products/${deal.id}`}>
      <motion.div whileHover={{ scale: 1.01 }} className="group relative border border-white/6 bg-[#080808] overflow-hidden cursor-pointer hover:border-primary/20 transition-all"
        style={{ clipPath: clip(12) }}>
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(0,255,65,0.3),transparent)" }} />

        <div className={`flex ${featured ? "flex-col" : "flex-row"} gap-0`}>
          {/* Image */}
          <div className={`relative overflow-hidden bg-black/50 ${featured ? "h-40" : "w-28 h-28 shrink-0"}`}>
            <img src={deal.imageUrl || FALLBACK} alt={deal.name}
              onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
              className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 border border-red-500/40 bg-red-500/12"
              style={{ clipPath: clip(4) }}>
              <Flame className="h-2.5 w-2.5 text-red-400" fill="currentColor" />
              <span className="text-[7px] font-mono font-black text-red-400">-%{discount}</span>
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 p-3 flex flex-col gap-2">
            <div className={`font-mono font-black ${featured ? "text-sm" : "text-[10px]"} text-white/60 group-hover:text-white/80 transition-colors line-clamp-2 leading-tight`}>
              {deal.name}
            </div>
            <div className="flex items-end gap-2">
              <span className="font-mono font-black text-lg text-primary leading-none">{deal.price.toLocaleString("tr-TR")} ₺</span>
              <span className="text-[9px] font-mono text-white/20 line-through">{deal.originalPrice.toLocaleString("tr-TR")} ₺</span>
            </div>

            {/* Countdown */}
            <div className="flex items-center gap-1.5">
              <Clock className="h-2.5 w-2.5 text-white/15 shrink-0" />
              <div className="flex items-center gap-0.5">
                {[pad(h), pad(m), pad(s)].map((v, i) => (
                  <div key={i} className="flex items-center gap-0.5">
                    {i > 0 && <span className="text-white/15 font-mono text-[8px]">:</span>}
                    <motion.span key={v} initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                      className="font-mono font-black text-[10px] text-primary/70">{v}</motion.span>
                  </div>
                ))}
              </div>
              <span className="text-[6px] font-mono text-white/10 uppercase">kaldı</span>
            </div>

            {/* Sold bar */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-[6px] font-mono text-white/15">
                <span>Satılan: %{soldPct}</span>
                <span>Stok: {deal.stock}</span>
              </div>
              <div className="h-1 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
                <motion.div className="h-full" initial={{ width: 0 }} animate={{ width: `${soldPct}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  style={{ background: soldPct > 70 ? "#ff2200" : soldPct > 40 ? "#f59e0b" : "#00ff41" }} />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <ArrowRight className="h-4 w-4 text-primary" />
        </div>
      </motion.div>
    </Link>
  );
}
