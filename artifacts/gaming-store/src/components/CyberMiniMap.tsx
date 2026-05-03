import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Map, X } from "lucide-react";

interface Section {
  id: string;
  label: string;
  emoji: string;
}

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface CyberMiniMapProps {
  sections?: Section[];
}

const DEFAULT_SECTIONS: Section[] = [
  { id: "hero", label: "Başlık", emoji: "🏠" },
  { id: "featured", label: "Öne Çıkan", emoji: "⭐" },
  { id: "categories", label: "Kategoriler", emoji: "📂" },
  { id: "deals", label: "Fırsatlar", emoji: "⚡" },
  { id: "products", label: "Ürünler", emoji: "🎮" },
  { id: "community", label: "Topluluk", emoji: "👥" },
  { id: "newsletter", label: "Bülten", emoji: "📧" },
];

export function CyberMiniMap({ sections = DEFAULT_SECTIONS }: CyberMiniMapProps) {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(docH > 0 ? scrollY / docH : 0);

      // Find active section
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 150 && rect.bottom > 0) {
            setActiveSection(sec.id);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 p-2 border border-white/8 bg-[#060606]/80 backdrop-blur text-white/20 hover:text-white/50 hover:border-white/15 transition-all"
        style={{ clipPath: clip(5) }}>
        <Map className="h-3.5 w-3.5" />
        <div className="w-12 h-0.5 bg-white/8 overflow-hidden">
          <div className="h-full bg-primary" style={{ width: `${scrollPct * 100}%` }} />
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }}
              className="absolute bottom-full mb-2 left-0 w-44 border border-white/10 bg-[#070707] z-50 overflow-hidden"
              style={{ clipPath: clip(8) }}>

              <div className="h-0.5 bg-primary/30" />
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/5">
                <span className="text-[7px] font-mono text-white/20 uppercase tracking-widest">Sayfa Haritası</span>
                <button onClick={() => setOpen(false)} className="text-white/15 hover:text-white/50 transition-colors">
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>

              <div className="py-1 relative">
                {/* Scrollbar indicator */}
                <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-white/5">
                  <motion.div className="w-full bg-primary transition-all"
                    style={{ height: `${scrollPct * 100}%` }} />
                </div>

                {sections.map(sec => {
                  const isActive = activeSection === sec.id;
                  return (
                    <button key={sec.id} onClick={() => scrollTo(sec.id)}
                      className="flex items-center gap-2 w-full pl-5 pr-3 py-1.5 hover:bg-white/4 transition-colors">
                      <span className="text-xs shrink-0">{sec.emoji}</span>
                      <span className="text-[8px] font-mono flex-1 text-left truncate"
                        style={{ color: isActive ? "#00ff41" : "rgba(255,255,255,0.35)" }}>
                        {sec.label}
                      </span>
                      {isActive && <div className="w-1 h-1 rounded-full bg-primary shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
