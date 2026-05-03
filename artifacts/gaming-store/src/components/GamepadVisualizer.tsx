import { motion } from "framer-motion";
import { Gamepad2 } from "lucide-react";

interface GamepadVisualizerProps {
  brand?: string;
  model?: string;
  color?: string;
}

export function GamepadVisualizer({ brand = "TEKDEN", model = "Pro Controller", color = "#00ff41" }: GamepadVisualizerProps) {
  const btnClass = "absolute w-4 h-4 rounded-full border-2 flex items-center justify-center text-[7px] font-black transition-all duration-150 hover:scale-90 cursor-pointer";
  const triggerClass = "absolute w-8 h-3 rounded-full border flex items-center justify-center text-[6px] font-mono cursor-pointer hover:opacity-80";

  return (
    <div className="border border-white/8 bg-[#060606] p-5 overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Gamepad2 className="h-3.5 w-3.5" style={{ color }} />
        <span className="text-[9px] font-black uppercase tracking-widest text-white/50" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          {brand} {model}
        </span>
      </div>

      {/* Controller SVG-like representation */}
      <div className="relative mx-auto" style={{ width: 220, height: 120 }}>

        {/* Controller body */}
        <svg width="220" height="120" viewBox="0 0 220 120" fill="none" className="absolute inset-0">
          {/* Main body */}
          <path d="M 30 60 Q 20 30 50 20 L 90 18 Q 110 15 130 18 L 170 20 Q 200 30 190 60 Q 200 90 175 100 L 150 110 Q 130 118 110 118 Q 90 118 70 110 L 45 100 Q 20 90 30 60 Z"
            fill="#0a0a0a" stroke={`${color}30`} strokeWidth="1.5" />

          {/* Left grip */}
          <path d="M 30 65 Q 15 70 18 90 Q 20 108 40 112 L 55 108 Q 40 100 38 85 Z"
            fill="#080808" stroke={`${color}20`} strokeWidth="1" />

          {/* Right grip */}
          <path d="M 190 65 Q 205 70 202 90 Q 200 108 180 112 L 165 108 Q 180 100 182 85 Z"
            fill="#080808" stroke={`${color}20`} strokeWidth="1" />

          {/* Center decoration */}
          <circle cx="110" cy="60" r="12" fill={`${color}10`} stroke={`${color}30`} strokeWidth="1" />
          <circle cx="110" cy="60" r="4" fill={`${color}40`} />

          {/* RGB strip */}
          <path d="M 75 70 Q 110 75 145 70" stroke={`${color}60`} strokeWidth="1.5" strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 3px ${color})` }} />

          {/* Left thumbstick area */}
          <circle cx="70" cy="75" r="14" fill="#111" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          <circle cx="70" cy="75" r="8" fill="#0d0d0d" stroke={`${color}20`} strokeWidth="1" />

          {/* Right thumbstick area */}
          <circle cx="140" cy="85" r="14" fill="#111" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          <circle cx="140" cy="85" r="8" fill="#0d0d0d" stroke={`${color}20`} strokeWidth="1" />

          {/* D-pad */}
          <rect x="50" y="48" width="8" height="24" rx="2" fill="#111" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          <rect x="42" y="56" width="24" height="8" rx="2" fill="#111" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

          {/* ABXY */}
          <circle cx="165" cy="52" r="5" fill={`${color}20`} stroke={`${color}50`} strokeWidth="1" />
          <circle cx="155" cy="62" r="5" fill="#1a0a0a" stroke="#ff333350" strokeWidth="1" />
          <circle cx="175" cy="62" r="5" fill="#001a0a" stroke={`${color}50`} strokeWidth="1" />
          <circle cx="165" cy="72" r="5" fill="#001020" stroke="#00aaff50" strokeWidth="1" />

          {/* Button labels */}
          <text x="165" y="55.5" textAnchor="middle" dominantBaseline="middle" fill={color} fontSize="5" fontWeight="bold">Y</text>
          <text x="155" y="65.5" textAnchor="middle" dominantBaseline="middle" fill="#ff3333" fontSize="5" fontWeight="bold">B</text>
          <text x="175" y="65.5" textAnchor="middle" dominantBaseline="middle" fill={color} fontSize="5" fontWeight="bold">A</text>
          <text x="165" y="75.5" textAnchor="middle" dominantBaseline="middle" fill="#00aaff" fontSize="5" fontWeight="bold">X</text>

          {/* Triggers */}
          <path d="M 38 18 Q 30 8 45 5 L 70 5 Q 80 5 82 15 L 82 18 Z"
            fill="#0d0d0d" stroke={`${color}20`} strokeWidth="1" />
          <path d="M 182 18 Q 190 8 175 5 L 150 5 Q 140 5 138 15 L 138 18 Z"
            fill="#0d0d0d" stroke={`${color}20`} strokeWidth="1" />

          {/* Bumpers */}
          <rect x="42" y="17" width="36" height="7" rx="3" fill="#111" stroke={`${color}20`} strokeWidth="1" />
          <rect x="142" y="17" width="36" height="7" rx="3" fill="#111" stroke={`${color}20`} strokeWidth="1" />

          {/* Glow under controller */}
          <ellipse cx="110" cy="118" rx="60" ry="6" fill={`${color}10`} />
        </svg>

        {/* Animated pulse on center button */}
        <motion.div className="absolute rounded-full"
          style={{
            left: 97, top: 47,
            width: 26, height: 26,
            border: `1px solid ${color}40`,
          }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }} />
      </div>

      {/* Controls info */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        {[
          { label: "Bluetooth", value: "5.3" },
          { label: "Batarya", value: "40s" },
          { label: "Gecikme", value: "4ms" },
        ].map(item => (
          <div key={item.label} className="text-center border border-white/5 py-1.5 bg-black/20">
            <div className="text-[7px] font-mono text-white/25 uppercase">{item.label}</div>
            <div className="text-[10px] font-black mt-0.5" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
