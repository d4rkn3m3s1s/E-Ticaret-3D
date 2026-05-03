import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, X, Zap, Star } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const PRIZES = [
  { label: "%5 İndirim", color: "#00ff41", textColor: "#000", code: "CARK5", weight: 30 },
  { label: "%10 İndirim", color: "#f59e0b", textColor: "#000", code: "CARK10", weight: 20 },
  { label: "50₺ Kupon", color: "#00aaff", textColor: "#000", code: "SPIN50", weight: 20 },
  { label: "%15 İndirim", color: "#a78bfa", textColor: "#000", code: "CARK15", weight: 12 },
  { label: "Kaybettin", color: "#333", textColor: "rgba(255,255,255,0.4)", code: "", weight: 8 },
  { label: "100₺ Kupon", color: "#ef4444", textColor: "#fff", code: "SPIN100", weight: 6 },
  { label: "%20 İndirim", color: "#10b981", textColor: "#000", code: "CARK20", weight: 3 },
  { label: "Ücretsiz Kargo", color: "#ec4899", textColor: "#000", code: "FREESHIP", weight: 1 },
];

const SEGMENT_COUNT = PRIZES.length;
const SEGMENT_ANGLE = 360 / SEGMENT_COUNT;

function weightedRandom(prizes: typeof PRIZES) {
  const total = prizes.reduce((s, p) => s + p.weight, 0);
  let rand = Math.random() * total;
  for (let i = 0; i < prizes.length; i++) {
    rand -= prizes[i].weight;
    if (rand <= 0) return i;
  }
  return 0;
}

interface SpinWheelProps {
  onClose: () => void;
}

