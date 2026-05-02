import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useListProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getSessionId } from "@/lib/cart-session";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Zap, Box, HardDrive, Wind, ShoppingCart,
  CheckCircle2, ChevronRight, RotateCcw, Layers
} from "lucide-react";
import { Product } from "@workspace/api-client-react";

interface BuildStep {
  id: string;
  label: string;
  icon: React.ElementType;
  category: string;
  required: boolean;
  tip: string;
  color: string;
}

const STEPS: BuildStep[] = [
  { id: "cpu",   label: "İşlemci",       icon: Cpu,       category: "islemciler",   required: true,  tip: "Oyun performansının kalbi. Ryzen 7 / i7 ile başlayın.", color: "#00ff41" },
  { id: "gpu",   label: "Ekran Kartı",   icon: Zap,       category: "ekran-kartlari", required: true, tip: "FPS'in %70'ini belirler. RTX 4070 çoğu oyun için ideal.", color: "#ff2200" },
  { id: "mb",    label: "Anakart",       icon: Layers,    category: "anakartlar",   required: true,  tip: "CPU soketiyle uyumlu olmasına dikkat edin.", color: "#00aaff" },
  { id: "ram",   label: "RAM",           icon: Box,       category: "ram",          required: true,  tip: "Gaming için 32GB DDR5 önerilir.", color: "#aa00ff" },
  { id: "ssd",   label: "Depolama",      icon: HardDrive, category: "",             required: true,  tip: "NVMe SSD, yükleme sürelerini dramatik şekilde düşürür.", color: "#ffaa00" },
  { id: "cool",  label: "Soğutma",       icon: Wind,      category: "sogutma",      required: false, tip: "240mm AIO, yüksek performanslı CPU'lar için şarttır.", color: "#00ffaa" },
];

