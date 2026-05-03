import { motion } from "framer-motion";
import { Monitor, RefreshCw, Eye, Cpu } from "lucide-react";

interface MonitorSpec {
  resolution: string;
  refreshRate: number;
  panel: string;
  responseTime: string;
  hdr: boolean;
  gsync: boolean;
  freesync: boolean;
}

interface MonitorSetupCardProps {
  name?: string;
  specs?: Partial<MonitorSpec>;
  price?: number;
}

const DEFAULT_SPECS: MonitorSpec = {
  resolution: "2560×1440",
  refreshRate: 165,
  panel: "IPS",
  responseTime: "1ms",
  hdr: true,
  gsync: true,
  freesync: true,
};

export function MonitorSetupCard({ name = "ASUS ROG Swift 27\"", specs, price }: MonitorSetupCardProps) {
  const s = { ...DEFAULT_SPECS, ...specs };
  const hz = s.refreshRate;
  const hzColor = hz >= 240 ? "#ff6b00" : hz >= 144 ? "#00ff41" : "#00d4ff";

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Monitor mockup */}
      <div className="relative bg-black/40 p-8 flex items-center justify-center border-b border-white/5">
        <svg width="200" height="130" viewBox="0 0 200 130" fill="none">
          {/* Screen bezel */}
          <rect x="10" y="5" width="180" height="100" rx="4" fill="#111" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
          {/* Screen */}
          <rect x="14" y="9" width="172" height="92" fill="#0a0a0a" />
          {/* Screen content - mock desktop */}
          <rect x="14" y="9" width="172" height="92" fill="url(#screenGrad)" />
          <defs>
            <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#001a08" />
              <stop offset="100%" stopColor="#000d1a" />
            </linearGradient>
          </defs>
          {/* Fake taskbar */}
          <rect x="14" y="91" width="172" height="10" fill="#050505" />
          {/* Fake window */}
          <rect x="25" y="18" width="90" height="60" rx="2" fill="#0d1a0d" stroke="#00ff4120" strokeWidth="0.5" />
          <rect x="25" y="18" width="90" height="8" rx="2" fill="#001a08" />
          <circle cx="29" cy="22" r="2" fill="#ff444440" />
          <circle cx="34" cy="22" r="2" fill="#ffaa0040" />
          <circle cx="39" cy="22" r="2" fill="#00ff4140" />
          {/* Game content mock */}
          <rect x="28" y="30" width="84" height="44" fill="#001508" />
          <text x="70" y="56" textAnchor="middle" dominantBaseline="middle" fill="#00ff4160" fontSize="6" fontFamily="monospace">GAME RUNNING</text>
          <text x="70" y="64" textAnchor="middle" dominantBaseline="middle" fill="#00ff4140" fontSize="5" fontFamily="monospace">165 FPS · 1440p</text>
          {/* Refresh rate badge on screen */}
          <rect x="120" y="18" width="60" height="30" rx="2" fill="#0a0a0a" stroke="#00ff4120" strokeWidth="0.5" />
          <text x="150" y="30" textAnchor="middle" dominantBaseline="middle" fill={hzColor} fontSize="10" fontWeight="bold" fontFamily="monospace">{hz}Hz</text>
          <text x="150" y="40" textAnchor="middle" dominantBaseline="middle" fill="rgba(255,255,255,0.3)" fontSize="5" fontFamily="monospace">{s.resolution}</text>
          {/* Stand */}
          <rect x="92" y="105" width="16" height="12" fill="#0d0d0d" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          <rect x="75" y="117" width="50" height="4" rx="2" fill="#111" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          {/* RGB strip */}
          <rect x="14" y="101" width="172" height="3" fill="#0d0d0d" />
          <rect x="14" y="101" width="172" height="2"
            style={{ fill: `url(#rgbStrip)` }} />
          <defs>
            <linearGradient id="rgbStrip" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff000060" />
              <stop offset="25%" stopColor="#ff6b0060" />
              <stop offset="50%" stopColor="#00ff4160" />
              <stop offset="75%" stopColor="#00d4ff60" />
              <stop offset="100%" stopColor="#ff00aa60" />
            </linearGradient>
          </defs>
          {/* Screen glow */}
          <rect x="14" y="9" width="172" height="92" fill="none" stroke="#00ff4108" strokeWidth="1" />
        </svg>

        {/* Floating spec badges */}
        <motion.div className="absolute top-3 left-3 px-1.5 py-0.5 border text-[7px] font-mono font-black"
          style={{ borderColor: `${hzColor}40`, color: hzColor, background: `${hzColor}10` }}
          animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity }}>
          {hz}Hz
        </motion.div>
        <div className="absolute top-3 right-3 px-1.5 py-0.5 border border-white/10 text-[7px] font-mono text-white/30">
          {s.panel}
        </div>
      </div>

      {/* Specs */}
      <div className="p-4">
        <div className="mb-3">
          <div className="text-sm font-black text-white" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{name}</div>
          {price && (
            <div className="text-lg font-black text-primary mt-0.5" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
              {price.toLocaleString("tr-TR")} ₺
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          {[
            { icon: Monitor, label: "Çözünürlük", value: s.resolution },
            { icon: RefreshCw, label: "Yenileme", value: `${s.refreshRate}Hz`, color: hzColor },
            { icon: Eye, label: "Panel", value: s.panel },
            { icon: Cpu, label: "Yanıt Süresi", value: s.responseTime },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-1.5 p-2 bg-black/20 border border-white/5">
              <Icon className="h-3 w-3 text-white/25 shrink-0" />
              <div>
                <div className="text-[7px] font-mono text-white/20">{label}</div>
                <div className="text-[9px] font-black" style={{ color: color ?? "rgba(255,255,255,0.7)", fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Sync badges */}
        <div className="flex gap-1.5">
          {s.hdr && <span className="text-[7px] font-black font-mono px-1.5 py-0.5 border border-yellow-400/30 bg-yellow-400/10 text-yellow-400">HDR</span>}
          {s.gsync && <span className="text-[7px] font-black font-mono px-1.5 py-0.5 border border-green-400/30 bg-green-400/10 text-green-400">G-SYNC</span>}
          {s.freesync && <span className="text-[7px] font-black font-mono px-1.5 py-0.5 border border-red-400/30 bg-red-400/10 text-red-400">FreeSync</span>}
        </div>
      </div>
    </div>
  );
}
