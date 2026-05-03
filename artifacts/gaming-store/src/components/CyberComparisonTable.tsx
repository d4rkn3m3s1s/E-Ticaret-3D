import { motion } from "framer-motion";
import { CheckCircle, XCircle, Minus, Scale } from "lucide-react";

interface SpecRow {
  label: string;
  a: string | number | boolean | null;
  b: string | number | boolean | null;
  winner?: "a" | "b" | "tie";
}

interface CyberComparisonTableProps {
  productA: { name: string; price: number; brand: string };
  productB: { name: string; price: number; brand: string };
  specs: SpecRow[];
  colorA?: string;
  colorB?: string;
}

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function CellVal({ val, winner, mine }: { val: string | number | boolean | null; winner?: "a" | "b" | "tie"; mine: "a" | "b" }) {
  const isWinner = winner === mine || winner === "tie";
  if (val === true) return <CheckCircle className="h-3.5 w-3.5 text-green-400 mx-auto" />;
  if (val === false) return <XCircle className="h-3.5 w-3.5 text-red-400/50 mx-auto" />;
  if (val === null) return <Minus className="h-3 w-3 text-white/15 mx-auto" />;
  return (
    <span className={`text-[9px] font-bold ${isWinner ? "text-white/80" : "text-white/35"}`}
      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{val}</span>
  );
}

export function CyberComparisonTable({
  productA = { name: "RTX 4090 24GB", price: 49999, brand: "ASUS ROG" },
  productB = { name: "RTX 4080 SUPER", price: 29999, brand: "MSI" },
  specs,
  colorA = "#00ff41",
  colorB = "#00d4ff",
}: Partial<CyberComparisonTableProps> & { specs?: SpecRow[] }) {
  const defaultSpecs: SpecRow[] = specs ?? [
    { label: "VRAM", a: "24 GB", b: "16 GB", winner: "a" },
    { label: "CUDA Core", a: "16,384", b: "10,240", winner: "a" },
    { label: "Boost Saat", a: "2.52 GHz", b: "2.55 GHz", winner: "b" },
    { label: "TDP", a: "450W", b: "320W", winner: "b" },
    { label: "4K Gaming", a: true, b: true, winner: "tie" },
    { label: "8K Destek", a: true, b: false, winner: "a" },
    { label: "DLSS 3", a: true, b: true, winner: "tie" },
    { label: "Fiyat/Performans", a: "Yüksek", b: "Çok Yüksek", winner: "b" },
  ];

  const pA = productA ?? { name: "RTX 4090 24GB", price: 49999, brand: "ASUS ROG" };
  const pB = productB ?? { name: "RTX 4080 SUPER", price: 29999, brand: "MSI" };

  const winsA = defaultSpecs.filter(s => s.winner === "a").length;
  const winsB = defaultSpecs.filter(s => s.winner === "b").length;

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Scale className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          Ürün Karşılaştırması
        </span>
      </div>

      {/* Product headers */}
      <div className="grid grid-cols-3 border-b border-white/5">
        <div className="p-3 border-r border-white/5">
          <div className="text-[7px] font-mono text-white/15 uppercase mb-1">Özellik</div>
        </div>
        {[{ p: pA, c: colorA, wins: winsA, side: "A" }, { p: pB, c: colorB, wins: winsB, side: "B" }].map(({ p, c, wins, side }) => (
          <div key={side} className="p-3 text-center border-r border-white/5 last:border-r-0">
            <div className="text-[7px] font-mono uppercase mb-1" style={{ color: `${c}60` }}>Seçenek {side}</div>
            <div className="text-[9px] font-black text-white/70 line-clamp-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</div>
            <div className="text-[7px] font-mono text-white/25 mt-0.5">{p.brand}</div>
            <div className="text-sm font-black mt-1" style={{ color: c, fontFamily: "'Barlow Condensed',sans-serif" }}>
              {p.price.toLocaleString("tr-TR")} ₺
            </div>
            <div className="text-[6px] font-mono mt-1 border border-white/8 inline-block px-1.5 py-0.5" style={{ color: c }}>
              {wins} avantaj
            </div>
          </div>
        ))}
      </div>

      {/* Specs rows */}
      <div className="divide-y divide-white/4">
        {defaultSpecs.map((spec, i) => (
          <motion.div key={spec.label}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="grid grid-cols-3">
            <div className="px-3 py-2 border-r border-white/5 flex items-center">
              <span className="text-[7px] font-mono text-white/25">{spec.label}</span>
            </div>
            <div className={`px-3 py-2 border-r border-white/5 text-center flex items-center justify-center ${spec.winner === "a" ? "bg-green-500/4" : ""}`}>
              <CellVal val={spec.a} winner={spec.winner} mine="a" />
            </div>
            <div className={`px-3 py-2 text-center flex items-center justify-center ${spec.winner === "b" ? "bg-blue-500/4" : ""}`}>
              <CellVal val={spec.b} winner={spec.winner} mine="b" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Verdict */}
      <div className="border-t border-white/5 p-3 flex items-center justify-between bg-black/20">
        <span className="text-[7px] font-mono text-white/20">Kazanan:</span>
        <span className="text-[9px] font-black" style={{
          color: winsA > winsB ? colorA : winsB > winsA ? colorB : "#f59e0b",
          fontFamily: "'Barlow Condensed',sans-serif"
        }}>
          {winsA > winsB ? pA.name : winsB > winsA ? pB.name : "Berabere"}
        </span>
      </div>
    </div>
  );
}
