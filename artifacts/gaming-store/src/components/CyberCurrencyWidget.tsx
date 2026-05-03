import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, DollarSign } from "lucide-react";

interface Currency {
  code: string;
  symbol: string;
  name: string;
  base: number;
  emoji: string;
}

const CURRENCIES: Currency[] = [
  { code: "USD", symbol: "$", name: "Amerikan Doları", base: 32.45, emoji: "🇺🇸" },
  { code: "EUR", symbol: "€", name: "Euro", base: 35.12, emoji: "🇪🇺" },
  { code: "GBP", symbol: "£", name: "İngiliz Sterlini", base: 41.23, emoji: "🇬🇧" },
  { code: "JPY", symbol: "¥", name: "Japon Yeni", base: 0.217, emoji: "🇯🇵" },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberCurrencyWidget() {
  const [rates, setRates] = useState(CURRENCIES.map(c => ({ ...c, current: c.base, change: 0 })));

  useEffect(() => {
    const update = () => {
      setRates(prev => prev.map(c => {
        const change = (Math.random() - 0.5) * 0.15;
        const newVal = Math.max(0.01, c.current + change);
        return { ...c, current: parseFloat(newVal.toFixed(3)), change: parseFloat(change.toFixed(3)) };
      }));
    };
    const id = setInterval(update, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(10) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <DollarSign className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Döviz Kurları</span>
        <div className="ml-auto flex items-center gap-1">
          <motion.div className="w-1 h-1 rounded-full bg-primary" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 2, repeat: Infinity }} />
          <span className="text-[6px] font-mono text-white/20">Canlı · TRY</span>
        </div>
      </div>

      <div className="divide-y divide-white/4">
        {rates.map((c, i) => {
          const isUp = c.change > 0;
          const isDown = c.change < 0;
          const TrendIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;
          const color = isUp ? "#00ff41" : isDown ? "#ef4444" : "#6b7280";

          return (
            <motion.div key={c.code}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 px-4 py-2.5">
              <span className="text-base shrink-0">{c.emoji}</span>
              <div className="flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-[8px] font-black text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{c.code}</span>
                  <span className="text-[6px] font-mono text-white/15">{c.name}</span>
                </div>
                <div className="text-[6px] font-mono text-white/15">{c.symbol}1 = {c.current.toFixed(3)} ₺</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <TrendIcon className="h-3 w-3" style={{ color }} />
                <motion.span key={c.current}
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 1 }}
                  className="text-[9px] font-black font-mono"
                  style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {c.current.toFixed(3)}₺
                </motion.span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="px-4 py-2 border-t border-white/5 bg-white/1">
        <div className="text-[5px] font-mono text-white/10 text-center">Gösterge amaçlı. TCMB döviz kurları baz alınmıştır.</div>
      </div>
    </div>
  );
}
