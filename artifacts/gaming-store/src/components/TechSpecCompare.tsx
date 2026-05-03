import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, ChevronDown, ChevronUp, Minus } from "lucide-react";

interface SpecRow {
  label: string;
  values: (string | number)[];
  highlight?: boolean;
  unit?: string;
  higherIsBetter?: boolean;
}

interface TechSpecCompareProps {
  products: string[];
  specs: SpecRow[];
  colors?: string[];
}

const DEFAULT_COLORS = ["#00ff41", "#00d4ff", "#ff6b00", "#ff00aa"];

export function TechSpecCompare({ products, specs, colors = DEFAULT_COLORS }: TechSpecCompareProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [hoverRow, setHoverRow] = useState<number | null>(null);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            Teknik Karşılaştırma
          </span>
        </div>
        <button onClick={() => setCollapsed(c => !c)} className="p-1 text-white/25 hover:text-white/60 transition-colors">
          {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <>
          {/* Product headers */}
          <div className="grid border-b border-white/5" style={{ gridTemplateColumns: `140px repeat(${products.length}, 1fr)` }}>
            <div className="px-3 py-2 bg-black/20" />
            {products.map((p, i) => (
              <div key={p} className="px-3 py-2.5 text-center border-l border-white/5"
                style={{ background: `${colors[i] ?? "#00ff41"}06` }}>
                <div className="text-[8px] font-mono text-white/25 mb-0.5">Model {i + 1}</div>
                <div className="text-[10px] font-black text-white/70 line-clamp-1" style={{ fontFamily: "'Barlow Condensed',sans-serif", color: colors[i] ?? "#00ff41" }}>
                  {p}
                </div>
              </div>
            ))}
          </div>

          {/* Spec rows */}
          <div className="divide-y divide-white/4">
            {specs.map((spec, ri) => {
              const numericVals = spec.values.map(v => typeof v === "number" ? v : parseFloat(String(v)) || null);
              const hasNumbers = numericVals.some(v => v !== null);
              const maxVal = hasNumbers ? Math.max(...(numericVals.filter(v => v !== null) as number[])) : 0;
              const minVal = hasNumbers ? Math.min(...(numericVals.filter(v => v !== null) as number[])) : 0;

              return (
                <motion.div key={spec.label}
                  onMouseEnter={() => setHoverRow(ri)}
                  onMouseLeave={() => setHoverRow(null)}
                  className={`grid transition-colors ${hoverRow === ri ? "bg-white/2" : ""} ${spec.highlight ? "bg-primary/3" : ""}`}
                  style={{ gridTemplateColumns: `140px repeat(${products.length}, 1fr)` }}>

                  {/* Label */}
                  <div className="px-3 py-2.5 flex items-center">
                    <span className={`text-[9px] font-mono ${spec.highlight ? "text-white/70 font-bold" : "text-white/35"}`}>
                      {spec.label}
                    </span>
                  </div>

                  {/* Values */}
                  {spec.values.map((val, vi) => {
                    const num = numericVals[vi];
                    const isBest = hasNumbers && num !== null && (
                      spec.higherIsBetter !== false ? num === maxVal : num === minVal
                    );
                    const isWorst = hasNumbers && num !== null && (
                      spec.higherIsBetter !== false ? num === minVal : num === maxVal
                    ) && products.length > 1;

                    return (
                      <div key={vi} className="px-3 py-2.5 border-l border-white/4 flex flex-col items-center justify-center gap-1">
                        {hasNumbers && num !== null && (
                          <div className="w-full h-0.5 bg-white/5 mb-1">
                            <div className="h-full transition-all"
                              style={{
                                width: `${maxVal > 0 ? ((spec.higherIsBetter !== false ? num / maxVal : (2 - num / maxVal - 1)) * 100) : 50}%`,
                                background: colors[vi] ?? "#00ff41",
                              }} />
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <span className={`text-[10px] font-black font-mono ${isBest ? "" : isWorst ? "text-white/30" : "text-white/55"}`}
                            style={{ color: isBest ? colors[vi] ?? "#00ff41" : undefined, fontFamily: "'Barlow Condensed',sans-serif" }}>
                            {val}{spec.unit && <span className="text-[7px] opacity-60 ml-0.5">{spec.unit}</span>}
                          </span>
                          {isBest && <span className="text-[6px] text-primary">▲</span>}
                          {isWorst && products.length > 1 && <Minus className="h-2 w-2 text-white/20" />}
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
