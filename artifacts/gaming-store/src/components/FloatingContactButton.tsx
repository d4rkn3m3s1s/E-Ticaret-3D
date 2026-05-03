import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Phone, Mail, Bot, ChevronRight } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const CONTACTS = [
  { icon: Bot, label: "AI Asistan", sub: "7/24 anında cevap", color: "#00ff41", href: null },
  { icon: MessageSquare, label: "Canlı Sohbet", sub: "Ort. 2 dk bekleme", color: "#00c8ff", href: null },
  { icon: Phone, label: "Telefon", sub: "+90 (212) 555 0199", color: "#a78bfa", href: "tel:+902125550199" },
  { icon: Mail, label: "E-posta", sub: "destek@tekden.com", color: "#fbbf24", href: "mailto:destek@tekden.com" },
];

export function FloatingContactButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed left-4 bottom-32 md:bottom-24 z-40 hidden md:block">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="mb-2 w-56 border border-white/10 bg-[#0d0d0d]/97 backdrop-blur-xl overflow-hidden"
            style={{ clipPath: clip(12), boxShadow: "0 20px 60px rgba(0,0,0,0.95)" }}
          >
            <div className="px-3 py-2 border-b border-white/5">
              <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest">DESTEK & İLETİŞİM</div>
            </div>
            {CONTACTS.map((c, i) => (
              <motion.div key={c.label}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}>
                {c.href ? (
                  <a href={c.href} className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-white/2 transition-colors">
                    <div className="w-7 h-7 flex items-center justify-center border shrink-0"
                      style={{ clipPath: clip(4), borderColor: `${c.color}25`, background: `${c.color}08` }}>
                      <c.icon className="h-3 w-3" style={{ color: c.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[8px] font-mono font-black text-white/50">{c.label}</div>
                      <div className="text-[7px] font-mono text-white/15 truncate">{c.sub}</div>
                    </div>
                    <ChevronRight className="h-2.5 w-2.5 text-white/10 shrink-0" />
                  </a>
                ) : (
                  <button className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-white/2 transition-colors text-left">
                    <div className="w-7 h-7 flex items-center justify-center border shrink-0"
                      style={{ clipPath: clip(4), borderColor: `${c.color}25`, background: `${c.color}08` }}>
                      <c.icon className="h-3 w-3" style={{ color: c.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[8px] font-mono font-black text-white/50">{c.label}</div>
                      <div className="text-[7px] font-mono text-white/15 truncate">{c.sub}</div>
                    </div>
                    <ChevronRight className="h-2.5 w-2.5 text-white/10 shrink-0" />
                  </button>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-10 h-10 flex items-center justify-center border border-white/10 bg-[#0d0d0d]/90 backdrop-blur-xl transition-all hover:border-white/20"
        style={{ clipPath: clip(6), boxShadow: "0 8px 30px rgba(0,0,0,0.8)" }}
        title="Destek"
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <X className="h-4 w-4 text-white/40" />
              </motion.div>
            : <motion.div key="msg" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <MessageSquare className="h-4 w-4 text-white/30" />
              </motion.div>
          }
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
