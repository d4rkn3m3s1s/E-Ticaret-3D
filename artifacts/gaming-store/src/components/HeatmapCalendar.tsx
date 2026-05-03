import { motion } from "framer-motion";
import { CalendarDays } from "lucide-react";

interface HeatmapCalendarProps {
  title?: string;
  color?: string;
  data?: number[];
}

function generateData(n = 52 * 7): number[] {
  return Array.from({ length: n }, () => Math.random() < 0.4 ? 0 : Math.floor(Math.random() * 5));
}

export function HeatmapCalendar({ title = "Alışveriş Aktivitesi", color = "#00ff41", data = generateData() }: HeatmapCalendarProps) {
  const weeks = 26;
  const days = 7;
  const grid = Array.from({ length: weeks }, (_, w) => Array.from({ length: days }, (_, d) => data[w * days + d] ?? 0));

  const months = ["Eki", "Kas", "Ara", "Oca", "Şub", "Mar", "Nis", "May"];
  const dayLabels = ["Pzt", "", "Çar", "", "Cum", "", "Paz"];

  const getColor = (v: number) => {
    if (v === 0) return "rgba(255,255,255,0.04)";
    const alpha = [0.15, 0.35, 0.55, 0.75, 1][Math.min(v, 4)];
    return `${color}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;
  };

  return (
    <div className="border border-white/8 bg-[#060606] p-4"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      <div className="flex items-center gap-2 mb-4">
        <CalendarDays className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{title}</span>
      </div>

      {/* Month labels */}
      <div className="flex mb-1 ml-6">
        {months.map((m, i) => (
          <div key={m} className="text-[6px] font-mono text-white/20" style={{ width: `${100 / months.length}%` }}>{m}</div>
        ))}
      </div>

      <div className="flex gap-0.5">
        {/* Day labels */}
        <div className="flex flex-col gap-0.5 mr-1">
          {dayLabels.map((d, i) => (
            <div key={i} className="text-[5px] font-mono text-white/20 h-2.5 flex items-center">{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className="flex gap-0.5 flex-1">
          {grid.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-0.5 flex-1">
              {week.map((val, di) => (
                <motion.div key={di}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: (wi * 7 + di) * 0.001, duration: 0.15 }}
                  title={`${val} sipariş`}
                  className="h-2.5 cursor-pointer hover:ring-1 hover:ring-white/20 transition-all"
                  style={{
                    background: getColor(val),
                    clipPath: "polygon(0 0,calc(100% - 1px) 0,100% 1px,100% 100%,1px 100%,0 calc(100% - 1px))",
                  }} />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-3 justify-end">
        <span className="text-[6px] font-mono text-white/20">Az</span>
        {[0, 1, 2, 3, 4].map(v => (
          <div key={v} className="w-2.5 h-2.5" style={{ background: getColor(v === 0 ? 0 : v) }} />
        ))}
        <span className="text-[6px] font-mono text-white/20">Çok</span>
      </div>
    </div>
  );
}