export function SpinWheel({ onClose }: SpinWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<typeof PRIZES[0] | null>(null);
  const [spinsLeft, setSpinsLeft] = useState(() => {
    try { return parseInt(localStorage.getItem("tg_spins_left") ?? "1", 10) || 1; } catch { return 1; }
  });
  const [copied, setCopied] = useState(false);

  const spin = () => {
    if (spinning || spinsLeft <= 0) return;
    setResult(null);
    setSpinning(true);

    const winnerIdx = weightedRandom(PRIZES);
    const targetAngle = 360 - (winnerIdx * SEGMENT_ANGLE + SEGMENT_ANGLE / 2);
    const fullSpins = 5 + Math.floor(Math.random() * 5);
    const finalRotation = rotation + fullSpins * 360 + targetAngle - (rotation % 360);

    setRotation(finalRotation);
    const newSpins = spinsLeft - 1;
    setSpinsLeft(newSpins);
    try { localStorage.setItem("tg_spins_left", String(newSpins)); } catch {}

    setTimeout(() => {
      setSpinning(false);
      setResult(PRIZES[winnerIdx]);
    }, 4000);
  };

  const copyCode = () => {
    if (!result?.code) return;
    navigator.clipboard.writeText(result.code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;

  const segments = PRIZES.map((prize, i) => {
    const startAngle = i * SEGMENT_ANGLE - 90;
    const endAngle = startAngle + SEGMENT_ANGLE;
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const midAngle = startAngle + SEGMENT_ANGLE / 2;
    const midRad = (midAngle * Math.PI) / 180;
    const textX = cx + (r * 0.65) * Math.cos(midRad);
    const textY = cy + (r * 0.65) * Math.sin(midRad);
    const largeArc = SEGMENT_ANGLE > 180 ? 1 : 0;
    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    return { prize, d, textX, textY, angle: midAngle + 90 };
  });

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="relative max-w-sm w-full border border-primary/30 bg-[#060606] p-6 text-center"
        style={{ clipPath: clip(16) }}>
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(90deg,transparent,#00ff41,transparent)" }} />
        <div className="absolute top-0 right-[16px] w-[16px] h-[16px] border-t-2 border-r-2 border-primary/50" />

        <button onClick={onClose} className="absolute top-4 right-4 text-white/20 hover:text-white/60 transition-colors">
          <X className="h-4 w-4" />
        </button>

        <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.35em] mb-1">/// GÜNLÜK ÇARK</div>
        <h2 className="font-mono font-black text-xl tracking-wider text-white mb-1">
          ŞANS <span style={{ color: "#00ff41" }}>ÇARKI</span>
        </h2>
        <p className="text-[10px] text-white/30 mb-5">Bugün {spinsLeft} hakkın var — çevir, kazan!</p>

        {/* Wheel */}
        <div className="relative flex items-center justify-center mb-5">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-20">
            <div className="w-0 h-0" style={{ borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderTop: "18px solid #00ff41", filter: "drop-shadow(0 0 6px #00ff41)" }} />
          </div>

          {/* Wheel SVG */}
          <motion.div
            animate={{ rotate: rotation }}
            transition={{ duration: 4, ease: [0.17, 0.67, 0.12, 1.0] }}
            style={{ width: size, height: size }}
          >
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
              {/* Outer ring */}
              <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke="rgba(0,255,65,0.2)" strokeWidth="2" />
              {segments.map(({ prize, d, textX, textY, angle }, i) => (
                <g key={i}>
                  <path d={d} fill={prize.color} stroke="#000" strokeWidth="1.5" />
                  <text
                    x={textX} y={textY}
                    fill={prize.textColor}
                    fontSize="9"
                    fontWeight="900"
                    fontFamily="monospace"
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${angle}, ${textX}, ${textY})`}
                    style={{ textTransform: "uppercase", letterSpacing: "0.05em" }}
                  >
                    {prize.label}
                  </text>
                </g>
              ))}
              {/* Center */}
              <circle cx={cx} cy={cy} r={18} fill="#060606" stroke="rgba(0,255,65,0.4)" strokeWidth="2" />
              <circle cx={cx} cy={cy} r={6} fill="#00ff41" />
            </svg>
          </motion.div>
        </div>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mb-5 p-4 border"
              style={{ clipPath: clip(8), borderColor: result.code ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.1)", background: result.code ? "rgba(0,255,65,0.06)" : "transparent" }}
            >
              {result.code ? (
                <>
                  <div className="text-[8px] font-mono text-primary/60 uppercase tracking-widest mb-1">/// TEBRİKLER!</div>
                  <div className="font-mono font-black text-lg text-white mb-2">{result.label} kazandın!</div>
                  <div className="flex items-center gap-2 justify-center">
                    <div className="font-mono font-black text-sm text-primary tracking-widest border border-primary/30 px-3 py-1.5 bg-primary/8"
                      style={{ clipPath: clip(5) }}>
                      {result.code}
                    </div>
                    <button onClick={copyCode}
                      className="px-3 py-1.5 text-[9px] font-black uppercase border transition-all"
                      style={{
                        clipPath: clip(5),
                        borderColor: copied ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.15)",
                        color: copied ? "#00ff41" : "rgba(255,255,255,0.4)",
                      }}>
                      {copied ? "✓" : "Kopyala"}
                    </button>
                  </div>
                  <div className="text-[8px] font-mono text-white/20 mt-2">Kodu sepette kullan · Bugün geçerli</div>
                </>
              ) : (
                <>
                  <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-1">Bu sefer olmadı</div>
                  <div className="text-white/40 text-sm">Yarın tekrar dene!</div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spin button */}
        <button
          onClick={spin}
          disabled={spinning || spinsLeft <= 0}
          className="w-full py-3 font-black text-sm uppercase tracking-widest text-black transition-all disabled:opacity-40"
          style={{ clipPath: clip(10), background: spinning ? "rgba(0,255,65,0.6)" : "linear-gradient(135deg,#00ff41,#00cc33)", boxShadow: "0 0 20px rgba(0,255,65,0.25)" }}
        >
          {spinning ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              Çevriliyor...
            </span>
          ) : spinsLeft <= 0 ? (
            "Hakkın bitti — Yarın gel!"
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Zap className="h-4 w-4" /> Çevir! ({spinsLeft} hak)
            </span>
          )}
        </button>
      </motion.div>
    </div>
  );
}

/* Trigger button to open spin wheel */
export function SpinWheelTrigger() {
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setPulse(p => !p), 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed left-4 bottom-28 z-40 flex items-center gap-2 px-3 py-2.5 border border-primary/40 bg-black/90 backdrop-blur-sm shadow-lg"
        style={{ clipPath: clip(8), boxShadow: "0 0 20px rgba(0,255,65,0.15)" }}
      >
        <div className="relative">
          <Gift className="h-5 w-5 text-primary" />
          {pulse && <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary animate-ping" />}
        </div>
        <div className="text-left">
          <div className="text-[8px] font-mono font-black text-primary uppercase tracking-wider">GÜNLÜK</div>
          <div className="text-[7px] font-mono text-white/40">Şans Çarkı</div>
        </div>
      </motion.button>

      <AnimatePresence>
        {open && <SpinWheel onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
