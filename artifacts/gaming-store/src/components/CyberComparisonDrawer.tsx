import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Trash2, Check, AlertCircle } from "lucide-react";

interface ComparisonProduct {
  id: string;
  name: string;
  price: number;
  rating: number;
  stock: number;
  specs: Record<string, string>;
  emoji: string;
  color: string;
}

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface CyberComparisonDrawerProps {
  products?: ComparisonProduct[];
  onCompare?: (products: ComparisonProduct[]) => void;
}

const SAMPLE_SPECS = [
  { key: "memory", label: "Bellek" },
  { key: "cores", label: "Çekirdek" },
  { key: "boost", label: "Boost Frekans" },
  { key: "tdp", label: "TDP" },
  { key: "warranty", label: "Garanti" },
];

export function CyberComparisonDrawer({ products = [], onCompare }: CyberComparisonDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<ComparisonProduct[]>(products);

  const remove = (id: string) => {
    const updated = items.filter(i => i.id !== id);
    setItems(updated);
    onCompare?.(updated);
  };

  const canAdd = items.length < 3;

  return (
    <>
      {/* Floating button */}
      <button onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 flex items-center gap-2 px-4 py-3 border border-primary/40 bg-primary/12 hover:border-primary/60 hover:bg-primary/20 transition-all z-40"
        style={{ clipPath: clip(8) }}>
        <span className="text-primary font-black text-sm" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          {items.length}/3
        </span>
        <Plus className="h-4 w-4 text-primary" />
      </button>

      {/* Drawer overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />

            <motion.div initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-2xl z-50 bg-[#050505] border-l border-white/8 overflow-y-auto">

              {/* Header */}
              <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-white/8 bg-black/40">
                <span className="text-lg font-black text-white/80" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  KIYASLAYıCı
                </span>
                <button onClick={() => setIsOpen(false)} className="text-white/20 hover:text-white/40">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center gap-4 py-12">
                    <AlertCircle className="h-12 w-12 text-white/15" />
                    <span className="text-center text-sm text-white/30">
                      Ürün eklemek için "Kıyasla" butonuna tıklayın
                    </span>
                  </div>
                ) : (
                  <>
                    {/* Comparison grid */}
                    <div className="border border-white/8 bg-[#080808] overflow-x-auto" style={{ clipPath: clip(12) }}>
                      <div className="grid gap-3 p-4" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(220px, 1fr))` }}>
                        {items.map(product => (
                          <div key={product.id} className="border border-white/6 bg-white/2 p-3 space-y-2">
                            {/* Product header */}
                            <div className="flex items-start gap-2">
                              <span className="text-2xl">{product.emoji}</span>
                              <button onClick={() => remove(product.id)}
                                className="ml-auto p-1 text-white/20 hover:text-red-400 transition-colors">
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="text-[8px] font-bold text-white/60 leading-tight">{product.name}</div>

                            {/* Price & rating */}
                            <div className="text-[10px] font-black" style={{ color: product.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                              {product.price.toLocaleString("tr-TR")}₺
                            </div>
                            <div className="text-[7px] font-mono text-white/20">⭐ {product.rating}/5.0</div>

                            {/* Stock status */}
                            <div className={`flex items-center gap-1 text-[7px] font-mono px-2 py-1 rounded ${product.stock > 0 ? "bg-green-500/15 text-green-300" : "bg-red-500/15 text-red-300"}`}>
                              <Check className="h-2.5 w-2.5" />
                              {product.stock > 0 ? `${product.stock} Stokta` : "Stokta Yok"}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Specs comparison */}
                    <div className="border border-white/8 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
                      <div className="grid gap-3 p-4" style={{ gridTemplateColumns: "140px repeat(auto-fit, minmax(180px, 1fr))" }}>
                        {/* Spec labels column */}
                        <div className="space-y-2">
                          {SAMPLE_SPECS.map(spec => (
                            <div key={spec.key} className="text-[7px] font-mono text-white/20 uppercase tracking-widest py-3 px-2 border-t border-white/4 first:border-0">
                              {spec.label}
                            </div>
                          ))}
                        </div>

                        {/* Product specs columns */}
                        {items.map(product => (
                          <div key={product.id} className="space-y-2">
                            {SAMPLE_SPECS.map(spec => (
                              <div key={spec.key}
                                className="text-[8px] font-mono text-white/40 py-3 px-2 border-t border-white/4 first:border-0">
                                {product.specs[spec.key] || "—"}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action button */}
                    <button className="w-full py-3 font-black uppercase text-black text-sm"
                      style={{ clipPath: clip(8), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
                      Hepsi Satın Al
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
