import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Megaphone, X, ChevronLeft, ChevronRight } from "lucide-react";

interface Announcement {
  id: number;
  type: "info" | "warning" | "promo" | "new";
  title: string;
  body: string;
  link?: string;
  linkLabel?: string;
  date: string;
}

const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1, type: "promo", title: "Yaz Gaming Festivali Başladı!",
    body: "24 Temmuz'a kadar tüm gaming aksesuvarlarda %40'a kadar indirim. Kaçırmayın!",
    link: "/deals", linkLabel: "Fırsatları Gör", date: "3 May 2026",
  },
  {
    id: 2, type: "new", title: "RTX 5080 Serisi Stoğa Girdi",
    body: "NVIDIA GeForce RTX 5080 ve 5090 serisi ekran kartları mağazamızda! Stoklar sınırlı.",
    link: "/products?q=RTX+5080", linkLabel: "Stoku Gör", date: "1 May 2026",
  },
  {
    id: 3, type: "info", title: "Kargo Süreleri Güncellendi",
    body: "Bayram tatili nedeniyle 8-12 Mayıs tarihleri arasında kargo süreleri 1-2 gün uzayabilir.",
    date: "28 Nis 2026",
  },
  {
    id: 4, type: "warning", title: "Sitede Bakım Çalışması",
    body: "10 Mayıs 02:00 - 04:00 saatleri arasında planlı bakım yapılacaktır.",
    date: "25 Nis 2026",
  },
];

const TYPE_CONFIG = {
  info: { color: "#00d4ff", label: "BİLGİ" },
  warning: { color: "#ff6b00", label: "UYARI" },
  promo: { color: "#00ff41", label: "KAMPANYA" },
  new: { color: "#ff00aa", label: "YENİ" },
};

export function StoreAnnouncement() {
  const [idx, setIdx] = useState(0);
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());

  const visible = ANNOUNCEMENTS.filter(a => !dismissed.has(a.id));
  const current = visible[idx % Math.max(1, visible.length)];

  useEffect(() => {
    if (visible.length <= 1) return;
    const id = setInterval(() => setIdx(p => (p + 1) % visible.length), 6000);
    return () => clearInterval(id);
  }, [visible.length]);

  if (!current || visible.length === 0) return null;
  const cfg = TYPE_CONFIG[current.type];

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Megaphone className="h-3.5 w-3.5" style={{ color: cfg.color }} />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          Duyurular
        </span>
        <span className="ml-auto text-[7px] font-mono text-white/20">{idx + 1}/{visible.length}</span>
      </div>

      <div className="relative">
        <AnimatePresence mode="wait">
          <motion.div key={current.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="p-4 space-y-2">

            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[7px] font-black font-mono px-1.5 py-0.5 border uppercase"
                  style={{ color: cfg.color, borderColor: `${cfg.color}40`, background: `${cfg.color}10` }}>
                  {cfg.label}
                </span>
                <span className="text-[7px] font-mono text-white/20">{current.date}</span>
              </div>
              <button onClick={() => setDismissed(s => new Set([...s, current.id]))}
                className="p-0.5 text-white/15 hover:text-white/50 transition-colors shrink-0">
                <X className="h-3 w-3" />
              </button>
            </div>

            <div className="text-sm font-bold text-white/80" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{current.title}</div>
            <div className="text-[9px] font-mono text-white/35 leading-relaxed">{current.body}</div>

            {current.link && (
              <a href={current.link} className="inline-flex items-center gap-1 text-[8px] font-mono transition-colors hover:opacity-80"
                style={{ color: cfg.color }}>
                {current.linkLabel ?? "Daha Fazla"} →
              </a>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        {visible.length > 1 && (
          <div className="flex items-center justify-center gap-2 pb-2">
            <button onClick={() => setIdx(p => (p - 1 + visible.length) % visible.length)}
              className="p-1 text-white/20 hover:text-white/60 transition-colors">
              <ChevronLeft className="h-3 w-3" />
            </button>
            <div className="flex gap-1">
              {visible.map((_, i) => (
                <button key={i} onClick={() => setIdx(i)}
                  className="w-1 h-1 rounded-full transition-all"
                  style={{ background: i === idx % visible.length ? cfg.color : "rgba(255,255,255,0.15)" }} />
              ))}
            </div>
            <button onClick={() => setIdx(p => (p + 1) % visible.length)}
              className="p-1 text-white/20 hover:text-white/60 transition-colors">
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
