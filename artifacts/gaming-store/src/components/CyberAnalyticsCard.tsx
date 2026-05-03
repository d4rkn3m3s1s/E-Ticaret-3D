import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart3, TrendingUp, TrendingDown, Users, ShoppingCart, DollarSign, Eye, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface MetricData {
  label: string;
  value: string;
  change: number;
  icon: React.ElementType;
  color: string;
  sparkline: number[];
}

const METRICS: MetricData[] = [
  { label: "Günlük Satış", value: "₺284K", change: 12.4, icon: DollarSign, color: "#00ff41", sparkline: [40, 55, 48, 62, 70, 58, 75, 82, 90, 85, 92, 100] },
  { label: "Ziyaretçi", value: "18,420", change: 8.1, icon: Users, color: "#00d4ff", sparkline: [60, 70, 65, 75, 68, 80, 72, 85, 78, 90, 88, 95] },
  { label: "Sepet Oranı", value: "%6.8", change: -1.2, icon: ShoppingCart, color: "#f59e0b", sparkline: [80, 75, 82, 70, 78, 72, 75, 68, 72, 65, 70, 68] },
  { label: "Sayfa Görüntüleme", value: "94,821", change: 15.3, icon: Eye, color: "#a78bfa", sparkline: [30, 45, 55, 50, 65, 58, 72, 68, 80, 75, 88, 95] },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const PERIODS = ["Bugün", "Bu Hafta", "Bu Ay", "Bu Yıl"];

export function CyberAnalyticsCard() {
  const [period, setPeriod] = useState("Bugün");
  const [activeMetric, setActiveMetric] = useState(0);

  const metric = METRICS[activeMetric];
  const maxSpark = Math.max(...metric.sparkline);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Analitik Gösterge</span>
        </div>
        <div className="flex gap-1">
          {PERIODS.map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className="px-2 py-0.5 text-[6px] font-black uppercase transition-all"
              style={{
                clipPath: clip(3),
                background: period === p ? "rgba(0,255,65,0.1)" : "transparent",
                border: `1px solid ${period === p ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.06)"}`,
                color: period === p ? "#00ff41" : "rgba(255,255,255,0.2)",
                fontFamily: "'Barlow Condensed',sans-serif",
              }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-4 border-b border-white/5">
        {METRICS.map((m, i) => {
          const Icon = m.icon;
          const isActive = activeMetric === i;
          return (
            <button key={m.label}
              onClick={() => setActiveMetric(i)}
              className="flex flex-col gap-1 p-3 border-r border-white/5 last:border-0 transition-all hover:bg-white/2"
              style={{ background: isActive ? `${m.color}06` : "transparent", borderBottom: isActive ? `2px solid ${m.color}` : "2px solid transparent" }}>
              <div className="flex items-center justify-between">
                <Icon className="h-3 w-3" style={{ color: isActive ? m.color : "rgba(255,255,255,0.2)" }} />
                <div className={`flex items-center gap-0.5 text-[6px] font-mono ${m.change >= 0 ? "text-primary" : "text-red-400"}`}>
                  {m.change >= 0
                    ? <ArrowUpRight className="h-2.5 w-2.5" />
                    : <ArrowDownRight className="h-2.5 w-2.5" />}
                  {Math.abs(m.change)}%
                </div>
              </div>
              <div className="text-[10px] font-black leading-none" style={{ color: isActive ? m.color : "rgba(255,255,255,0.6)", fontFamily: "'Barlow Condensed',sans-serif" }}>{m.value}</div>
              <div className="text-[6px] font-mono text-white/20">{m.label}</div>
            </button>
          );
        })}
      </div>

      {/* Sparkline chart */}
      <AnimatePresence mode="wait">
        <motion.div key={activeMetric}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="p-4">
          <div className="text-[7px] font-mono text-white/20 mb-3">{metric.label} trendi — {period}</div>
          <div className="flex items-end gap-1 h-20">
            {metric.sparkline.map((v, i) => {
              const heightPct = (v / maxSpark) * 100;
              return (
                <motion.div key={i}
                  className="flex-1 rounded-sm cursor-pointer group relative"
                  style={{ background: `${metric.color}20`, border: `1px solid ${metric.color}15` }}
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ delay: i * 0.04, duration: 0.4 }}
                  whileHover={{ background: `${metric.color}40` }}>
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[5px] font-mono opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                    style={{ color: metric.color }}>
                    {v}
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-[6px] font-mono text-white/15">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00</span>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Summary row */}
      <div className="border-t border-white/5 bg-black/20 px-4 py-2.5">
        <div className="flex items-center gap-4">
          {[
            { label: "En Yüksek Saat", value: "20:00 – 22:00" },
            { label: "Ortalama", value: metric.sparkline.reduce((a, b) => a + b, 0) / metric.sparkline.length | 0 },
            { label: "Zirve", value: Math.max(...metric.sparkline) },
          ].map(s => (
            <div key={s.label}>
              <div className="text-[6px] font-mono text-white/15">{s.label}</div>
              <div className="text-[8px] font-black font-mono" style={{ color: metric.color, fontFamily: "'Barlow Condensed',sans-serif" }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
