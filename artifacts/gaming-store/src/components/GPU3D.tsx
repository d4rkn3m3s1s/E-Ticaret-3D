import { useEffect, useRef } from "react";

export function GPU3D() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const gpuRef = useRef<HTMLDivElement>(null);
  const tickRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    let frame = 0;
    const animate = () => {
      frame += 0.012;
      tickRef.current = frame;
      if (gpuRef.current) {
        const rotY = Math.sin(frame * 0.7) * 28;
        const rotX = Math.sin(frame * 0.43) * 8 - 4;
        const translateY = Math.sin(frame * 0.9) * 6;
        gpuRef.current.style.transform =
          `rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(${translateY}px)`;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-hidden select-none">
      {/* Ambient glow bg */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-40 rounded-full blur-3xl opacity-30"
          style={{ background: "radial-gradient(ellipse, #00ff41 0%, transparent 70%)" }}
        />
      </div>

      {/* Badges */}
      <div className="absolute left-3 top-4 z-20 rounded-full border border-primary/30 bg-black/60 px-3 py-1 text-[9px] font-mono font-black tracking-widest text-primary pointer-events-none backdrop-blur-sm">
        24GB GDDR6X
      </div>
      <div className="absolute right-3 bottom-4 z-20 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-[9px] font-mono font-black tracking-widest text-white/50 pointer-events-none backdrop-blur-sm">
        4K / ULTRA
      </div>

      {/* 3D scene wrapper */}
      <div
        ref={wrapRef}
        className="relative"
        style={{ perspective: "900px", perspectiveOrigin: "50% 40%" }}
      >
        <div
          ref={gpuRef}
          className="relative"
          style={{
            width: 320,
            height: 140,
            transformStyle: "preserve-3d",
            transition: "none",
          }}
        >
          {/* ── PCB (back face / bottom layer) ── */}
          <div
            className="absolute inset-0 rounded-lg border border-[#00ff4125]"
            style={{
              background: "linear-gradient(135deg, #050f1a 0%, #061220 100%)",
              boxShadow: "0 0 40px #00ff4118, inset 0 0 20px #00ff4108",
              transform: "translateZ(0px)",
            }}
          >
            {/* Circuit trace lines */}
            <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 320 140" fill="none">
              <line x1="20" y1="20" x2="80" y2="20" stroke="#00ff41" strokeWidth="0.7" />
              <line x1="80" y1="20" x2="80" y2="50" stroke="#00ff41" strokeWidth="0.7" />
              <line x1="240" y1="30" x2="300" y2="30" stroke="#00ff41" strokeWidth="0.7" />
              <line x1="300" y1="30" x2="300" y2="110" stroke="#00ff41" strokeWidth="0.7" />
              <line x1="20" y1="120" x2="100" y2="120" stroke="#00ff41" strokeWidth="0.7" />
              <line x1="200" y1="120" x2="300" y2="120" stroke="#00ff41" strokeWidth="0.7" />
              <line x1="150" y1="10" x2="150" y2="130" stroke="#00ff41" strokeWidth="0.4" strokeDasharray="4 6" />
            </svg>

            {/* PCIe connector bottom */}
            <div className="absolute bottom-0 left-6 right-24 h-3 rounded-b-sm"
              style={{ background: "#040a12", borderTop: "1px solid #00ff4122" }}>
              <div className="flex gap-[3px] px-2 items-center h-full">
                {Array.from({ length: 26 }).map((_, i) => (
                  <div key={i} className="w-[3px] h-[6px] rounded-sm"
                    style={{ background: i % 2 === 0 ? "#00ff4140" : "#1a2a40" }} />
                ))}
              </div>
            </div>
          </div>

          {/* ── Heatsink + fans layer (top face) ── */}
          <div
            className="absolute rounded-md overflow-hidden"
            style={{
              left: 12, top: 10, right: 12, bottom: 20,
              background: "linear-gradient(180deg, #0a1820 0%, #081018 100%)",
              transform: "translateZ(14px)",
              border: "1px solid #00ff4120",
              boxShadow: "0 4px 32px #00ff4112",
            }}
          >
            {/* Heatsink fins */}
            <div className="absolute inset-0 flex items-center gap-[2.5px] px-1 py-0">
              {Array.from({ length: 46 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-none h-full w-[3px] rounded-sm"
                  style={{
                    background: `linear-gradient(180deg, #0e1e2e ${i % 5 === 0 ? "0%" : "20%"}, #06101a 100%)`,
                    opacity: 0.85 + (i % 3) * 0.05,
                  }}
                />
              ))}
            </div>

            {/* Fan housings */}
            {[62, 162, 262].map((cx, fi) => (
              <div
                key={fi}
                className="absolute rounded-full border"
                style={{
                  left: cx - 30, top: "50%", transform: "translateY(-50%)",
                  width: 60, height: 60,
                  borderColor: "#00ff4128",
                  background: "radial-gradient(circle, #060f18 60%, #0a1828 100%)",
                  boxShadow: "0 0 12px #00ff4110",
                }}
              >
                <FanSVG color="#00ff41" />
              </div>
            ))}

            {/* GPU chip label area */}
            <div
              className="absolute border"
              style={{
                left: 86, top: 20, width: 88, height: 64,
                borderColor: "#00ff4145",
                background: "linear-gradient(135deg, #0c2040 0%, #0a1830 100%)",
                boxShadow: "inset 0 0 12px #00ff4110",
              }}
            >
              <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                <div className="text-[9px] font-mono font-black tracking-wider" style={{ color: "#00ff41", textShadow: "0 0 8px #00ff4180" }}>
                  RTX 4090
                </div>
                <div className="text-[6px] font-mono" style={{ color: "#00ff4170" }}>
                  GRAPHICS BEAST
                </div>
                <div className="flex gap-1 mt-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1 h-1 rounded-full" style={{ background: "#00ff41", boxShadow: "0 0 4px #00ff41", opacity: 0.7 + i * 0.1 }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Side extrusion (depth illusion) ── */}
          <div
            className="absolute"
            style={{
              left: 0, top: 10, width: 12, bottom: 20,
              background: "linear-gradient(90deg, #020609 0%, #050f1a 100%)",
              transform: "rotateY(-90deg) translateZ(6px) translateX(-6px)",
              transformOrigin: "left center",
              border: "1px solid #00ff4112",
            }}
          />
          <div
            className="absolute"
            style={{
              right: 0, top: 10, width: 12, bottom: 20,
              background: "linear-gradient(90deg, #050f1a 0%, #020609 100%)",
              transform: "rotateY(90deg) translateZ(6px) translateX(6px)",
              transformOrigin: "right center",
              border: "1px solid #00ff4112",
            }}
          />

          {/* ── Glow rim ── */}
          <div
            className="absolute inset-0 rounded-lg pointer-events-none"
            style={{
              transform: "translateZ(15px)",
              boxShadow: "0 0 28px #00ff4130, 0 0 60px #00ff4112",
              border: "1px solid #00ff4130",
            }}
          />
        </div>

        {/* Floor reflection */}
        <div
          className="absolute left-0 right-0 mx-auto"
          style={{
            top: "100%", marginTop: 8,
            width: 320, height: 30,
            background: "linear-gradient(180deg, #00ff4112 0%, transparent 100%)",
            filter: "blur(6px)",
            transform: "scaleY(-1) scaleX(0.9)",
            opacity: 0.35,
          }}
        />
      </div>

      {/* Animated scan line */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl"
        style={{
          background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,65,0.012) 3px, rgba(0,255,65,0.012) 4px)",
        }}
      />
    </div>
  );
}

function FanSVG({ color }: { color: string }) {
  const blades = 7;
  return (
    <svg
      className="absolute inset-0 w-full h-full animate-spin"
      style={{ animationDuration: "1.8s", animationTimingFunction: "linear" }}
      viewBox="0 0 60 60" fill="none"
    >
      {Array.from({ length: blades }).map((_, i) => {
        const angle = (i / blades) * 360;
        return (
          <g key={i} transform={`rotate(${angle} 30 30)`}>
            <ellipse cx="30" cy="15" rx="5" ry="10"
              fill={color} fillOpacity="0.25" />
          </g>
        );
      })}
      <circle cx="30" cy="30" r="5" fill={color} fillOpacity="0.8" />
      <circle cx="30" cy="30" r="2.5" fill={color} />
    </svg>
  );
}
