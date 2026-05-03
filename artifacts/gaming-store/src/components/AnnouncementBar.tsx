import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Zap } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Announcement {
  id: number;
  message: string;
  link: string | null;
  linkText: string | null;
  color: string;
  bgColor: string;
  icon: string;
  active: boolean;
  sortOrder: number;
}

const FALLBACK: Announcement[] = [
  { id: 1, message: "⚡ RTX 4090'da %10 indirim — bugün sona eriyor!", link: "/products?category=gpu", linkText: "İncele", color: "#00ff41", bgColor: "rgba(0,255,65,0.06)", icon: "⚡", active: true, sortOrder: 1 },
  { id: 2, message: "🚀 5.000₺ üzeri alışverişlerde ÜCRETSİZ KARGO", link: "/products", linkText: "Alışverişe Başla", color: "#f59e0b", bgColor: "rgba(245,158,11,0.06)", icon: "🚀", active: true, sortOrder: 2 },
  { id: 3, message: "🔥 Ryzen 7 7800X3D STOKTA — Türkiye'nin en hızlı işlemcisi", link: "/products?category=cpu", linkText: "Sipariş Ver", color: "#ef4444", bgColor: "rgba(239,68,68,0.05)", icon: "🔥", active: true, sortOrder: 3 },
  { id: 4, message: "🎮 Hazır Gaming Sistemlerde 12 aya kadar 0 faiz taksit", link: "/products?category=hazir-sistem", linkText: "Keşfet", color: "#3b82f6", bgColor: "rgba(59,130,246,0.06)", icon: "🎮", active: true, sortOrder: 4 },
  { id: 5, message: "⭐ 10.000+ mutlu müşteri — Türkiye'nin #1 gaming mağazası", link: null, linkText: null, color: "#a78bfa", bgColor: "rgba(167,139,250,0.05)", icon: "⭐", active: true, sortOrder: 5 },
];

export function AnnouncementBar() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem("ann_dismissed") === "1");
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetch(`${BASE}/api/announcements`)
      .then(r => r.json())
      .then((data: Announcement[]) => {
        if (Array.isArray(data) && data.length > 0) setAnnouncements(data);
        else setAnnouncements(FALLBACK);
      })
      .catch(() => setAnnouncements(FALLBACK));
  }, []);

  useEffect(() => {
    if (announcements.length <= 1 || paused) return;
    intervalRef.current = setInterval(() => {
      setCurrentIdx(i => (i + 1) % announcements.length);
    }, 4500);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [announcements.length, paused]);

  const dismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("ann_dismissed", "1");
  };

  if (dismissed || announcements.length === 0) return null;

  const current = announcements[currentIdx];

  return (
    <div
      className="relative w-full overflow-hidden transition-colors duration-500"
      style={{ background: current.bgColor, borderBottom: `1px solid ${current.color}20` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-screen-2xl mx-auto px-4 h-8 flex items-center justify-between gap-4">
        {/* Prev */}
        {announcements.length > 1 && (
          <button
            onClick={() => setCurrentIdx(i => (i - 1 + announcements.length) % announcements.length)}
            className="shrink-0 transition-opacity opacity-30 hover:opacity-80"
            style={{ color: current.color }}
          >
            <ChevronRight className="h-3.5 w-3.5 rotate-180" />
          </button>
        )}

        {/* Message */}
        <div className="flex-1 flex items-center justify-center min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.22 }}
              className="flex items-center gap-2 text-[11px] font-mono"
            >
              <span className="text-sm leading-none">{current.icon}</span>
              <span className="font-medium" style={{ color: current.color }}>{current.message}</span>
              {current.link && (
                <a
                  href={`${BASE}${current.link}`}
                  className="flex items-center gap-0.5 text-[10px] font-black uppercase tracking-widest shrink-0 hover:opacity-70 transition-opacity"
                  style={{ color: current.color }}
                >
                  <span className="underline underline-offset-2">{current.linkText || "İncele"}</span>
                  <ChevronRight className="h-3 w-3" />
                </a>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2 shrink-0">
          {announcements.length > 1 && (
            <>
              <button
                onClick={() => setCurrentIdx(i => (i + 1) % announcements.length)}
                className="opacity-30 hover:opacity-80 transition-opacity"
                style={{ color: current.color }}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              {/* Dots */}
              <div className="flex items-center gap-1">
                {announcements.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIdx(i)}
                    className="transition-all duration-300"
                    style={{
                      width: i === currentIdx ? 14 : 5,
                      height: 4,
                      borderRadius: 2,
                      background: i === currentIdx ? current.color : `${current.color}30`,
                    }}
                  />
                ))}
              </div>
            </>
          )}
          <button onClick={dismiss} className="opacity-25 hover:opacity-60 transition-opacity ml-0.5" style={{ color: current.color }}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
