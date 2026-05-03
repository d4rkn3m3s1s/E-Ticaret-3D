import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const CURRENCIES = [
  { code: "USD", symbol: "$", rate: 32.14, change: 0.12 },
  { code: "EUR", symbol: "€", rate: 34.78, change: -0.08 },
  { code: "GBP", symbol: "£", rate: 40.52, change: 0.31 },
];

export function CurrencyBadge() {
  const [rates, setRates] = useState(CURRENCIES);

  useEffect(() => {
    const t = setInterval(() => {
      setRates(prev => prev.map(c => ({
        ...c,
        rate: parseFloat((c.rate + (Math.random() - 0.5) * 0.05).toFixed(2)),
        change: parseFloat(((Math.random() - 0.5) * 0.5).toFixed(2)),
      })));
    }, 10000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex items-center gap-2">
      {rates.map(c => (
        <div key={c.code} className="flex items-center gap-1.5 px-2 py-1 border border-white/5 bg-white/2"
          style={{ clipPath: clip(4) }}>
          <span className="text-[7px] font-mono text-white/20">{c.code}</span>
          <span className="text-[8px] font-mono font-black text-white/40">₺{c.rate.toFixed(2)}</span>
          <span className="flex items-center" style={{ color: c.change >= 0 ? "#00ff41" : "#ef4444" }}>
            {c.change >= 0 ? <TrendingUp className="h-2 w-2" /> : <TrendingDown className="h-2 w-2" />}
            <span className="text-[6px] font-mono">{Math.abs(c.change).toFixed(2)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
