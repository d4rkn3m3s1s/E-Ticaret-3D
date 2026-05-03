import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, Shield, Settings, X, Check } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface CookiePrefs {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

export function CyberCookieBanner() {
  const [show, setShow] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [prefs, setPrefs] = useState<CookiePrefs>({ essential: true, analytics: true, marketing: false });

  useEffect(() => {
    const stored = localStorage.getItem("tekden_cookie_consent");
    if (!stored) setTimeout(() => setShow(true), 5000);
  }, []);

  const accept = (all = true) => {
    const consent = all ? { essential: true, analytics: true, marketing: true } : prefs;
    localStorage.setItem("tekden_cookie_consent", JSON.stringify(consent));
    setShow(false);
  };

  const COOKIES = [
    { key: "essential" as const, label: "Zorunlu", desc: "Sitenin çalışması için gerekli", locked: true },
    { key: "analytics" as const, label: "Analitik", desc: "Kullanım istatistikleri toplama", locked: false },
    { key: "marketing" as const, label: "Pazarlama", desc: "Kişiselleştirilmiş reklamlar", locked: false },
  ];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 border border-white/12 bg-[#080808]/95 backdrop-blur-md shadow-2xl overflow-hidden"
          style={{ clipPath: clip(12) }}>

          <div className="h-0.5 bg-gradient-to-r from-primary via-primary/60 to-transparent" />

          <div className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 border border-primary/30 bg-primary/10" style={{ clipPath: clip(4) }}>
                  <Cookie className="h-3.5 w-3.5 text-primary" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-white/80" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Çerez Tercihleri</div>
                  <div className="text-[7px] font-mono text-white/25">TEKDEN Gaming</div>
                </div>
              </div>
              <button onClick={() => setShow(false)} className="p-1 text-white/15 hover:text-white/50 transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-[8px] font-mono text-white/35 mb-3 leading-relaxed">
              Deneyimini kişiselleştirmek ve site performansını ölçmek için çerezler kullanıyoruz.
              Tercihlerini yönetebilirsin.
            </p>

            <AnimatePresence>
              {expanded && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="mb-3 space-y-2 overflow-hidden">
                  {COOKIES.map(ck => (
                    <div key={ck.key} className="flex items-center justify-between p-2 border border-white/6 bg-white/2"
                      style={{ clipPath: clip(5) }}>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Shield className="h-2.5 w-2.5 text-white/30" />
                          <span className="text-[8px] font-bold text-white/60">{ck.label}</span>
                          {ck.locked && <span className="text-[6px] font-mono text-primary/50 border border-primary/20 px-1">ZORUNLU</span>}
                        </div>
                        <div className="text-[7px] font-mono text-white/20 mt-0.5">{ck.desc}</div>
                      </div>
                      <button
                        disabled={ck.locked}
                        onClick={() => !ck.locked && setPrefs(p => ({ ...p, [ck.key]: !p[ck.key] }))}
                        className={`w-8 h-4 rounded-full transition-all relative ${prefs[ck.key] ? "bg-primary" : "bg-white/10"} ${ck.locked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}>
                        <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-black transition-all ${prefs[ck.key] ? "left-4.5" : "left-0.5"}`}
                          style={{ left: prefs[ck.key] ? "18px" : "2px" }} />
                      </button>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex gap-2">
              <button onClick={() => setExpanded(e => !e)}
                className="flex items-center gap-1 px-3 py-1.5 border border-white/8 text-[7px] font-mono text-white/25 hover:text-white/50 hover:border-white/20 transition-all"
                style={{ clipPath: clip(4) }}>
                <Settings className="h-2.5 w-2.5" /> {expanded ? "Kapat" : "Yönet"}
              </button>
              <button onClick={() => accept(false)}
                className="flex-1 py-1.5 border border-primary/30 text-[8px] font-black text-primary hover:bg-primary/10 transition-all"
                style={{ clipPath: clip(4), fontFamily: "'Barlow Condensed',sans-serif" }}>
                Seçilenleri Kabul Et
              </button>
              <button onClick={() => accept(true)}
                className="flex-1 py-1.5 text-[8px] font-black text-black transition-all flex items-center justify-center gap-1"
                style={{ clipPath: clip(4), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
                <Check className="h-3 w-3" /> Tümünü Kabul Et
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
