import { motion } from "framer-motion";
import { StatCounter } from "./StatCounter";

const STATS = [
  { label: "Mutlu Oyuncu", value: 18400, suffix: "+", color: "#00ff41" },
  { label: "Ürün Çeşidi", value: 2800, suffix: "+", color: "#00c8ff" },
  { label: "Marka", value: 120, suffix: "+", color: "#a78bfa" },
  { label: "Ortalama Puan", value: 4.9, suffix: "/5", color: "#fbbf24", decimals: 1 },
];

export function HeroMetrics() {
  return (
    <div className="border-t border-b border-white/5 bg-[#050505] py-6">
      <div className="container mx-auto px-4">
        <StatCounter stats={STATS} />
      </div>
    </div>
  );
}
