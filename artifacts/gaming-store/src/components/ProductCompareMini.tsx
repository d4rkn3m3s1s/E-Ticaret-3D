import { motion } from "framer-motion";
import { BarChart2, ArrowRight, Check, X } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl?: string;
  rating?: number;
  stock?: number;
}

interface Props {
  products: Product[];
}

const FEATURES = ["Fiyat", "Puan", "Stok", "Garanti"];

export function ProductCompareMini({ products }: Props) {
  if (products.length < 2) return null;

  return (
    <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-white/1">
        <div className="flex items-center gap-2">
          <BarChart2 className="h-3.5 w-3.5 text-primary/40" />
          <span className="text-[8px] font-mono font-black text-white/25 uppercase tracking-widest">HIZLI KARŞILAŞTIR</span>
        </div>
        <Link href="/compare">
          <span className="flex items-center gap-1 text-[8px] font-mono text-white/15 hover:text-primary transition-colors">
            Detay <ArrowRight className="h-2.5 w-2.5" />
          </span>
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/4">
              <th className="px-4 py-2 text-left text-[7px] font-mono text-white/15 uppercase">Özellik</th>
              {products.slice(0, 3).map(p => (
                <th key={p.id} className="px-3 py-2 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-10 h-10 border border-white/6 bg-black/50 overflow-hidden" style={{ clipPath: clip(5) }}>
                      <img src={p.imageUrl || FALLBACK} alt={p.name}
                        onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                        className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[7px] font-bold text-white/30 leading-tight text-center max-w-[80px] line-clamp-2">
                      {p.name}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FEATURES.map((feat, fi) => (
              <tr key={feat} className="border-b border-white/3 hover:bg-white/1 transition-colors">
                <td className="px-4 py-2 text-[8px] font-mono text-white/25">{feat}</td>
                {products.slice(0, 3).map((p, i) => {
                  let val: string;
                  let best = false;
                  if (feat === "Fiyat") {
                    val = `₺${p.price.toLocaleString()}`;
                    best = p.price === Math.min(...products.map(x => x.price));
                  } else if (feat === "Puan") {
                    val = (p.rating ?? 0).toFixed(1);
                    best = (p.rating ?? 0) === Math.max(...products.map(x => x.rating ?? 0));
                  } else if (feat === "Stok") {
                    val = (p.stock ?? 0) > 0 ? "Var" : "Yok";
                    best = (p.stock ?? 0) > 0;
                  } else {
                    val = "2 Yıl";
                    best = i === 0;
                  }
                  return (
                    <td key={p.id} className="px-3 py-2 text-center">
                      <span className="text-[8px] font-mono font-black" style={{ color: best ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                        {val}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
