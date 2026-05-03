import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Keyboard, X } from "lucide-react";

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], action: "Arama Aç" },
  { keys: ["Ctrl", "B"], action: "Sepeti Gör" },
  { keys: ["Ctrl", "W"], action: "Wishlist Gör" },
  { keys: ["Alt", "H"], action: "Ana Sayfa" },
  { keys: ["Alt", "D"], action: "Fırsatlar" },
  { keys: ["Esc"], action: "Kapat / İptal" },
  { keys: ["↑", "↓"], action: "Sonuçta Gezin" },
  { keys: ["Enter"], action: "Seç / Onayla" },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberKeyboardShortcuts() {
  const [open, setOpen] = useState(false);
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "?" && e.shiftKey) { setOpen(o => !o); return; }
      setPressedKeys(k => new Set([...k, e.key]));
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      setPressedKeys(k => { const next = new Set(k); next.delete(e.key); return next; });
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  return (
    <>
      {/* Trigger */}
      <button onClick={() => setOpen(true)}
        className="fixed bottom-36 left-4 z-40 p-2 border border-white/8 bg-[#060606]/80 backdrop-blur text-white/20 hover:text-white/60 hover:border-white/20 transition-all"
        title="Kısayollar (Shift+?)"
        style={{ clipPath: clip(5) }}>
        <Keyboard className="h-3.5 w-3.5" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
              onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-80 border border-white/10 bg-[#070707]"
              style={{ clipPath: clip(12) }}>

              <div className="h-0.5 bg-primary/40" />
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Keyboard className="h-3.5 w-3.5 text-primary" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Klavye Kısayolları</span>
                </div>
                <button onClick={() => setOpen(false)} className="p-1 text-white/20 hover:text-white/60 transition-colors">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="p-4 space-y-2">
                {SHORTCUTS.map(({ keys, action }) => (
                  <div key={action} className="flex items-center justify-between">
                    <span className="text-[8px] font-mono text-white/40">{action}</span>
                    <div className="flex items-center gap-1">
                      {keys.map((key, i) => (
                        <span key={key}>
                          <kbd className={`inline-flex items-center px-1.5 py-0.5 border text-[7px] font-black font-mono transition-colors ${pressedKeys.has(key) ? "bg-primary/20 border-primary/40 text-primary" : "bg-white/5 border-white/10 text-white/40"}`}
                            style={{ clipPath: clip(2) }}>
                            {key}
                          </kbd>
                          {i < keys.length - 1 && <span className="text-[7px] text-white/15 mx-0.5">+</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/5 px-4 py-2 text-center">
                <span className="text-[7px] font-mono text-white/15">Shift + ? ile aç/kapat</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
