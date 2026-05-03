import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Zap, Cpu, Box, Activity, Thermometer, Gauge } from "lucide-react";
import { GPU3D } from "@/components/GPU3D";

/* ── floating data-point bubbles for each slide ── */
const SLIDE_DATA_POINTS = [
  [
    { label: "4K FPS", value: "144+", icon: Gauge, pos: "top-6 right-[48%]" },
    { label: "VRAM", value: "24 GB", icon: Activity, pos: "bottom-8 right-[38%]" },
    { label: "TDP", value: "450W", icon: Thermometer, pos: "top-10 right-[30%]" },
  ],
  [
    { label: "CLOCK", value: "5.7GHz", icon: Gauge, pos: "top-6 right-[48%]" },
    { label: "L3 CACHE", value: "96 MB", icon: Activity, pos: "bottom-8 right-[38%]" },
    { label: "TDP", value: "120W", icon: Thermometer, pos: "top-10 right-[30%]" },
  ],
  [
    { label: "CPU", value: "i9-14K", icon: Cpu, pos: "top-6 right-[48%]" },
    { label: "RAM", value: "64 GB", icon: Activity, pos: "bottom-8 right-[38%]" },
    { label: "GPU", value: "RTX 4090", icon: Gauge, pos: "top-10 right-[30%]" },
  ],
];

