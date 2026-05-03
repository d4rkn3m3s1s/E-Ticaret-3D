import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingDown, TrendingUp, Clock, Calendar, ArrowRight } from "lucide-react";

interface PricePoint {
  date: string;
  price: number;
  event?: string;
}

interface CyberPriceHistoryProps {
  productName?: string;
  currentPrice?: number;
  lowestEver?: number;
  highestEver?: number;
  currency?: string;
  history?: PricePoint[];
}

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const DEFAULT_HISTORY: PricePoint[] = [
  { date: "Oca '25", price: 69999 },
  { date: "Şub '25", price: 67999 },
  { date: "Mar '25", price: 65499, event: "İndirim" },
  { date: "Nis '25", price: 63999 },
  { date: "May '25", price: 59999, event: "Flash Satış" },
];

const PERIODS = ["3 Ay", "6 Ay", "1 Yıl"];

export function CyberPriceHistory({
  productName = "RTX 4090 ASUS ROG STRIX",
  currentPrice = 59999,
  lowestEver = 57499,
  highestEver = 74999,
  currency = "₺",
  history = DEFAULT_HISTORY,
}: CyberPriceHistoryProps) {
  const [period, setPeriod] = useState("3 Ay");
  const [hovered, setHovered] = useState<number | null>(null);

  const maxPrice = Math.max(...history.map(h => h.price));
  const minPrice = Math.min(...history.map(h => h.price));
  const priceRange = maxPrice - minPrice;
  const priceChange = history[history.length - 1].price - history[0].price;
  const priceChangePct = ((priceChange / history[0].price) * 100).toFixed(1);
  const isDown = priceChange < 0;

  // SVG line chart
  const w = 280;
  const h = 80;
  const pad = 10;
  const points = history.map((item, i) => ({
    x: pad + (i / (history.length - 1)) * (w - 2 * pad),
    y: priceRange === 0 ? h / 2 : pad + ((maxPrice - item.price) / priceRange) * (h - 2 * pad),
    ...item,
  }));
  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaD = pathD + ` L${points[points.length - 1].x},${h} L${points[0].x},${h} Z`;

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Fiyat Geçmişi</span>
        </div>
        <div className="flex gap-1">
          {PERIODS.map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className="px-2 py-0.5 text-[6px] font-black uppercase transition-all"
              style={{ clipPath: clip(3), background: period === p ? "rgba(0,255,65,0.1)" : "transparent", border: `1px solid ${period === p ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.06)"}`, color: period === p ? "#00ff41" : "rgba(255,255,255,0.2)", fontFamily: "'Barlow Condensed',sans-serif" }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        {/* Header stats */}
        <div className="flex items-center gap-4">
          <div>
            <div className="text-[7px] font-mono text-white/20 mb-0.5">Şu an</div>
            <div className="text-2xl font-black" style={{ color: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
              {currentPrice.toLocaleString("tr-TR")}{currency}
            </div>
          </div>
          <div className="flex items-center gap-1.5 border border-white/6 bg-white/2 px-3 py-1.5"
            style={{ clipPath: clip(5), borderColor: isDown ? "rgba(0,255,65,0.3)" : "rgba(239,68,68,0.3)", background: isDown ? "rgba(0,255,65,0.06)" : "rgba(239,68,68,0.06)" }}>
            {isDown ? <TrendingDown className="h-3 w-3 text-primary" /> : <TrendingUp className="h-3 w-3 text-red-400" />}
            <span className="text-[8px] font-black font-mono" style={{ color: isDown ? "#00ff41" : "#ef4444", fontFamily: "'Barlow Condensed',sans-serif" }}>
              {isDown ? "" : "+"}{priceChangePct}%
            </span>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="relative border border-white/4 bg-black/20" style={{ clipPath: clip(8) }}>
          <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none"
            onMouseLeave={() => setHovered(null)}>
            {/* Grid lines */}
            {[0.25, 0.5, 0.75].map(pct => (
              <line key={pct} x1={0} y1={h * pct} x2={w} y2={h * pct} stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
            ))}

            {/* Area fill */}
            <defs>
              <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00ff41" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#00ff41" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path d={areaD} fill="url(#priceGrad)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} />

            {/* Line */}
            <motion.path d={pathD} fill="none" stroke="#00ff41" strokeWidth="1.5"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }} />

            {/* Data points */}
            {points.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r="12" fill="transparent"
                  onMouseEnter={() => setHovered(i)} />
                <motion.circle cx={p.x} cy={p.y} r={hovered === i ? 4 : 2.5}
                  fill={hovered === i ? "#00ff41" : "#00ff4180"}
                  stroke="#060606" strokeWidth="1"
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ delay: i * 0.08 }}
                  style={{ transformOrigin: `${p.x}px ${p.y}px` }} />

                {/* Tooltip */}
                {hovered === i && (
                  <g>
                    <rect x={Math.min(p.x - 30, w - 65)} y={p.y - 28} width={60} height={20} rx="2"
                      fill="#0d0d0d" stroke="rgba(0,255,65,0.3)" strokeWidth="0.5" />
                    <text x={Math.min(p.x - 30, w - 65) + 30} y={p.y - 14} textAnchor="middle"
                      fontSize="7" fill="#00ff41" fontFamily="monospace">
                      {p.price.toLocaleString("tr-TR")}{currency}
                    </text>
                  </g>
                )}

                {/* Event labels */}
                {p.event && (
                  <g>
                    <rect x={p.x - 18} y={p.y + 5} width={36} height={10} rx="1"
                      fill="rgba(0,255,65,0.15)" stroke="rgba(0,255,65,0.3)" strokeWidth="0.5" />
                    <text x={p.x} y={p.y + 13} textAnchor="middle" fontSize="5" fill="#00ff41" fontFamily="monospace">
                      {p.event}
                    </text>
                  </g>
                )}
              </g>
            ))}
          </svg>

          {/* X-axis labels */}
          <div className="flex justify-between px-2 pb-1">
            {points.map(p => (
              <span key={p.date} className="text-[5px] font-mono text-white/20">{p.date}</span>
            ))}
          </div>
        </div>

        {/* Lowest / Highest ever */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Tüm Zamanların En Düşüğü", value: lowestEver, color: "#00ff41", icon: TrendingDown },
            { label: "Tüm Zamanların En Yükseği", value: highestEver, color: "#ef4444", icon: TrendingUp },
          ].map(({ label, value, color, icon: Icon }) => (
            <div key={label} className="border border-white/5 bg-white/2 p-2.5" style={{ clipPath: clip(6) }}>
              <div className="flex items-center gap-1 mb-1">
                <Icon className="h-2.5 w-2.5" style={{ color }} />
                <span className="text-[6px] font-mono text-white/20">{label}</span>
              </div>
              <div className="text-[10px] font-black font-mono" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                {value.toLocaleString("tr-TR")}{currency}
              </div>
            </div>
          ))}
        </div>

        <button className="flex items-center gap-1 text-[7px] font-mono text-primary/40 hover:text-primary transition-colors">
          <Calendar className="h-3 w-3" />
          Fiyat Takibine Al <ArrowRight className="h-2.5 w-2.5" />
        </button>
      </div>
    </div>
  );
}
