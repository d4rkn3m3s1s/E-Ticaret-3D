export function GPU3D() {
  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-hidden select-none">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-44 rounded-full blur-3xl opacity-30" style={{ background: "radial-gradient(ellipse, #00ff41 0%, transparent 72%)" }} />
        <div className="absolute inset-x-12 top-1/2 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent" />
      </div>

      <div className="absolute left-3 top-4 z-20 rounded-full border border-primary/30 bg-black/60 px-3 py-1 text-[9px] font-mono font-black tracking-widest text-primary backdrop-blur-sm pointer-events-none">
        24GB GDDR6X
      </div>
      <div className="absolute right-3 bottom-4 z-20 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-[9px] font-mono font-black tracking-widest text-white/50 backdrop-blur-sm pointer-events-none">
        4K / ULTRA
      </div>

      <div className="relative" style={{ perspective: "1100px", perspectiveOrigin: "50% 45%" }}>
        <div className="gpu-tilt relative" style={{ width: 350, height: 150, transformStyle: "preserve-3d" }}>
          <div className="absolute inset-0 rounded-xl border border-[#00ff4120]" style={{ background: "linear-gradient(135deg, #050f1a 0%, #061320 100%)", boxShadow: "0 0 32px #00ff4110, inset 0 0 22px #00ff4108", transform: "translateZ(0px)" }}>
            <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 350 150" fill="none">
              <path d="M18 18H90V42" stroke="#00ff41" strokeWidth="0.8" />
              <path d="M332 24H272V48" stroke="#00ff41" strokeWidth="0.8" />
              <path d="M18 126H102" stroke="#00ff41" strokeWidth="0.8" />
              <path d="M248 126H332" stroke="#00ff41" strokeWidth="0.8" />
              <path d="M175 10V138" stroke="#00ff41" strokeWidth="0.4" strokeDasharray="4 6" />
            </svg>

            <div className="absolute left-6 right-28 bottom-0 h-3" style={{ background: "#040a12", borderTop: "1px solid #00ff4120" }}>
              <div className="flex gap-[3px] px-2 items-center h-full">
                {Array.from({ length: 28 }).map((_, i) => (
                  <div key={i} className="w-[3px] h-[6px] rounded-sm" style={{ background: i % 2 === 0 ? "#00ff4140" : "#1a2a40" }} />
                ))}
              </div>
            </div>
          </div>

          <div className="absolute rounded-lg overflow-hidden" style={{ left: 12, top: 10, right: 12, bottom: 22, background: "linear-gradient(180deg, #0a1820 0%, #081018 100%)", transform: "translateZ(14px)", border: "1px solid #00ff4120", boxShadow: "0 4px 28px #00ff4110" }}>
            <div className="absolute inset-0 flex items-stretch gap-[3px] px-2 py-2">
              {Array.from({ length: 42 }).map((_, i) => (
                <div key={i} className="flex-1 rounded-sm" style={{ background: i % 4 === 0 ? "linear-gradient(180deg, #122536 0%, #06101a 100%)" : "linear-gradient(180deg, #0b1a28 0%, #060f18 100%)", boxShadow: i % 7 === 0 ? "0 0 10px #00ff4108" : "none" }} />
              ))}
            </div>

            {[72, 175, 278].map((cx) => (
              <div key={cx} className="absolute rounded-full border border-[#00ff4120]" style={{ left: cx - 32, top: "50%", transform: "translateY(-50%)", width: 64, height: 64, background: "radial-gradient(circle, #07111a 62%, #0a1828 100%)", boxShadow: "0 0 10px #00ff4108" }}>
                <FanSVG color="#00ff41" />
              </div>
            ))}

            <div className="absolute border" style={{ left: 96, top: 22, width: 100, height: 66, borderColor: "#00ff4140", background: "linear-gradient(135deg, #0c2040 0%, #0a1830 100%)", boxShadow: "inset 0 0 12px #00ff410f" }}>
              <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                <div className="text-[10px] font-mono font-black tracking-wider" style={{ color: "#00ff41", textShadow: "0 0 8px #00ff4180" }}>RTX 4090</div>
                <div className="text-[6px] font-mono" style={{ color: "#00ff4170" }}>GRAPHICS BEAST</div>
                <div className="flex gap-1 mt-1">
                  {[0, 1, 2].map((i) => <div key={i} className="w-1 h-1 rounded-full" style={{ background: "#00ff41", boxShadow: "0 0 4px #00ff41", opacity: 0.65 + i * 0.12 }} />)}
                </div>
              </div>
            </div>
          </div>

          <div className="absolute inset-0 rounded-xl pointer-events-none" style={{ transform: "translateZ(15px)", boxShadow: "0 0 30px #00ff4124, 0 0 70px #00ff4110", border: "1px solid #00ff4130" }} />
        </div>

        <div className="absolute left-1/2 top-full -translate-x-1/2 mt-2 w-[290px] h-6 rounded-full blur-md opacity-40" style={{ background: "linear-gradient(180deg, #00ff4120 0%, transparent 100%)" }} />
      </div>

      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl" style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,65,0.012) 3px, rgba(0,255,65,0.012) 4px)" }} />
    </div>
  );
}

function FanSVG({ color }: { color: string }) {
  return (
    <svg className="absolute inset-0 w-full h-full fan-spin" viewBox="0 0 60 60" fill="none">
      {Array.from({ length: 7 }).map((_, i) => {
        const angle = (i / 7) * 360;
        return (
          <g key={i} transform={`rotate(${angle} 30 30)`}>
            <ellipse cx="30" cy="15" rx="5" ry="10" fill={color} fillOpacity="0.22" />
          </g>
        );
      })}
      <circle cx="30" cy="30" r="5" fill={color} fillOpacity="0.82" />
      <circle cx="30" cy="30" r="2.5" fill={color} />
    </svg>
  );
}
