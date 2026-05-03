import { motion } from "framer-motion";
import { Link } from "wouter";
import { Zap } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl?: string;
  discount?: number;
  slug?: string;
}

interface Props {
  products: Product[];
  title?: string;
}

export function ProductGalleryMosaic({ products, title = "ÖNE ÇIKANLAR" }: Props) {
  if (products.length < 5) return null;
  const [main, ...rest] = products;
  const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="text-[8px] font-mono text-white/15 uppercase tracking-widest mb-4">{title}</div>
        <div className="grid grid-cols-3 grid-rows-2 gap-2 h-[480px]">
          {/* Main large */}
          <Link href={`${BASE}/products/${main.slug ?? main.id}`}>
            <motion.div className="col-span-2 row-span-2 relative overflow-hidden border border-white/6 hover:border-white/14 transition-all cursor-pointer group"
              style={{ clipPath: clip(14) }}
              whileHover={{ scale: 1.01 }}>
              <img src={main.imageUrl || FALLBACK}
                onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                alt={main.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="font-black text-xl text-white leading-tight mb-1"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {main.name}
                </div>
                <div className="font-mono font-black text-2xl text-primary">₺{main.price.toLocaleString()}</div>
              </div>
              {main.discount && (
                <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 bg-secondary/90 text-white text-[8px] font-mono font-black"
                  style={{ clipPath: clip(4) }}>
                  <Zap className="h-2.5 w-2.5" /> -{main.discount}%
                </div>
              )}
            </motion.div>
          </Link>

          {/* Small 4 */}
          {rest.slice(0, 4).map((p, i) => (
            <Link key={p.id} href={`${BASE}/products/${p.slug ?? p.id}`}>
              <motion.div
                className="relative overflow-hidden border border-white/6 hover:border-white/14 transition-all cursor-pointer group"
                style={{ clipPath: clip(8) }}
                whileHover={{ scale: 1.02 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.06 }}>
                <img src={p.imageUrl || FALLBACK}
                  onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-2 left-2 right-2">
                  <div className="text-[8px] font-bold text-white/70 truncate">{p.name}</div>
                  <div className="text-[9px] font-mono font-black text-primary">₺{p.price.toLocaleString()}</div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