function PartSelector({
  step, selected, onSelect, products, isLoading,
}: {
  step: BuildStep;
  selected: Product | null;
  onSelect: (p: Product | null) => void;
  products: Product[];
  isLoading: boolean;
}) {
  return (
    <div className="space-y-3">
      {isLoading ? (
        Array(3).fill(0).map((_, i) => (
          <div key={i} className="h-20 bg-white/4 border border-white/6 animate-pulse"
            style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }} />
        ))
      ) : products.length === 0 ? (
        <div className="py-10 text-center text-white/25 text-sm border border-dashed border-white/8">
          Bu kategori için ürün bulunamadı.<br/>
          <Link href="/products"><span className="text-primary/60 hover:text-primary cursor-pointer">Tüm ürünleri gör →</span></Link>
        </div>
      ) : (
        products.map((p) => {
          const isSelected = selected?.id === p.id;
          const discount = p.originalPrice
            ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
          return (
            <motion.div
              key={p.id}
              whileHover={{ x: 4 }}
              onClick={() => onSelect(isSelected ? null : p)}
              className="flex items-center gap-3 p-3 cursor-pointer transition-all border"
              style={{
                clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                background: isSelected ? `${step.color}12` : "#0d0d0d",
                borderColor: isSelected ? `${step.color}60` : "rgba(255,255,255,0.07)",
                boxShadow: isSelected ? `0 0 16px ${step.color}20` : "none",
              }}
            >
              <div className="w-14 h-14 bg-black/50 flex items-center justify-center shrink-0">
                <img src={p.imageUrl} alt={p.name} className="max-h-full max-w-full object-contain p-1" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-mono text-white/30 uppercase tracking-wider">{p.brand}</div>
                <div className="text-xs font-bold text-white/80 line-clamp-1 mt-0.5"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono font-black text-sm" style={{ color: step.color }}>
                    {p.price.toLocaleString("tr-TR")} ₺
                  </span>
                  {discount > 0 && (
                    <span className="text-[9px] font-black bg-secondary/80 text-white px-1">%{discount}</span>
                  )}
                </div>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all`}
                style={{ borderColor: isSelected ? step.color : "rgba(255,255,255,0.15)", background: isSelected ? step.color : "transparent" }}>
                {isSelected && <CheckCircle2 className="h-3 w-3 text-black" />}
              </div>
            </motion.div>
          );
        })
      )}
    </div>
  );
}

export function Build() {
  const [activeStep, setActiveStep] = useState(0);
  const [selections, setSelections] = useState<Record<string, Product | null>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  const currentStep = STEPS[activeStep];

  const { data: productData, isLoading } = useListProducts({
    category: currentStep.category || undefined,
    limit: 20,
    sort: "popular",
  } as any);

  const products = productData?.products || [];

  const totalPrice = useMemo(() =>
    Object.values(selections).reduce((sum, p) => sum + (p?.price || 0), 0),
  [selections]);

  const selectedCount = Object.values(selections).filter(Boolean).length;
  const requiredDone = STEPS.filter(s => s.required).every(s => selections[s.id]);

  // Build score (0-100)
  const buildScore = useMemo(() => {
    const reqCount = STEPS.filter(s => s.required).length;
    const optCount = STEPS.filter(s => !s.required).length;
    const reqDone = STEPS.filter(s => s.required && selections[s.id]).length;
    const optDone = STEPS.filter(s => !s.required && selections[s.id]).length;
    return Math.round((reqDone / reqCount) * 80 + (optCount > 0 ? (optDone / optCount) * 20 : 20));
  }, [selections]);

  const scoreLabel = buildScore === 100 ? "HAZIR!" : buildScore >= 80 ? "Neredeyse Tamam" : buildScore >= 40 ? "Devam Et" : "Başlangıç";
  const scoreColor = buildScore === 100 ? "#00ff41" : buildScore >= 80 ? "#00dd33" : buildScore >= 40 ? "#f59e0b" : "rgba(255,255,255,0.3)";

  const handleSelect = (p: Product | null) => {
    setSelections((prev) => ({ ...prev, [currentStep.id]: p }));
  };

  const handleAddAllToCart = async () => {
    const parts = Object.values(selections).filter(Boolean) as Product[];
    if (parts.length === 0) return;
    const sessionId = getSessionId();
    let success = 0;
    for (const p of parts) {
      await new Promise<void>((resolve) => {
        addToCartMutation.mutate(
          { data: { sessionId, productId: p.id, quantity: 1 } },
          { onSuccess: () => { success++; resolve(); }, onError: () => resolve() }
        );
      });
    }
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
    toast({
      title: `${success} Parça Sepete Eklendi`,
      description: "Gaming sisteminiz hazır! Sepeti kontrol edin.",
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 border border-primary/30 bg-primary/8"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            <Layers className="h-5 w-5 text-primary" />
          </div>
          <h1 className="font-mono font-black text-3xl tracking-wider glow-green text-primary">
            PC YAPILANDIRICI
          </h1>
        </div>
        <p className="text-sm text-white/35 ml-14">Parça parça seç, uyumlu bir gaming sistemi oluştur.</p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Step rail */}
        <div className="col-span-3 space-y-2">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isDone = !!selections[step.id];
            const isActive = activeStep === idx;
            return (
              <button
                key={step.id}
                onClick={() => setActiveStep(idx)}
                className="w-full flex items-center gap-3 p-3 text-left border transition-all"
                style={{
                  clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                  background: isActive ? `${step.color}10` : "#0a0a0a",
                  borderColor: isActive ? `${step.color}50` : isDone ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.05)",
                  borderLeft: isActive ? `2px solid ${step.color}` : isDone ? "2px solid rgba(0,255,65,0.3)" : "2px solid transparent",
                }}
              >
                <div className="p-1.5 shrink-0"
                  style={{ border: `1px solid ${isDone ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}` }}>
                  {isDone
                    ? <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#00ff41" }} />
                    : <Icon className="h-3.5 w-3.5" style={{ color: isActive ? step.color : "rgba(255,255,255,0.3)" }} />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold truncate"
                    style={{ color: isActive ? step.color : isDone ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.35)" }}>
                    {step.label}
                    {!step.required && <span className="text-[9px] text-white/20 ml-1">opsiyonel</span>}
                  </div>
                  {isDone && selections[step.id] && (
                    <div className="text-[9px] text-white/30 truncate mt-0.5">{selections[step.id]!.name}</div>
                  )}
                </div>
                {isActive && <ChevronRight className="h-3 w-3 shrink-0" style={{ color: step.color }} />}
              </button>
            );
          })}

          {/* Summary card */}
          <div className="mt-4 p-4 border border-white/8 bg-[#0d0d0d] space-y-3"
            style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
            <div className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest">/// ÖZET</div>

            {/* Build score */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] font-mono text-white/30 uppercase tracking-wider">Sistem Skoru</span>
                <span className="text-[10px] font-mono font-black" style={{ color: scoreColor }}>{scoreLabel}</span>
              </div>
              <div className="h-1.5 bg-white/5 overflow-hidden"
                style={{ clipPath: "polygon(0 0, calc(100% - 3px) 0, 100% 3px, 100% 100%, 3px 100%, 0 calc(100% - 3px))" }}>
                <div className="h-full transition-all duration-700 ease-out"
                  style={{ width: `${buildScore}%`, background: scoreColor, boxShadow: `0 0 8px ${scoreColor}80` }} />
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[8px] text-white/15 font-mono">0</span>
                <span className="text-[9px] font-mono font-black" style={{ color: scoreColor }}>{buildScore}%</span>
                <span className="text-[8px] text-white/15 font-mono">100</span>
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs text-white/40">{selectedCount} / {STEPS.length} parça</div>
                <div className="font-mono font-black text-lg mt-1" style={{ color: "#00ff41", textShadow: "0 0 10px rgba(0,255,65,0.4)" }}>
                  {totalPrice.toLocaleString("tr-TR")} ₺
                </div>
              </div>
              <button
                onClick={() => setSelections({})}
                className="flex items-center gap-1 text-[9px] text-white/25 hover:text-secondary transition-colors"
              >
                <RotateCcw className="h-2.5 w-2.5" /> Sıfırla
              </button>
            </div>

            <button
              onClick={handleAddAllToCart}
              disabled={selectedCount === 0 || addToCartMutation.isPending}
              className="w-full py-2.5 text-[10px] font-black uppercase tracking-widest disabled:opacity-40 transition-all"
              style={{
                clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                background: requiredDone ? "#00ff41" : "rgba(0,255,65,0.15)",
                color: requiredDone ? "#000" : "rgba(0,255,65,0.6)",
                border: requiredDone ? "none" : "1px solid rgba(0,255,65,0.3)",
              }}
            >
              <div className="flex items-center justify-center gap-1.5">
                <ShoppingCart className="h-3.5 w-3.5" />
                {requiredDone ? "Hepsini Sepete Ekle" : `${selectedCount} Parçayı Ekle`}
              </div>
            </button>

            {!requiredDone && selectedCount > 0 && (
              <p className="text-[9px] text-white/25 text-center">
                Zorunlu parçaları seçmeye devam et
              </p>
            )}
          </div>
        </div>

        {/* Part selection area */}
        <div className="col-span-9">
          <div className="border border-white/8 bg-[#090909] overflow-hidden"
            style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>
            {/* Step header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/6"
              style={{ background: `linear-gradient(90deg, ${currentStep.color}08, transparent)` }}>
              <div className="flex items-center gap-3">
                <div className="p-2 border"
                  style={{ borderColor: `${currentStep.color}40`, background: `${currentStep.color}10` }}>
                  {(() => { const Icon = currentStep.icon; return <Icon className="h-4 w-4" style={{ color: currentStep.color }} />; })()}
                </div>
                <div>
                  <div className="font-mono font-black text-sm tracking-widest" style={{ color: currentStep.color }}>
                    {`0${activeStep + 1}`} — {currentStep.label.toUpperCase()}
                  </div>
                  <div className="text-[10px] text-white/30 mt-0.5">{currentStep.tip}</div>
                </div>
              </div>
              {selections[currentStep.id] && (
                <div className="flex items-center gap-2 text-xs text-primary/70">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  Seçildi
                </div>
              )}
            </div>

            <div className="p-5 max-h-[580px] overflow-y-auto"
              style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(0,255,65,0.2) transparent" }}>
              <PartSelector
                step={currentStep}
                selected={selections[currentStep.id] ?? null}
                onSelect={handleSelect}
                products={products}
                isLoading={isLoading}
              />
            </div>

            {/* Nav */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-white/6 bg-white/2">
              <button
                onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
                disabled={activeStep === 0}
                className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-white/30 hover:text-white disabled:opacity-30 transition-colors"
              >
                ← Önceki
              </button>
              <span className="text-[9px] font-mono text-white/20">{activeStep + 1} / {STEPS.length}</span>
              <button
                onClick={() => setActiveStep(Math.min(STEPS.length - 1, activeStep + 1))}
                disabled={activeStep === STEPS.length - 1}
                className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-primary/70 hover:text-primary disabled:opacity-30 transition-colors"
              >
                Sonraki →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
