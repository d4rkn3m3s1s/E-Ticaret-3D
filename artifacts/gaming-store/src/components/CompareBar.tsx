import { Link } from "wouter";
import { useCompare } from "@/hooks/useCompare";
import { useGetProduct } from "@workspace/api-client-react";
import { X, GitCompare, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function CompareSlot({ id, onRemove }: { id: number; onRemove: () => void }) {
  const { data: p } = useGetProduct(id, { query: { enabled: !!id } as any });
  if (!p) return (
    <div className="w-32 h-16 border border-white/10 bg-white/3 animate-pulse"
      style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }} />
  );
  return (
    <div className="relative flex items-center gap-2 px-3 py-2 bg-white/5 border border-primary/30"
      style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
      <img src={p.imageUrl} alt={p.name} className="w-9 h-9 object-contain bg-black/40 p-1 shrink-0" />
      <div className="min-w-0">
        <p className="text-[10px] font-bold text-white/70 line-clamp-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</p>
        <p className="text-[9px] font-mono text-primary">{p.price.toLocaleString("tr-TR")} ₺</p>
      </div>
      <button onClick={onRemove} className="ml-1 text-white/30 hover:text-secondary transition-colors shrink-0">
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

export function CompareBar() {
  const { ids, toggle, clear, count } = useCompare();

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-primary/25"
          style={{ background: "rgba(8,8,8,0.97)", backdropFilter: "blur(12px)", boxShadow: "0 -4px 32px rgba(0,0,0,0.8)" }}
        >
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <div className="container mx-auto px-4 py-2.5 flex items-center gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <GitCompare className="h-4 w-4 text-primary" />
              <span className="text-[10px] font-mono font-black text-primary/70 uppercase tracking-widest">
                Karşılaştır ({count}/3)
              </span>
            </div>

            <div className="flex items-center gap-3 flex-1 overflow-x-auto">
              {ids.map((id) => (
                <CompareSlot key={id} id={id} onRemove={() => toggle(id)} />
              ))}
              {Array(3 - count).fill(0).map((_, i) => (
                <div key={i} className="w-32 h-16 border border-dashed border-white/10 flex items-center justify-center shrink-0"
                  style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
                  <span className="text-[9px] text-white/20 font-mono">+ ürün ekle</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button onClick={clear} className="text-[10px] text-white/30 hover:text-secondary transition-colors font-mono">
                Temizle
              </button>
              <Link href="/compare">
                <button
                  disabled={count < 2}
                  className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-wider disabled:opacity-40 transition-all"
                  style={{
                    clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                    background: count >= 2 ? "#00ff41" : "rgba(0,255,65,0.1)",
                    color: count >= 2 ? "#000" : "rgba(0,255,65,0.4)",
                  }}
                >
                  Karşılaştır <ArrowRight className="h-3 w-3" />
                </button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
