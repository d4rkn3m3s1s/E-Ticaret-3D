import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Zap, Cpu, Box } from "lucide-react";

const slides = [
  {
    id: 1,
    badge: "RTX 4090 ULTRA",
    title: "4K'DA",
    highlight: "SINIR YOK",
    sub: "Maksimum FPS, ray tracing ve en ağır oyunlar için vitrindeki en güçlü seri.",
    cta: "RTX 4090'ları Gör",
    ctaHref: "/products?category=ekran-kartlari",
    gradient: "from-primary/25 via-background to-background",
    accentColor: "#00ff41",
    shadowColor: "rgba(0,255,65,0.15)",
    Visual: () => (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl scale-75" />
        <div className="absolute left-5 top-5 z-20 rounded-full border border-primary/20 bg-black/40 px-3 py-1 text-[9px] font-mono font-black tracking-widest text-primary">
          24GB GDDR6X
        </div>
        <div className="absolute right-5 bottom-5 z-20 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[9px] font-mono font-black tracking-widest text-white/55">
          4K / ULTRA
        </div>
        {/* GPU shape */}
        <svg viewBox="0 0 320 220" className="w-full max-h-[270px] relative z-10" fill="none">
          {/* PCB board */}
          <rect x="18" y="58" width="240" height="104" rx="10" fill="#08111d" stroke="#00ff41" strokeWidth="1.5" strokeOpacity="0.6" />
          {/* GPU chip */}
          <rect x="82" y="78" width="92" height="64" rx="5" fill="#0c2144" stroke="#00ff41" strokeWidth="1.8" />
          <rect x="92" y="88" width="72" height="44" rx="4" fill="#12213d" stroke="#00ff41" strokeWidth="1" strokeOpacity="0.3" />
          <text x="128" y="112" textAnchor="middle" fill="#00ff41" fontSize="11" fontFamily="monospace" fontWeight="bold">RTX 4090</text>
          <text x="128" y="125" textAnchor="middle" fill="#00ff41" fontSize="7" fontFamily="monospace" opacity="0.72">GRAPHICS BEAST</text>
          {/* Fans */}
          {[48, 178, 250].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="110" r="22" fill="#0a1628" stroke="#00ff4130" strokeWidth="1" />
              <circle cx={cx} cy="110" r="18" fill="none" stroke="#00ff41" strokeWidth="0.8" strokeOpacity="0.4" />
              {[0, 60, 120, 180, 240, 300].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={cx}
                    y1="110"
                    x2={cx + 14 * Math.cos(rad)}
                    y2={110 + 14 * Math.sin(rad)}
                    stroke="#00ff41"
                    strokeWidth="2"
                    strokeOpacity="0.5"
                    strokeLinecap="round"
                  />
                );
              })}
              <circle cx={cx} cy="110" r="4" fill="#00ff41" fillOpacity="0.7" />
            </g>
          ))}
          <path d="M192 80h28" stroke="#00ff41" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
          <path d="M192 88h40" stroke="#00ff41" strokeOpacity="0.24" strokeWidth="2" strokeLinecap="round" />
          <path d="M192 96h34" stroke="#00ff41" strokeOpacity="0.34" strokeWidth="2" strokeLinecap="round" />
          <circle cx="232" cy="84" r="4" fill="#00ff41" fillOpacity="0.75" />
          {/* Connectors */}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={24 + i * 30} y="160" width="20" height="10" rx="2" fill="#0a1628" stroke="#00ff4150" strokeWidth="1" />
          ))}
          {/* PCIe connector */}
          <rect x="18" y="50" width="184" height="12" rx="3" fill="#0a1628" stroke="#00ff4140" strokeWidth="1" />
          {/* Heat pipes */}
          <line x1="90" y1="60" x2="236" y2="60" stroke="#00ff4130" strokeWidth="3" strokeLinecap="round" />
          <line x1="90" y1="65" x2="236" y2="65" stroke="#00ff4120" strokeWidth="2" strokeLinecap="round" />
          {/* Glow */}
          <rect x="18" y="58" width="240" height="104" rx="10" fill="none" stroke="#00ff41" strokeWidth="1" strokeOpacity="0.3" filter="url(#glow1)" />
          <defs>
            <filter id="glow1">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
        </svg>
      </div>
    ),
  },
  {
    id: 2,
    badge: "AMD RYZEN",
    title: "3D V-CACHE",
    highlight: "DEVRİMİ",
    sub: "Ryzen 7 7800X3D — oyun işlemcilerinin zirvesi. 3D V-Cache ile sıfır gecikme.",
    cta: "İşlemcileri Gör",
    ctaHref: "/products?category=islemciler",
    gradient: "from-secondary/20 via-background to-background",
    accentColor: "#aa00ff",
    shadowColor: "rgba(170,0,255,0.15)",
    Visual: () => (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-0 bg-secondary/5 rounded-full blur-3xl scale-75" />
        <svg viewBox="0 0 280 200" className="w-full max-h-[260px] relative z-10" fill="none">
          {/* CPU package */}
          <rect x="70" y="40" width="140" height="120" rx="6" fill="#0a0818" stroke="#aa00ff" strokeWidth="1.5" strokeOpacity="0.7" />
          {/* IHS (heatspreader) */}
          <rect x="80" y="50" width="120" height="100" rx="4" fill="#120c28" stroke="#aa00ff" strokeWidth="1" strokeOpacity="0.5" />
          {/* Die */}
          <rect x="100" y="65" width="80" height="70" rx="3" fill="#0d0620" stroke="#aa00ff" strokeWidth="1.5" />
          {/* Cores grid */}
          {[0,1,2,3].map(row => [0,1].map(col => (
            <rect key={`${row}-${col}`} x={105 + col * 38} y={70 + row * 16} width="33" height="12" rx="2"
              fill="#1a0a40" stroke="#aa00ff" strokeWidth="0.8" strokeOpacity="0.6" />
          )))}
          <text x="140" y="150" textAnchor="middle" fill="#aa00ff" fontSize="9" fontFamily="monospace" fontWeight="bold">RYZEN 7 7800X3D</text>
          {/* LGA pads */}
          {Array.from({length: 8}).map((_, i) => (
            <circle key={i} cx={80 + i * 17} cy={168} r="2.5" fill="#aa00ff" fillOpacity="0.4" />
          ))}
          {/* 3D V-Cache badge */}
          <rect x="95" y="30" width="90" height="14" rx="7" fill="#aa00ff20" stroke="#aa00ff" strokeWidth="0.8" />
          <text x="140" y="40" textAnchor="middle" fill="#aa00ff" fontSize="8" fontFamily="monospace" fontWeight="bold">3D V-CACHE</text>
          <defs>
            <filter id="glow2">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <rect x="70" y="40" width="140" height="120" rx="6" fill="none" stroke="#aa00ff" strokeWidth="1" strokeOpacity="0.3" filter="url(#glow2)" />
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
    ctaHref: "/products?category=hazir-sistemler",
    gradient: "from-orange-600/20 via-background to-background",
    accentColor: "#f97316",
    shadowColor: "rgba(249,115,22,0.15)",
    Visual: () => (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-0 bg-orange-500/5 rounded-full blur-3xl scale-75" />
        <div className="absolute left-6 top-6 z-20 rounded-full border border-orange-500/20 bg-black/35 px-3 py-1 text-[9px] font-mono font-black tracking-widest text-orange-300">
          3 YIL GARANTİ
        </div>
        <div className="absolute right-6 bottom-6 z-20 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[9px] font-mono font-black tracking-widest text-white/60">
          HEMEN KARGO
        </div>
        <svg viewBox="0 0 280 220" className="w-full max-h-[260px] relative z-10" fill="none">
          {/* Tower case */}
          <rect x="90" y="20" width="100" height="175" rx="8" fill="#0a0c10" stroke="#f97316" strokeWidth="1.5" strokeOpacity="0.7" />
          {/* Glass panel */}
          <rect x="95" y="25" width="55" height="165" rx="5" fill="#f9731608" stroke="#f9731630" strokeWidth="0.8" />
          {/* RGB fan */}
          {[55, 95].map((cy) => (
            <g key={cy}>
              <circle cx="122" cy={cy} r="20" fill="#0d0f14" stroke="#f9731640" strokeWidth="1" />
              {[0,60,120,180,240,300].map(deg => {
                const r = (deg * Math.PI) / 180;
                return <line key={deg} x1="122" y1={cy} x2={122 + 15*Math.cos(r)} y2={cy + 15*Math.sin(r)}
                  stroke="#f97316" strokeWidth="1.5" strokeOpacity="0.6" strokeLinecap="round" />;
              })}
              <circle cx="122" cy={cy} r="5" fill="#f97316" fillOpacity="0.6" />
            </g>
          ))}
          {/* Motherboard */}
          <rect x="155" y="30" width="28" height="120" rx="3" fill="#0d1420" stroke="#f9731640" strokeWidth="0.8" />
          {/* GPU */}
          <rect x="97" y="130" width="85" height="25" rx="3" fill="#0d1420" stroke="#f97316" strokeWidth="1" strokeOpacity="0.5" />
          {/* Power button */}
          <circle cx="168" cy="185" r="8" fill="#0d0f14" stroke="#f97316" strokeWidth="1.2" />
          <circle cx="168" cy="185" r="4" fill="#f97316" fillOpacity="0.5" />
          {/* USB ports */}
          <rect x="97" y="178" width="12" height="6" rx="1" fill="#0d0f14" stroke="#f9731660" strokeWidth="0.8" />
          <rect x="112" y="178" width="12" height="6" rx="1" fill="#0d0f14" stroke="#f9731660" strokeWidth="0.8" />
          {/* RGB strip */}
          {Array.from({length: 10}).map((_, i) => (
            <rect key={i} x={97} y={25 + i * 16} width="4" height="10" rx="1"
              fill="#f97316" fillOpacity={0.2 + (i % 3) * 0.15} />
          ))}
          <defs>
            <filter id="glow3">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <rect x="90" y="20" width="100" height="175" rx="8" fill="none" stroke="#f97316" strokeWidth="1" strokeOpacity="0.3" filter="url(#glow3)" />
        </svg>
      </div>
    ),
  },
];

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [apiSlides, setApiSlides] = useState<typeof slides | null>(null);

  useEffect(() => {
    fetch(`${BASE_URL}/api/banners/hero`)
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (!Array.isArray(data) || data.length === 0) return;
        // Map DB banners to local slide format using first N hardcoded visuals as fallback
        const mapped = data.slice(0, slides.length).map((b, i) => ({
          ...slides[i % slides.length],
          id: b.id,
          badge: b.badge ?? slides[i % slides.length].badge,
          title: b.title.split(" ").slice(0, -1).join(" ") || slides[i % slides.length].title,
          highlight: b.title.split(" ").slice(-1)[0] || slides[i % slides.length].highlight,
          sub: b.subtitle ?? slides[i % slides.length].sub,
          cta: b.ctaText ?? slides[i % slides.length].cta,
          ctaHref: b.ctaHref ?? slides[i % slides.length].ctaHref,
          accentColor: b.accentColor ?? slides[i % slides.length].accentColor,
          gradient: `from-[${b.accentColor ?? slides[i % slides.length].accentColor}]/20 via-background to-background`,
          shadowColor: `${b.accentColor ?? slides[i % slides.length].accentColor}26`,
        }));
        setApiSlides(mapped);
      })
      .catch(() => {});
  }, []);

  const displaySlides = apiSlides ?? slides;

  useEffect(() => {
    const t = setInterval(() => setCurrent((c) => (c + 1) % displaySlides.length), 5500);
    return () => clearInterval(t);
  }, [displaySlides.length]);

  const slide = displaySlides[current] ?? displaySlides[0];

  return (
    <div className="relative rounded-xl overflow-hidden bg-card border border-border/40 h-[320px] md:h-[360px] group">
      {/* Scan line effect */}
      <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(255,255,255,0.01)_3px,rgba(255,255,255,0.01)_4px)] pointer-events-none z-10" />

      {/* Background gradient */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id + "-bg"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className={`absolute inset-0 bg-gradient-to-r ${slide.gradient}`}
        />
      </AnimatePresence>

      <div className="relative z-20 flex items-center h-full px-8 md:px-12">
        {/* Text content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id + "-text"}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.45 }}
            className="flex-1 space-y-4 max-w-[56%]"
          >
            <span
              className="inline-block text-[10px] font-mono font-bold tracking-widest px-2.5 py-1 rounded-full border"
              style={{ color: slide.accentColor, borderColor: slide.accentColor + "60", background: slide.accentColor + "18" }}
            >
              {slide.badge}
            </span>

            <div>
              <h1 className="text-4xl md:text-6xl font-mono font-black tracking-tight text-white leading-none">
                {slide.title}
              </h1>
              <h1
                className="text-4xl md:text-6xl font-mono font-black tracking-tight leading-none"
                style={{ color: slide.accentColor, textShadow: `0 0 20px ${slide.accentColor}90` }}
              >
                {slide.highlight}
              </h1>
            </div>

            <p className="text-sm md:text-base text-muted-foreground max-w-md leading-relaxed">
              {slide.sub}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href={slide.ctaHref}>
                <Button
                  className="font-black mt-0 border-0 uppercase tracking-widest px-5"
                  style={{
                    background: slide.accentColor,
                    color: slide.accentColor === "#00ff41" ? "#000" : "#fff",
                    boxShadow: `0 0 20px ${slide.accentColor}60`,
                  }}
                >
                  {slide.cta}
                </Button>
              </Link>
              <div className="text-[10px] font-mono text-white/30 uppercase tracking-[0.28em]">
                10.000+ müşteri • 4.9/5 memnuniyet
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Visual */}
        <div className="absolute right-4 md:right-10 top-0 bottom-0 w-[44%] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id + "-visual"}
              initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotate: 5 }}
              transition={{ duration: 0.55, type: "spring", stiffness: 200 }}
              className="w-full h-full flex items-center justify-center"
            >
              <slide.Visual />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Prev / Next */}
      <button
        onClick={() => setCurrent((c) => (c - 1 + displaySlides.length) % displaySlides.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/50 border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
      >
        <ChevronLeft className="h-4 w-4 text-white" />
      </button>
      <button
        onClick={() => setCurrent((c) => (c + 1) % displaySlides.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/50 border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
      >
        <ChevronRight className="h-4 w-4 text-white" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2">
        {displaySlides.map((s, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-1.5 rounded-full transition-all duration-300`}
            style={{
              width: i === current ? "24px" : "6px",
              background: i === current ? displaySlides[i].accentColor : "rgba(255,255,255,0.25)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
