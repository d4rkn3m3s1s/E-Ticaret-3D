import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Zap, Clock } from "lucide-react";

function pad(n: number) { return String(n).padStart(2, "0"); }

const CAMPAIGNS = [
  {
    id: 1,
    title: "GPU MEGA FESTİVAL",
    sub: "Tüm ekran kartlarında %15'e varan indirim",
    link: "/products?category=ekran-kartlari",
    color: "#ff2200",
    glow: "rgba(255,34,0,0.3)",
    offsetHours: 11,
    offsetMins: 47,
  },
  {
    id: 2,
    title: "RAM & DEPOLAMA",
    sub: "DDR5 ve NVMe SSD kampanyaları",
    link: "/products?category=ram",
    color: "#00c8ff",
    glow: "rgba(0,200,255,0.3)",
    offsetHours: 6,
    offsetMins: 13,
  },
  {
    id: 3,
    title: "HAZIR SİSTEM",
    sub: "Eksiksiz gaming PC setleri",
    link: "/products?category=hazir-sistemler",
    color: "#00ff41",
    glow: "rgba(0,255,65,0.3)",
    offsetHours: 23,
    offsetMins: 59,
  },
];

function Unit({ val, label }: { val: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="font-mono font-black text-2xl tabular-nums leading-none">{val}</div>
      <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest mt-0.5">{label}</div>
    </div>
  );
}

export function CampaignCountdown() {
  const [idx, setIdx] = useState(0);
  const [secs, setSecs] = useState(
    CAMPAIGNS[0].offsetHours * 3600 + CAMPAIGNS[0].offsetMins * 60 + 33
  );
  const camp = CAMPAIGNS[idx];

  // Rotate campaign every 6s
  useEffect(() => {
    const t = setInterval(() => {
      setIdx((i) => {
        const next = (i + 1) % CAMPAIGNS.length;
        setSecs(CAMPAIGNS[next].offsetHours * 3600 + CAMPAIGNS[next].offsetMins * 60 + 33);
        return next;
      });
    }, 6000);
    return () => clearInterval(t);
  }, []);

  // Countdown tick
  useEffect(() => {
    const t = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;

  return (
    <section className="container mx-auto px-4 pb-6">
      <Link href={camp.link}>
        <div
          className="relative overflow-hidden border cursor-pointer transition-all group"
          style={{
            clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))",
            borderColor: `${camp.color}30`,
            background: `linear-gradient(135deg, #080808 0%, #0c0c0c 100%)`,
          }}
        >
          {/* Glow sweep */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ background: `linear-gradient(90deg, transparent, ${camp.glow}, transparent)` }} />

          {/* Grid */}
          <div className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(${camp.color}08 1px, transparent 1px), linear-gradient(90deg, ${camp.color}08 1px, transparent 1px)`,
              backgroundSize: "24px 24px",
            }} />

          {/* Left accent */}
          <div className="absolute left-0 top-0 bottom-0 w-[3px]" style={{ background: `linear-gradient(to bottom, transparent, ${camp.color}, transparent)` }} />

          <div className="relative flex items-center justify-between px-6 py-4 gap-6">
            {/* Left: campaign info */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="shrink-0 flex items-center justify-center w-10 h-10 border"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))", borderColor: `${camp.color}40`, background: `${camp.color}10` }}>
                <Zap className="h-5 w-5" style={{ color: camp.color }} />
              </div>
              <div className="min-w-0">
                <div className="text-[8px] font-mono text-white/25 uppercase tracking-[0.3em] mb-0.5">/// FLASH KAMPANYA</div>
                <div className="font-mono font-black text-base tracking-wider truncate" style={{ color: camp.color }}>{camp.title}</div>
                <div className="text-[10px] text-white/35">{camp.sub}</div>
              </div>
            </div>

            {/* Center: countdown */}
            <div className="shrink-0 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-white/20 shrink-0" />
                <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Kalan Süre</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 border"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))", borderColor: `${camp.color}25`, background: `${camp.color}08`, color: camp.color }}>
                <Unit val={pad(h)} label="Saat" />
                <span className="font-mono font-black text-xl opacity-60">:</span>
                <Unit val={pad(m)} label="Dak" />
                <span className="font-mono font-black text-xl opacity-60">:</span>
                <Unit val={pad(s)} label="Sn" />
              </div>
            </div>

            {/* Right: CTA + dots */}
            <div className="shrink-0 flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                {CAMPAIGNS.map((_, i) => (
                  <button key={i} onClick={(e) => { e.preventDefault(); setIdx(i); setSecs(CAMPAIGNS[i].offsetHours * 3600 + CAMPAIGNS[i].offsetMins * 60 + 33); }}
                    className="transition-all rounded-none"
                    style={{ width: i === idx ? 16 : 6, height: 4, background: i === idx ? camp.color : "rgba(255,255,255,0.15)" }} />
                ))}
              </div>
              <div className="flex items-center gap-2 px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))", border: `1px solid ${camp.color}40`, background: `${camp.color}12`, color: camp.color }}>
                Fırsatı Gör
              </div>
            </div>
          </div>
        </div>
      </Link>
    </section>
  );
}