const slides = [
  {
    id: 1,
    badge: "RTX 4090 ULTRA",
    title: "4K'DA",
    highlight: "SINIR YOK",
    sub: "Maksimum FPS, ray tracing ve en ağır oyunlar için vitrindeki en güçlü seri.",
    cta: "RTX 4090'ları Gör",
    ctaHref: "/products?category=ekran-kartlari",
    accentColor: "#00ff41",
    shadowColor: "rgba(0,255,65,0.18)",
    bgFrom: "rgba(0,255,65,0.10)",
    bgTo: "rgba(0,255,65,0.00)",
    Visual: () => <GPU3D />,
  },
  {
    id: 2,
    badge: "AMD RYZEN 9",
    title: "3D V-CACHE",
    highlight: "DEVRİMİ",
    sub: "Ryzen 7 7800X3D — oyun işlemcilerinin zirvesi. 3D V-Cache ile sıfır gecikme.",
    cta: "İşlemcileri Gör",
    ctaHref: "/products?category=islemciler",
    accentColor: "#aa00ff",
    shadowColor: "rgba(170,0,255,0.18)",
    bgFrom: "rgba(170,0,255,0.10)",
    bgTo: "rgba(170,0,255,0.00)",
    Visual: () => (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-0 bg-purple-600/5 rounded-full blur-3xl scale-75" />
        <svg viewBox="0 0 280 200" className="w-full max-h-[260px] relative z-10" fill="none">
          <defs>
            <filter id="glow-pu"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <linearGradient id="cpuGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1a0a40"/>
              <stop offset="100%" stopColor="#0d0620"/>
            </linearGradient>
          </defs>
          <rect x="70" y="40" width="140" height="120" rx="6" fill="#0a0818" stroke="#aa00ff" strokeWidth="1.5" strokeOpacity=".7" filter="url(#glow-pu)"/>
          <rect x="80" y="50" width="120" height="100" rx="4" fill="url(#cpuGrad)" stroke="#aa00ff" strokeWidth="1" strokeOpacity=".5"/>
          <rect x="100" y="65" width="80" height="70" rx="3" fill="#0d0620" stroke="#aa00ff" strokeWidth="1.5"/>
          {[0,1,2,3].map(row => [0,1].map(col => (
            <rect key={`${row}-${col}`} x={105+col*38} y={70+row*16} width="33" height="12" rx="2"
              fill="#1a0a40" stroke="#aa00ff" strokeWidth=".8" strokeOpacity=".6"/>
          )))}
          <text x="140" y="150" textAnchor="middle" fill="#aa00ff" fontSize="9" fontFamily="monospace" fontWeight="bold">RYZEN 7 7800X3D</text>
          {Array.from({length:8}).map((_,i)=>(
            <circle key={i} cx={80+i*17} cy={168} r="2.5" fill="#aa00ff" fillOpacity=".4"/>
          ))}
          <rect x="95" y="30" width="90" height="14" rx="7" fill="#aa00ff20" stroke="#aa00ff" strokeWidth=".8"/>
          <text x="140" y="40" textAnchor="middle" fill="#aa00ff" fontSize="8" fontFamily="monospace" fontWeight="bold">3D V-CACHE TECHNOLOGY</text>
        </svg>
      </div>
    ),
  },
  {
    id: 3,
    badge: "HAZIR SİSTEMLER",
    title: "FİŞE TAK",
    highlight: "OYNA",
    sub: "Test edilmiş, dengeli ve garantili gaming sistemleri. Kur, aç, oyuna başla.",
    cta: "Hazır Sistemleri İncele",
    ctaHref: "/products?category=hazir-sistem",
    accentColor: "#f97316",
    shadowColor: "rgba(249,115,22,0.18)",
    bgFrom: "rgba(249,115,22,0.10)",
    bgTo: "rgba(249,115,22,0.00)",
    Visual: () => (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-0 bg-orange-500/5 rounded-full blur-3xl scale-75" />
        <svg viewBox="0 0 280 220" className="w-full max-h-[260px] relative z-10" fill="none">
          <defs>
            <filter id="glow-or"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <rect x="90" y="20" width="100" height="175" rx="8" fill="#0a0c10" stroke="#f97316" strokeWidth="1.5" strokeOpacity=".7" filter="url(#glow-or)"/>
          <rect x="95" y="25" width="55" height="165" rx="5" fill="#f9731608" stroke="#f9731630" strokeWidth=".8"/>
          {[55,95].map(cy=>(
            <g key={cy}>
              <circle cx="122" cy={cy} r="20" fill="#0d0f14" stroke="#f9731640" strokeWidth="1"/>
              {[0,60,120,180,240,300].map(deg=>{
                const r=(deg*Math.PI)/180;
                return <line key={deg} x1="122" y1={cy} x2={122+15*Math.cos(r)} y2={cy+15*Math.sin(r)}
                  stroke="#f97316" strokeWidth="1.5" strokeOpacity=".6" strokeLinecap="round"/>;
              })}
              <circle cx="122" cy={cy} r="5" fill="#f97316" fillOpacity=".6"/>
            </g>
          ))}
          <rect x="155" y="30" width="28" height="120" rx="3" fill="#0d1420" stroke="#f9731640" strokeWidth=".8"/>
          <rect x="97" y="130" width="85" height="25" rx="3" fill="#0d1420" stroke="#f97316" strokeWidth="1" strokeOpacity=".5"/>
          <circle cx="168" cy="185" r="8" fill="#0d0f14" stroke="#f97316" strokeWidth="1.2"/>
          <circle cx="168" cy="185" r="4" fill="#f97316" fillOpacity=".5"/>
          {Array.from({length:10}).map((_,i)=>(
            <rect key={i} x={97} y={25+i*16} width="4" height="10" rx="1" fill="#f97316" fillOpacity={.2+(i%3)*.15}/>
          ))}
        </svg>
      </div>
    ),
  },
];

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

/* ── Animated circuit grid ── */
function CircuitGrid({ color }: { color: string }) {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="circuit" x="0" y="0" width="48" height="48" patternUnits="userSpaceOnUse">
          <line x1="24" y1="0" x2="24" y2="48" stroke={color} strokeWidth=".5"/>
          <line x1="0" y1="24" x2="48" y2="24" stroke={color} strokeWidth=".5"/>
          <circle cx="24" cy="24" r="2" fill={color} fillOpacity=".5"/>
          <circle cx="0" cy="0" r="1" fill={color} fillOpacity=".3"/>
          <circle cx="48" cy="48" r="1" fill={color} fillOpacity=".3"/>
          <path d="M0 24 Q12 24 12 12 L12 0" stroke={color} strokeWidth=".4" fill="none" strokeOpacity=".4"/>
          <path d="M48 24 Q36 24 36 36 L36 48" stroke={color} strokeWidth=".4" fill="none" strokeOpacity=".4"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#circuit)"/>
    </svg>
  );
}

