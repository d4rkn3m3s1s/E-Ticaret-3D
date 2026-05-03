import { useState } from "react";
import { motion } from "framer-motion";

interface RGBSliderProps {
  label?: string;
  onChange?: (color: { r: number; g: number; b: number; hex: string }) => void;
  defaultColor?: { r: number; g: number; b: number };
}

function toHex(n: number) { return n.toString(16).padStart(2, "0"); }

export function RGBSlider({ label = "RGB Renk Seçici", onChange, defaultColor = { r: 0, g: 255, b: 65 } }: RGBSliderProps) {
  const [r, setR] = useState(defaultColor.r);
  const [g, setG] = useState(defaultColor.g);
  const [b, setB] = useState(defaultColor.b);

  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  const update = (nr: number, ng: number, nb: number) => {
    onChange?.({ r: nr, g: ng, b: nb, hex: `#${toHex(nr)}${toHex(ng)}${toHex(nb)}` });
  };

  const CHANNELS = [
    { label: "R", value: r, set: (v: number) => { setR(v); update(v, g, b); }, color: "#ef4444" },
    { label: "G", value: g, set: (v: number) => { setG(v); update(r, v, b); }, color: "#22c55e" },
    { label: "B", value: b, set: (v: number) => { setB(v); update(r, g, v); }, color: "#3b82f6" },
  ];

  return (
    <div className="border border-white/8 bg-[#060606] p-4 space-y-3"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">{label}</span>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 border border-white/10" style={{ background: hex }} />
          <span className="text-[9px] font-black font-mono" style={{ color: hex }}>{hex.toUpperCase()}</span>
        </div>
      </div>

      {CHANNELS.map(({ label: ch, value, set, color }) => (
        <div key={ch} className="flex items-center gap-3">
          <span className="text-[8px] font-black font-mono w-4 shrink-0" style={{ color }}>{ch}</span>
          <div className="flex-1 relative">
            <input type="range" min={0} max={255} value={value}
              onChange={e => set(Number(e.target.value))}
              className="w-full h-1.5 appearance-none cursor-pointer outline-none"
              style={{
                background: `linear-gradient(90deg, #000 0%, ${color} ${(value / 255) * 100}%, rgba(255,255,255,0.1) ${(value / 255) * 100}%)`,
                borderRadius: 0,
                accentColor: color,
              }} />
          </div>
          <span className="text-[8px] font-black font-mono w-7 text-right" style={{ color }}>{value}</span>
        </div>
      ))}

      {/* Preview */}
      <div className="h-4 w-full" style={{
        background: `linear-gradient(90deg, #000, rgb(${r},0,0), rgb(${r},${g},0), rgb(${r},${g},${b}))`,
        clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
      }} />
    </div>
  );
}
