import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight, Zap } from "lucide-react";

interface GameEvent {
  date: string;
  title: string;
  type: "release" | "sale" | "tournament" | "update";
  color: string;
}

const EVENTS: GameEvent[] = [
  { date: "2026-05-05", title: "GTA VI PC Çıkış", type: "release", color: "#ff6b00" },
  { date: "2026-05-10", title: "Steam Yaz İndirimi", type: "sale", color: "#00ff41" },
  { date: "2026-05-15", title: "Tekden Turnuvası", type: "tournament", color: "#00d4ff" },
  { date: "2026-05-18", title: "VALORANT 9.0 Update", type: "update", color: "#a78bfa" },
  { date: "2026-05-22", title: "RTX 5090 Stok", type: "release", color: "#ff00aa" },
  { date: "2026-05-25", title: "Flash Fırsat Günü", type: "sale", color: "#00ff41" },
  { date: "2026-05-28", title: "E-Spor Maçları", type: "tournament", color: "#00d4ff" },
];

const TYPE_LABELS: Record<string, string> = { release: "ÇIKIŞ", sale: "İNDİRİM", tournament: "TURNUVA", update: "GÜNCELLEME" };

const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export function GamingCalendar() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = (firstDay.getDay() + 6) % 7;
  const daysInMonth = lastDay.getDate();

  const prev = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const next = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const getEvents = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return EVENTS.filter(e => e.date === dateStr);
  };

  const monthLabel = new Date(year, month).toLocaleDateString("tr-TR", { month: "long", year: "numeric" });

  const selectedEvents = selectedDate ? EVENTS.filter(e => e.date === selectedDate) : [];

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Gaming Takvimi</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prev} className="p-1 text-white/20 hover:text-white/60 transition-colors"><ChevronLeft className="h-3.5 w-3.5" /></button>
          <span className="text-[8px] font-mono text-white/40 uppercase">{monthLabel}</span>
          <button onClick={next} className="p-1 text-white/20 hover:text-white/60 transition-colors"><ChevronRight className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      <div className="p-3">
        {/* Day labels */}
        <div className="grid grid-cols-7 mb-1">
          {DAYS.map(d => (
            <div key={d} className="text-center text-[6px] font-mono text-white/20 uppercase py-1">{d}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-0.5">
          {Array.from({ length: startDow }).map((_, i) => <div key={`empty-${i}`} />)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
            const events = getEvents(day);
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isToday = day === now.getDate() && month === now.getMonth() && year === now.getFullYear();
            const isSelected = selectedDate === dateStr;
            const hasEvent = events.length > 0;

            return (
              <motion.div key={day}
                whileHover={{ scale: 1.1 }}
                onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                className={`relative h-7 flex flex-col items-center justify-center cursor-pointer transition-all ${isSelected ? "border border-primary/40 bg-primary/10" : isToday ? "border border-white/20 bg-white/5" : hasEvent ? "bg-white/2 hover:bg-white/4" : "hover:bg-white/2"}`}
                style={{ clipPath: "polygon(0 0,calc(100% - 2px) 0,100% 2px,100% 100%,2px 100%,0 calc(100% - 2px))" }}>
                <span className={`text-[8px] font-mono ${isToday ? "text-primary font-black" : isSelected ? "text-primary" : "text-white/40"}`}>{day}</span>
                {hasEvent && (
                  <div className="flex gap-0.5 mt-0.5">
                    {events.slice(0, 2).map((e, i) => (
                      <div key={i} className="w-1 h-1 rounded-full" style={{ background: e.color }} />
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Selected events */}
        {selectedEvents.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            className="mt-3 pt-3 border-t border-white/5 space-y-1.5">
            {selectedEvents.map((event, i) => (
              <div key={i} className="flex items-center gap-2 p-1.5 border border-white/5"
                style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))", background: `${event.color}08` }}>
                <Zap className="h-2.5 w-2.5 shrink-0" style={{ color: event.color }} />
                <div>
                  <div className="text-[8px] font-bold text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{event.title}</div>
                  <div className="text-[6px] font-mono uppercase" style={{ color: event.color }}>{TYPE_LABELS[event.type]}</div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