/* ── Floating data bubble ── */
function DataBubble({ label, value, icon: Icon, color, delay = 0 }: { label: string; value: string; icon: any; color: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: .7, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: .7 }}
      transition={{ delay, type: "spring", stiffness: 300, damping: 22 }}
      className="absolute flex items-center gap-1.5 px-2.5 py-1.5 border backdrop-blur-md"
      style={{
        clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))",
        background: `${color}12`,
        borderColor: `${color}40`,
        boxShadow: `0 0 12px ${color}20`,
      }}
    >
      <Icon className="h-3 w-3 shrink-0" style={{ color }} />
      <div>
        <div className="text-[7px] font-mono text-white/30 uppercase tracking-widest leading-none">{label}</div>
        <div className="text-[11px] font-mono font-black leading-tight" style={{ color }}>{value}</div>
      </div>
    </motion.div>
  );
}

export function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [apiSlides, setApiSlides] = useState<typeof slides | null>(null);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetch(`${BASE_URL}/api/banners/hero`)
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (!Array.isArray(data) || data.length === 0) return;
        const mapped = data.slice(0, slides.length).map((b, i) => ({
          ...slides[i % slides.length],
          id: b.id,
          badge: b.badge ?? slides[i % slides.length].badge,
          title: b.title?.split(" ").slice(0, -1).join(" ") || slides[i % slides.length].title,
          highlight: b.title?.split(" ").slice(-1)[0] || slides[i % slides.length].highlight,
          sub: b.subtitle ?? slides[i % slides.length].sub,
          cta: b.ctaText ?? slides[i % slides.length].cta,
          ctaHref: b.ctaHref ?? slides[i % slides.length].ctaHref,
          accentColor: b.accentColor ?? slides[i % slides.length].accentColor,
        }));
        setApiSlides(mapped);
      }).catch(() => {});
  }, []);

  const displaySlides = apiSlides ?? slides;

  /* progress bar + auto-advance */
  useEffect(() => {
    setProgress(0);
    if (progressRef.current) clearInterval(progressRef.current);
    const step = 100 / (55); // 5500ms / 100ms
    progressRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { setCurrent(c => (c + 1) % displaySlides.length); return 0; }
        return p + step;
      });
    }, 100);
    return () => { if (progressRef.current) clearInterval(progressRef.current); };
  }, [current, displaySlides.length]);

  const goTo = (idx: number) => { setCurrent(idx); setProgress(0); };
  const slide = displaySlides[current] ?? displaySlides[0];
  const dataPoints = SLIDE_DATA_POINTS[current] ?? SLIDE_DATA_POINTS[0];

  return (
    <div className="relative overflow-hidden border border-white/8 group"
      style={{
        height: "340px",
        clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))",
        background: "#080808",
        boxShadow: `0 0 60px ${slide.shadowColor}, inset 0 0 60px rgba(0,0,0,.5)`,
      }}>

      {/* Circuit grid — per-slide color */}
      <AnimatePresence>
        <motion.div key={slide.id + "-grid"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .8 }} className="absolute inset-0">
          <CircuitGrid color={slide.accentColor} />
        </motion.div>
      </AnimatePresence>

      {/* Background gradient radial */}
      <AnimatePresence mode="wait">
        <motion.div key={slide.id + "-bg"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: .7 }}
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse 70% 90% at 15% 50%, ${slide.bgFrom}, ${slide.bgTo})`,
          }} />
      </AnimatePresence>

      {/* Scan line across top of banner */}
      <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(255,255,255,0.008)_3px,rgba(255,255,255,0.008)_4px)] pointer-events-none z-10" />

      {/* Top corner accent */}
      <div className="absolute top-0 right-[16px] w-[16px] h-[16px] border-t-2 border-r-2 pointer-events-none z-20 transition-colors duration-500"
        style={{ borderColor: `${slide.accentColor}70` }} />
      <div className="absolute bottom-0 left-[16px] w-[16px] h-[16px] border-b-2 border-l-2 pointer-events-none z-20 transition-colors duration-500"
        style={{ borderColor: `${slide.accentColor}35` }} />
      {/* Left glow line */}
      <div className="absolute left-0 top-0 bottom-0 w-[2px] pointer-events-none z-20 transition-all duration-500"
        style={{ background: `linear-gradient(to bottom, transparent, ${slide.accentColor}60, transparent)` }} />

      <div className="relative z-20 flex items-center h-full px-8 md:px-12">
        {/* Text content */}
        <AnimatePresence mode="wait">
          <motion.div key={slide.id + "-text"}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: .45, ease: [.25, .46, .45, .94] }}
            className="flex-1 space-y-3 max-w-[52%]"
          >
            {/* Badge */}
            <motion.span
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}
              className="inline-flex items-center gap-1.5 text-[9px] font-mono font-black tracking-[.25em] px-3 py-1 uppercase"
              style={{
                color: slide.accentColor,
                border: `1px solid ${slide.accentColor}50`,
                background: `${slide.accentColor}14`,
                clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))",
              }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: slide.accentColor }} />
              {slide.badge}
            </motion.span>

            <div>
              <motion.h1
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 }}
                className="font-mono font-black tracking-tight text-white leading-none"
                style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>
                {slide.title}
              </motion.h1>
              <motion.h1
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .22 }}
                className="font-mono font-black tracking-tight leading-none"
                style={{
                  fontSize: "clamp(2rem, 5vw, 3.5rem)",
                  color: slide.accentColor,
                  textShadow: `0 0 30px ${slide.accentColor}80, 0 0 60px ${slide.accentColor}30`,
                }}>
                {slide.highlight}
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .3 }}
              className="text-sm text-white/35 max-w-xs leading-relaxed">
              {slide.sub}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .38 }}
              className="flex flex-wrap items-center gap-3">
              <Link href={slide.ctaHref}>
                <button
                  className="px-5 py-2.5 font-mono font-black text-xs uppercase tracking-widest transition-all hover:brightness-110 active:scale-95"
                  style={{
                    background: slide.accentColor,
                    color: slide.accentColor === "#00ff41" ? "#000" : "#fff",
                    clipPath: "polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,7px 100%,0 calc(100% - 7px))",
                    boxShadow: `0 0 24px ${slide.accentColor}60`,
                  }}>
                  {slide.cta} →
                </button>
              </Link>
              <Link href="/products">
                <button
                  className="px-4 py-2.5 font-mono font-black text-[10px] uppercase tracking-widest transition-all hover:border-white/30 text-white/40 hover:text-white/70"
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.12)",
                    clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))",
                  }}>
                  Tüm Ürünler
                </button>
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Visual + floating data points */}
        <div className="absolute right-4 md:right-8 top-0 bottom-0 w-[46%] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div key={slide.id + "-visual"}
              initial={{ opacity: 0, scale: .82, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: .85, rotate: 4 }}
              transition={{ duration: .6, type: "spring", stiffness: 180, damping: 24 }}
              className="w-full h-full flex items-center justify-center relative"
            >
              <slide.Visual />

              {/* Floating data points */}
              <AnimatePresence>
                {dataPoints.map((dp, i) => (
                  <div key={dp.label} className={`absolute ${dp.pos}`}>
                    <DataBubble label={dp.label} value={dp.value} icon={dp.icon} color={slide.accentColor} delay={.3 + i * .1} />
                  </div>
                ))}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── Controls ── */}
      <button onClick={() => goTo((current - 1 + displaySlides.length) % displaySlides.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 flex items-center justify-center border border-white/10 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all hover:border-white/30"
        style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
        <ChevronLeft className="h-4 w-4 text-white/60" />
      </button>
      <button onClick={() => goTo((current + 1) % displaySlides.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 flex items-center justify-center border border-white/10 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all hover:border-white/30"
        style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
        <ChevronRight className="h-4 w-4 text-white/60" />
      </button>

      {/* Progress bars + slide indicators */}
      <div className="absolute bottom-4 left-8 z-30 flex items-center gap-2">
        {displaySlides.map((s, i) => (
          <button key={i} onClick={() => goTo(i)} className="group/dot relative flex flex-col gap-1">
            <div className="overflow-hidden"
              style={{
                width: i === current ? "48px" : "16px",
                height: "2px",
                background: "rgba(255,255,255,0.12)",
                transition: "width .3s ease",
                clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)",
              }}>
              {i === current && (
                <div className="h-full transition-none"
                  style={{ width: `${progress}%`, background: slide.accentColor }} />
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute bottom-4 right-8 z-30 flex items-center gap-1 text-[9px] font-mono text-white/20">
        <span style={{ color: slide.accentColor }}>{String(current + 1).padStart(2, "0")}</span>
        <span>/</span>
        <span>{String(displaySlides.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}
