import { useState, useMemo, useRef } from "react";
import { Link } from "wouter";
import { useListProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getSessionId } from "@/lib/cart-session";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Zap, Box, HardDrive, Wind, ShoppingCart,
  CheckCircle2, ChevronRight, RotateCcw, Layers,
  AlertTriangle, Gauge, Thermometer, BatteryCharging,
  Share2, Check as CheckIcon, Download, Wallet, Activity
} from "lucide-react";
import { Product } from "@workspace/api-client-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, PolarRadiusAxis,
} from "recharts";

interface BuildStep {
  id: string;
  label: string;
  icon: React.ElementType;
  category: string;
  required: boolean;
  tip: string;
  color: string;
  wattage: number;
}

const STEPS: BuildStep[] = [
  { id: "cpu",  label: "İşlemci",     icon: Cpu,       category: "cpu",       required: true,  tip: "Oyun performansının kalbi. Ryzen 7 / i7 ile başlayın.", color: "#00ff41", wattage: 125 },
  { id: "gpu",  label: "Ekran Kartı", icon: Zap,       category: "gpu",       required: true,  tip: "FPS'in %70'ini belirler. RTX 4070 çoğu oyun için ideal.", color: "#ff2200", wattage: 200 },
  { id: "mb",   label: "Anakart",     icon: Layers,    category: "anakart",   required: true,  tip: "CPU soketiyle uyumlu olmasına dikkat edin.", color: "#00aaff", wattage: 50 },
  { id: "ram",  label: "RAM",         icon: Box,       category: "ram",       required: true,  tip: "Gaming için 32GB DDR5 önerilir.", color: "#aa00ff", wattage: 10 },
  { id: "ssd",  label: "Depolama",    icon: HardDrive, category: "ssd",       required: true,  tip: "NVMe SSD, yükleme sürelerini dramatik şekilde düşürür.", color: "#ffaa00", wattage: 10 },
  { id: "cool", label: "Soğutma",     icon: Wind,      category: "sogutma",   required: false, tip: "240mm AIO, yüksek performanslı CPU'lar için şarttır.", color: "#00ffaa", wattage: 15 },
];

const BUILD_TIPS: Record<string, string[]> = {
  cpu: ["Ryzen 7 7700X: oyun+iş için denge", "i9-14900K: en yüksek single-core performans", "Ryzen 9 7950X: yaratıcı iş yükleri için ideal"],
  gpu: ["RTX 4070 Super: 1440p'de mükemmel", "RTX 4090: 4K oyun için en iyisi", "RX 7800 XT: bütçe dostu 1440p"],
  mb: ["X670E: AMD AM5 en üst segment", "Z790 ATX: Intel LGA1700 premium", "B760: Intel bütçe dostu seçenek"],
  ram: ["32GB DDR5-6000: modern gaming için ideal", "64GB: içerik üretimi için", "DDR5 CL30 kiti tercih et"],
  ssd: ["Samsung 990 Pro: en hızlı NVMe", "WD Black SN850X: mükemmel değer", "2TB minimum gaming için öneri"],
  cool: ["360mm AIO: yüksek TDP CPU'lar için", "Noctua NH-D15: en iyi hava soğutma", "240mm AIO çoğu yapılandırma için yeterli"],
};

// Compatibility rules based on product name keywords
function checkCompatibility(selections: Record<string, Product | null>): string[] {
  const warnings: string[] = [];
  const cpu = selections["cpu"];
  const mb = selections["mb"];
  const ram = selections["ram"];
  const gpu = selections["gpu"];
  const cool = selections["cool"];

  if (cpu && mb) {
    const cpuName = cpu.name.toLowerCase();
    const mbName = mb.name.toLowerCase();
    const isAMDCpu = cpuName.includes("ryzen") || cpuName.includes("amd");
    const isIntelCpu = cpuName.includes("intel") || cpuName.includes("core i");
    const isAMDMb = mbName.includes("b650") || mbName.includes("x670") || mbName.includes("b550") || mbName.includes("am5") || mbName.includes("am4");
    const isIntelMb = mbName.includes("z790") || mbName.includes("z690") || mbName.includes("b760") || mbName.includes("lga");

    if (isAMDCpu && isIntelMb) {
      warnings.push("⚠ AMD işlemci + Intel anakart uyumsuz! AMD işlemci için AM4/AM5 soketli anakart seçin.");
    }
    if (isIntelCpu && isAMDMb) {
      warnings.push("⚠ Intel işlemci + AMD anakart uyumsuz! Intel işlemci için LGA 1700 soketli anakart seçin.");
    }
  }

  if (cpu && cool) {
    const cpuName = cpu.name.toLowerCase();
    const coolName = cool.name.toLowerCase();
    const isHighEndCpu = cpuName.includes("9950x") || cpuName.includes("9900x") || cpuName.includes("i9") || cpuName.includes("threadripper");
    const isBasicCool = coolName.includes("nh-d15") === false && coolName.includes("360") === false && coolName.includes("280") === false;

    if (isHighEndCpu && isBasicCool) {
      warnings.push("🌡 Yüksek TDP'li işlemci için 240mm+ AIO soğutucu önerilir.");
    }
  }

  if (ram && mb) {
    const ramName = ram.name.toLowerCase();
    const mbName = mb.name.toLowerCase();
    const isDDR5Ram = ramName.includes("ddr5");
    const isDDR4Ram = ramName.includes("ddr4");
    const isDDR5Mb = mbName.includes("b650") || mbName.includes("x670") || mbName.includes("z790");
    const isDDR4Mb = mbName.includes("b550") || mbName.includes("b450") || mbName.includes("z690");

    if (isDDR5Ram && isDDR4Mb) {
      warnings.push("⚠ DDR5 RAM + DDR4 destekli anakart uyumsuz! Doğru nesil RAM seçin.");
    }
    if (isDDR4Ram && isDDR5Mb) {
      warnings.push("⚠ DDR4 RAM + DDR5 destekli anakart uyumsuz! DDR5 RAM gerekiyor.");
    }
  }

  if (gpu) {
    const gpuName = gpu.name.toLowerCase();
    if ((gpuName.includes("4090") || gpuName.includes("4080")) && !selections["cool"]) {
      warnings.push("💡 RTX 4080/4090 çok ısı üretir — güçlü bir soğutma sistemi eklemeyi düşünün.");
    }
  }

  return warnings;
}

// Gaming benchmark estimates based on GPU selection
function getGamingEstimates(gpu: Product | null): { game: string; fps1080: number; fps1440: number; fps4k: number }[] {
  if (!gpu) return [];
  const name = gpu.name.toLowerCase();

  if (name.includes("4090")) return [
    { game: "Cyberpunk 2077", fps1080: 180, fps1440: 140, fps4k: 90 },
    { game: "Call of Duty", fps1080: 280, fps1440: 220, fps4k: 140 },
    { game: "Alan Wake 2", fps1080: 160, fps1440: 120, fps4k: 75 },
  ];
  if (name.includes("4080")) return [
    { game: "Cyberpunk 2077", fps1080: 155, fps1440: 115, fps4k: 68 },
    { game: "Call of Duty", fps1080: 240, fps1440: 185, fps4k: 115 },
    { game: "Alan Wake 2", fps1080: 130, fps1440: 100, fps4k: 58 },
  ];
  if (name.includes("4070 ti") || name.includes("4070ti")) return [
    { game: "Cyberpunk 2077", fps1080: 130, fps1440: 100, fps4k: 58 },
    { game: "Call of Duty", fps1080: 200, fps1440: 155, fps4k: 90 },
    { game: "Alan Wake 2", fps1080: 110, fps1440: 82, fps4k: 46 },
  ];
  if (name.includes("4070")) return [
    { game: "Cyberpunk 2077", fps1080: 110, fps1440: 82, fps4k: 44 },
    { game: "Call of Duty", fps1080: 175, fps1440: 130, fps4k: 72 },
    { game: "Alan Wake 2", fps1080: 92, fps1440: 68, fps4k: 36 },
  ];
  if (name.includes("4060")) return [
    { game: "Cyberpunk 2077", fps1080: 90, fps1440: 62, fps4k: 32 },
    { game: "Call of Duty", fps1080: 145, fps1440: 105, fps4k: 55 },
    { game: "Alan Wake 2", fps1080: 74, fps1440: 52, fps4k: 26 },
  ];
  return [
    { game: "Cyberpunk 2077", fps1080: 70, fps1440: 48, fps4k: 22 },
    { game: "Call of Duty", fps1080: 120, fps1440: 85, fps4k: 42 },
    { game: "Alan Wake 2", fps1080: 58, fps1440: 38, fps4k: 18 },
  ];
}

function fpsColor(fps: number) {
  if (fps >= 144) return "#00ff41";
  if (fps >= 60) return "#ffaa00";
  return "#ff4400";
}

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
                  <span className="text-[9px] text-white/20 font-mono border border-white/8 px-1">
                    {step.wattage}W
                  </span>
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

const PRESETS = [
  { label: "Giriş Seviye", emoji: "🎮", budget: "15-25K", colors: ["#00d4ff","#0088cc"] },
  { label: "Orta Segment", emoji: "⚡", budget: "25-45K", colors: ["#00ff41","#00aa2c"] },
  { label: "Yüksek Perf.", emoji: "🔥", budget: "45-70K", colors: ["#f59e0b","#d97706"] },
  { label: "Extreme", emoji: "💥", budget: "70K+", colors: ["hsl(5,100%,55%)","#cc2200"] },
];

export function Build() {
  const [activeStep, setActiveStep] = useState(0);
  const [selections, setSelections] = useState<Record<string, Product | null>>({});
  const [activeTab, setActiveTab] = useState<"parts" | "benchmark" | "compat">("parts");
  const [partSearch, setPartSearch] = useState("");
  const [activePreset, setActivePreset] = useState<number | null>(null);

  // Clear search when step changes
  const prevStep = useRef(activeStep);
  if (prevStep.current !== activeStep) { prevStep.current = activeStep; if (partSearch) setPartSearch(""); }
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

  // PSU recommendation
  const estimatedWattage = useMemo(() => {
    return STEPS.reduce((sum, s) => {
      return sum + (selections[s.id] ? s.wattage : 0);
    }, 50); // 50W system overhead
  }, [selections]);

  const recommendedPsu = useMemo(() => {
    const w = estimatedWattage;
    if (w < 400) return 550;
    if (w < 500) return 650;
    if (w < 600) return 750;
    if (w < 700) return 850;
    return 1000;
  }, [estimatedWattage]);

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

  const compatWarnings = useMemo(() => checkCompatibility(selections), [selections]);
  const benchmarks = useMemo(() => getGamingEstimates(selections["gpu"] ?? null), [selections]);

  const handleSelect = (p: Product | null) => {
    setSelections((prev) => ({ ...prev, [currentStep.id]: p }));
  };

  const [shareCopied, setShareCopied] = useState(false);

  const handleShareBuild = () => {
    const parts = STEPS.map(s => selections[s.id]?.id).filter(Boolean);
    const url = `${window.location.origin}${window.location.pathname.replace(/\/build.*/, "/build")}?build=${parts.join(",")}`;
    navigator.clipboard.writeText(url);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
    toast({ title: "✓ Yapılandırma linki kopyalandı", description: "Linki arkadaşlarınla paylaş!" });
  };

  const handlePrintBuild = () => {
    const parts = STEPS.filter(s => selections[s.id]).map(s =>
      `${s.label}: ${selections[s.id]!.name} — ${selections[s.id]!.price.toLocaleString("tr-TR")} ₺`
    ).join("\n");
    const total = `\nTOPLAM: ${totalPrice.toLocaleString("tr-TR")} ₺`;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`<pre style="font-family:monospace;font-size:14px;padding:20px">TEKDEN GAMING — PC YAPILANDIRMASI\n${"=".repeat(40)}\n\n${parts}${total}\n\nwww.tekdengaming.com</pre>`);
    win.print();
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

  const tabs = [
    { id: "parts" as const, label: "Parça Seç", icon: Layers },
    { id: "benchmark" as const, label: "Performans", icon: Gauge, badge: selections["gpu"] ? "●" : undefined },
    { id: "compat" as const, label: "Uyumluluk", icon: AlertTriangle, badge: compatWarnings.length > 0 ? String(compatWarnings.length) : undefined },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 border border-primary/30 bg-primary/8"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            <Layers className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// KENDİN TOPLA</div>
            <h1 className="font-mono font-black text-3xl tracking-wider glow-green text-primary">
              PC YAPILANDIRICI
            </h1>
          </div>
        </div>
        <p className="text-sm text-white/35 ml-14">Parça parça seç, uyumlu bir gaming sistemi oluştur. Uyumluluk otomatik kontrol edilir.</p>
      </div>

      {/* Budget Presets */}
      <div className="mb-6 p-4 border border-white/6 bg-[#0d0d0d]"
        style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
        <div className="flex items-center gap-3 mb-3">
          <Wallet className="h-3.5 w-3.5 text-primary/50" />
          <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">/// BÜTÇE SEGMENTLERİ — Hızlı başlangıç</span>
          {activePreset !== null && (
            <button onClick={() => setActivePreset(null)} className="ml-auto text-[8px] font-mono text-secondary/50 hover:text-secondary transition-colors">✕ Preset'i kaldır</button>
          )}
          {Object.keys(selections).some(k => selections[k]) && (
            <button
              onClick={() => { setSelections({}); setActivePreset(null); }}
              className="ml-auto flex items-center gap-1 text-[9px] text-secondary/60 hover:text-secondary transition-colors font-mono"
            >
              <RotateCcw className="h-3 w-3" /> Sıfırla
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { label: "Giriş Seviyesi", price: "15.000–25.000 ₺", tag: "1080p Gaming", color: "#00d4ff", desc: "GTX 1660 / RX 6600 · Ryzen 5 · 16GB DDR4", idx: 0 },
            { label: "Orta Segment", price: "25.000–45.000 ₺", tag: "1440p Gaming", color: "#00ff41", desc: "RTX 4070 · Ryzen 7 / i7 · 32GB DDR5", idx: 1 },
            { label: "Yüksek Performans", price: "45.000–70.000 ₺", tag: "4K Gaming", color: "#f59e0b", desc: "RTX 4080 · Ryzen 9 / i9 · 32GB DDR5", idx: 2 },
            { label: "Extreme", price: "70.000+ ₺", tag: "Max FPS", color: "hsl(5 100% 55%)", desc: "RTX 4090 · Ryzen 9 7950X · 64GB DDR5", idx: 3 },
          ].map((preset) => (
            <div
              key={preset.label}
              onClick={() => setActivePreset(activePreset === preset.idx ? null : preset.idx)}
              className="p-3 border cursor-pointer transition-all hover:scale-[1.01] relative"
              style={{
                clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))",
                borderColor: activePreset === preset.idx ? `${preset.color}60` : `${preset.color}25`,
                background: activePreset === preset.idx ? `${preset.color}12` : `${preset.color}06`,
                boxShadow: activePreset === preset.idx ? `0 0 12px ${preset.color}20` : "none",
              }}
            >
              {activePreset === preset.idx && (
                <div className="absolute top-1.5 right-1.5 w-3 h-3 rounded-full flex items-center justify-center" style={{ background: preset.color }}>
                  <svg viewBox="0 0 8 8" className="w-2 h-2"><polyline points="1,4 3,6 7,2" stroke="black" strokeWidth="1.5" fill="none"/></svg>
                </div>
              )}
              <div className="text-[8px] font-mono font-black px-1 py-0.5 mb-1.5 w-fit"
                style={{ background: `${preset.color}18`, color: preset.color, clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                {preset.tag}
              </div>
              <div className="font-mono font-black text-xs text-white/70">{preset.label}</div>
              <div className="font-mono font-black text-[10px] mt-0.5" style={{ color: preset.color }}>{preset.price}</div>
              <div className="text-[8px] text-white/25 mt-1 leading-relaxed">{preset.desc}</div>
            </div>
          ))}
        </div>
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
                onClick={() => { setActiveStep(idx); setActiveTab("parts"); }}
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

          {/* Step tips */}
          {BUILD_TIPS[activeStep] && (
            <div className="mt-3 p-3 border border-white/6 bg-white/2 space-y-1.5" style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
              <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest mb-1.5">/// İPUÇLARI</div>
              {BUILD_TIPS[activeStep].map((tip, i) => (
                <div key={i} className="flex items-start gap-1.5 text-[9px] font-mono text-white/30">
                  <span className="text-primary/40 shrink-0 mt-px">▸</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          )}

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

            {/* PSU recommendation */}
            {selectedCount > 0 && (
              <div className="border-t border-white/5 pt-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1 text-[9px] text-white/30">
                    <BatteryCharging className="h-3 w-3" /> Güç Tüketimi
                  </div>
                  <span className="text-[9px] font-mono font-black text-amber-400">~{estimatedWattage}W</span>
                </div>
                <div className="text-[9px] text-white/25">
                  Öneri: <span className="font-mono font-black text-primary/70">{recommendedPsu}W PSU</span>
                </div>
              </div>
            )}

            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs text-white/40">{selectedCount} / {STEPS.length} parça</div>
                <div className="font-mono font-black text-lg mt-1" style={{ color: "#00ff41", textShadow: "0 0 10px rgba(0,255,65,0.4)" }}>
                  {totalPrice.toLocaleString("tr-TR")} ₺
                </div>
              </div>
              <button
                onClick={() => { setSelections({}); setActivePreset(null); }}
                className="flex items-center gap-1 text-[9px] text-white/25 hover:text-secondary transition-colors"
              >
                <RotateCcw className="h-2.5 w-2.5" /> Sıfırla
              </button>
            </div>

            {/* Budget preset bar */}
            {activePreset !== null && (() => {
              const budgetRanges = [[15000,25000],[25000,45000],[45000,70000],[70000,200000]];
              const presetColors = ["#00d4ff","#00ff41","#f59e0b","hsl(5,100%,55%)"];
              const [lo, hi] = budgetRanges[activePreset];
              const c = presetColors[activePreset];
              const pct = Math.min(100, (totalPrice / hi) * 100);
              const overBudget = totalPrice > hi;
              return (
                <div className="border-t border-white/5 pt-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="text-[8px] font-mono text-white/25">Bütçe Kullanımı</div>
                    <div className="text-[8px] font-mono" style={{ color: overBudget ? "#ef4444" : c }}>
                      {overBudget ? "⚠ Bütçe Aşıldı" : `${Math.round(pct)}% dolu`}
                    </div>
                  </div>
                  <div className="h-1.5 bg-white/6 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: overBudget ? "#ef4444" : c }} />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[7px] font-mono text-white/15">{(lo/1000).toFixed(0)}K ₺</span>
                    <span className="text-[7px] font-mono text-white/15">{hi >= 200000 ? "70K+ ₺" : `${(hi/1000).toFixed(0)}K ₺`}</span>
                  </div>
                </div>
              );
            })()}

            {compatWarnings.length > 0 && (
              <div className="flex items-start gap-2 p-2 bg-amber-500/8 border border-amber-500/20"
                style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                <AlertTriangle className="h-3 w-3 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[9px] text-amber-300/70">{compatWarnings.length} uyumluluk uyarısı</p>
              </div>
            )}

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

            {/* Export build list */}
            {selectedCount > 0 && (
              <button
                onClick={() => {
                  const lines = STEPS.map(s => {
                    const p = selections[s.id];
                    return p ? `${s.label}: ${p.name} — ${p.price.toLocaleString("tr-TR")} ₺` : `${s.label}: — (Seçilmedi)`;
                  });
                  lines.push(`\nToplam: ${totalPrice.toLocaleString("tr-TR")} ₺`);
                  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
                  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
                  a.download = "tekden-build-listesi.txt"; a.click();
                }}
                className="w-full py-2 text-[9px] font-mono font-black uppercase tracking-widest text-white/30 hover:text-primary border border-white/8 hover:border-primary/30 transition-all flex items-center justify-center gap-1.5"
                style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}
              >
                <Download className="h-3 w-3" /> Build Listesini İndir
              </button>
            )}

            {/* Budget tier indicator */}
            {totalPrice > 0 && (
              <div className="border-t border-white/5 pt-2">
                <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-1">Bütçe Segmenti</div>
                {(() => {
                  const tier = totalPrice >= 70000 ? { label: "EXTREME", color: "hsl(5 100% 55%)" }
                    : totalPrice >= 45000 ? { label: "YÜK. PERF.", color: "#f59e0b" }
                    : totalPrice >= 25000 ? { label: "ORTA", color: "#00ff41" }
                    : { label: "GİRİŞ", color: "#00d4ff" };
                  return (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1 bg-white/5 overflow-hidden" style={{ clipPath: "polygon(0 0,calc(100% - 2px) 0,100% 2px,100% 100%,2px 100%,0 calc(100% - 2px))" }}>
                        <div className="h-full transition-all duration-700" style={{
                          width: `${Math.min(100, (totalPrice / 100000) * 100)}%`,
                          background: tier.color, boxShadow: `0 0 6px ${tier.color}60`
                        }} />
                      </div>
                      <span className="text-[8px] font-mono font-black shrink-0" style={{ color: tier.color }}>{tier.label}</span>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Estimated FPS panel */}
            {buildScore >= 40 && (
              <div className="border-t border-white/5 pt-2">
                <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-2">Tahmini FPS (1080p)</div>
                <div className="space-y-1.5">
                  {[
                    { game: "Cyberpunk 2077", fps: Math.round(buildScore * 1.8) },
                    { game: "CS2", fps: Math.min(999, Math.round(buildScore * 6.5)) },
                    { game: "GTA VI", fps: Math.round(buildScore * 1.4) },
                  ].map(({ game, fps }) => {
                    const fpsColor = fps >= 144 ? "#00ff41" : fps >= 60 ? "#f59e0b" : "#ff4422";
                    return (
                      <div key={game} className="flex items-center gap-2">
                        <span className="text-[8px] font-mono text-white/25 w-24 truncate shrink-0">{game}</span>
                        <div className="flex-1 h-1 bg-white/5 overflow-hidden">
                          <div className="h-full transition-all duration-700" style={{ width: `${Math.min(100, (fps / 240) * 100)}%`, background: fpsColor }} />
                        </div>
                        <span className="text-[8px] font-mono font-black shrink-0" style={{ color: fpsColor }}>{fps}+</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Share & Print */}
            {selectedCount > 0 && (
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleShareBuild}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[9px] font-mono font-black uppercase tracking-wider transition-all hover:brightness-110"
                  style={{ background: shareCopied ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${shareCopied ? "rgba(0,255,65,0.35)" : "rgba(255,255,255,0.08)"}`, color: shareCopied ? "#00ff41" : "rgba(255,255,255,0.3)", clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  {shareCopied ? <><CheckIcon className="h-2.5 w-2.5" />Kopyalandı!</> : <><Share2 className="h-2.5 w-2.5" />Paylaş</>}
                </button>
                <button
                  onClick={handlePrintBuild}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[9px] font-mono font-black uppercase tracking-wider transition-all hover:brightness-110"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.3)", clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  <Download className="h-2.5 w-2.5" />Yazdır
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main content area */}
        <div className="col-span-9">
          <div className="border border-white/8 bg-[#090909] overflow-hidden"
            style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>

            {/* Build completion mini-bar */}
            {Object.keys(selections).length > 0 && (
              <div className="px-5 pt-3 pb-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[8px] font-mono text-white/25 uppercase tracking-widest">Build Tamamlanma</span>
                  <span className="ml-auto text-[8px] font-mono font-black" style={{ color: "#00ff41" }}>
                    {Math.round((Object.values(selections).filter(Boolean).length / STEPS.length) * 100)}%
                  </span>
                </div>
                <div className="h-0.5 bg-white/5 overflow-hidden mb-2">
                  <div className="h-full transition-all duration-500" style={{
                    width: `${Math.round((Object.values(selections).filter(Boolean).length / STEPS.length) * 100)}%`,
                    background: "linear-gradient(90deg,#00ff41,#00d4ff)"
                  }} />
                </div>
              </div>
            )}

            {/* Tab bar */}
            <div className="flex border-b border-white/6">
              {tabs.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                const isWarn = tab.id === "compat" && compatWarnings.length > 0;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className="flex items-center gap-2 px-5 py-3 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 -mb-px relative"
                    style={{
                      borderBottomColor: isActive ? (isWarn ? "#f59e0b" : "#00ff41") : "transparent",
                      color: isActive ? (isWarn ? "#f59e0b" : "#00ff41") : "rgba(255,255,255,0.3)",
                      background: isActive ? (isWarn ? "rgba(245,158,11,0.04)" : "rgba(0,255,65,0.04)") : "transparent",
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                    {tab.badge && (
                      <span className="absolute top-2 right-2 text-[8px] font-black px-1 rounded-sm"
                        style={{ background: isWarn ? "#f59e0b" : "#00ff41", color: "#000" }}>
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "parts" && (
                <motion.div key="parts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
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

                  <div className="px-5 pt-3 pb-2 border-b border-white/5">
                    <input
                      type="text"
                      placeholder={`${currentStep.label} ara...`}
                      value={partSearch}
                      onChange={e => setPartSearch(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono bg-black/40 border border-white/8 focus:border-primary/40 text-white/60 placeholder:text-white/20 outline-none transition-colors"
                      style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}
                    />
                  </div>
                  <div className="p-5 max-h-[480px] overflow-y-auto"
                    style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(0,255,65,0.2) transparent" }}>
                    <PartSelector
                      step={currentStep}
                      selected={selections[currentStep.id] ?? null}
                      onSelect={handleSelect}
                      products={partSearch ? products.filter(p => p.name.toLowerCase().includes(partSearch.toLowerCase()) || p.brand?.toLowerCase().includes(partSearch.toLowerCase())) : products}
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
                </motion.div>
              )}

              {activeTab === "benchmark" && (
                <motion.div key="bench" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="p-6 min-h-[400px]">
                  {!selections["gpu"] ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <Gauge className="h-12 w-12 text-white/10 mb-4" />
                      <p className="text-white/30 text-sm mb-2">Performans tahminleri için ekran kartı seçin</p>
                      <button onClick={() => { setActiveStep(1); setActiveTab("parts"); }}
                        className="text-[10px] font-black uppercase tracking-wider text-primary/60 border border-primary/20 px-4 py-2 hover:bg-primary/8 transition-colors mt-2"
                        style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                        Ekran Kartı Seç
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 mb-6">
                        <Gauge className="h-4 w-4 text-primary" />
                        <h3 className="font-mono font-black text-sm tracking-widest text-primary">
                          {selections["gpu"]!.name} — TAHMİNİ FPS
                        </h3>
                      </div>

                      {/* Resolution tabs */}
                      <div className="grid grid-cols-3 gap-3 mb-6">
                        {(["1080p", "1440p", "4K"] as const).map((res, ri) => (
                          <div key={res} className="p-3 border border-white/8 bg-[#0d0d0d] text-center"
                            style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                            <div className="text-[9px] font-mono text-white/30 uppercase mb-1">{res}</div>
                            <div className="font-mono font-black text-lg" style={{ color: fpsColor(ri === 0 ? benchmarks[0]?.fps1080 : ri === 1 ? benchmarks[0]?.fps1440 : benchmarks[0]?.fps4k) }}>
                              {ri === 0 ? benchmarks[0]?.fps1080 : ri === 1 ? benchmarks[0]?.fps1440 : benchmarks[0]?.fps4k}
                              <span className="text-[10px] text-white/30 ml-1">fps</span>
                            </div>
                            <div className="text-[8px] text-white/20 mt-0.5">Cyberpunk 2077</div>
                          </div>
                        ))}
                      </div>

                      {/* Game benchmarks table */}
                      <div className="border border-white/8 overflow-hidden"
                        style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                        <div className="grid grid-cols-4 px-4 py-2 bg-white/3 border-b border-white/6 text-[9px] font-mono text-white/25 uppercase tracking-widest">
                          <span>Oyun</span><span className="text-center">1080p</span><span className="text-center">1440p</span><span className="text-center">4K</span>
                        </div>
                        {benchmarks.map((b, i) => (
                          <div key={b.game} className={`grid grid-cols-4 px-4 py-3 border-b border-white/4 last:border-0 ${i % 2 === 0 ? "bg-white/1" : ""}`}>
                            <span className="text-xs text-white/50 font-bold" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{b.game}</span>
                            {([b.fps1080, b.fps1440, b.fps4k] as const).map((fps, fi) => (
                              <div key={fi} className="text-center">
                                <span className="font-mono font-black text-sm" style={{ color: fpsColor(fps) }}>{fps}</span>
                                <div className="h-0.5 bg-white/5 mt-1 mx-2">
                                  <div className="h-full transition-all" style={{ width: `${Math.min(100, fps / 2)}%`, background: fpsColor(fps) }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-4 text-[9px] font-mono text-white/20 mt-3">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary inline-block" /> 144+ FPS (Ultra</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> 60+ FPS (Akıcı</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> 60 FPS altı</span>
                      </div>
                      <p className="text-[9px] text-white/15">* Tahmini değerler. Ultra ayarlar, DLSS/FSR kapalı.</p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === "compat" && (
                <motion.div key="compat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="p-6 min-h-[400px]">
                  <div className="flex items-center gap-3 mb-6">
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                    <h3 className="font-mono font-black text-sm tracking-widest text-white/70">UYUMLULUK KONTROLÜ</h3>
                  </div>

                  {compatWarnings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <CheckCircle2 className="h-12 w-12 text-primary mb-4" style={{ filter: "drop-shadow(0 0 10px rgba(0,255,65,0.4))" }} />
                      <p className="font-mono font-black text-primary mb-1">Uyumluluk Sorunsuz!</p>
                      <p className="text-white/30 text-sm">Seçili parçalar birbirleriyle uyumludur.</p>
                      {Object.keys(selections).length >= 4 && (
                        <div className="mt-4 flex items-center gap-2 px-4 py-2 border border-primary/20 bg-primary/8 text-[9px] font-mono text-primary/70"
                          style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                          ✓ Build'iniz oyunlar için hazır. Sepete ekleyebilirsiniz.
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {compatWarnings.map((w, i) => (
                        <motion.div key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="p-4 border border-amber-500/25 bg-amber-500/5"
                          style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                          <p className="text-sm text-amber-300/80">{w}</p>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Checklist */}
                  <div className="mt-6 space-y-2">
                    <div className="text-[9px] font-mono text-white/20 uppercase tracking-widest mb-3">Parça Durumu</div>
                    {STEPS.map(step => {
                      const sel = selections[step.id];
                      return (
                        <div key={step.id} className="flex items-center gap-3 text-xs">
                          <div className="w-4 h-4 flex items-center justify-center shrink-0">
                            {sel
                              ? <CheckCircle2 className="h-4 w-4 text-primary" />
                              : <div className="w-3 h-3 border border-white/15 rounded-full" />
                            }
                          </div>
                          <span style={{ color: sel ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.25)" }}>{step.label}</span>
                          {sel && <span className="text-white/25 text-[9px] truncate max-w-[200px]">{sel.name}</span>}
                          {!sel && step.required && <span className="text-[8px] font-black text-secondary/60 uppercase">Zorunlu</span>}
                        </div>
                      );
                    })}
                  </div>

                  {/* Thermal */}
                  {selectedCount > 0 && (
                    <div className="mt-6 p-4 border border-white/8 bg-[#0d0d0d]"
                      style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                      <div className="flex items-center gap-2 mb-3">
                        <Thermometer className="h-3.5 w-3.5 text-orange-400" />
                        <span className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest">Isı Analizi</span>
                        <div className="ml-auto flex items-center gap-1.5 text-[8px] font-mono">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: estimatedWattage < 400 ? "#00ff41" : estimatedWattage < 600 ? "#f59e0b" : "#ef4444" }} />
                          <span className="text-white/20">{estimatedWattage < 400 ? "Soğutma normal" : estimatedWattage < 600 ? "İyi soğutma gerekli" : "Yüksek ısı üretimi"}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {STEPS.filter(s => selections[s.id]).map(s => (
                          <div key={s.id} className="flex items-center gap-3">
                            <span className="text-[9px] text-white/30 w-20 shrink-0">{s.label}</span>
                            <div className="flex-1 h-1 bg-white/5">
                              <div className="h-full" style={{
                                width: `${Math.min(100, (s.wattage / 250) * 100)}%`,
                                background: s.wattage > 150 ? "#ff4400" : s.wattage > 80 ? "#ffaa00" : "#00ff41",
                              }} />
                            </div>
                            <span className="text-[9px] font-mono text-white/30 w-10 text-right">{s.wattage}W</span>
                          </div>
                        ))}
                        <div className="flex justify-between pt-2 border-t border-white/5">
                          <span className="text-[9px] font-mono text-white/25">Toplam</span>
                          <span className="text-[9px] font-mono font-black text-amber-400">~{estimatedWattage}W → {recommendedPsu}W PSU önerilir</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Performance Radar Chart */}
                  {selectedCount >= 2 && (() => {
                    const gpuPrice = selections["gpu"]?.price ?? 0;
                    const cpuPrice = selections["cpu"]?.price ?? 0;
                    const fps1440 = Math.min(100, Math.round((gpuPrice / 40000) * 100));
                    const fps4k = Math.min(100, Math.round((gpuPrice / 65000) * 100));
                    const multiTask = Math.min(100, Math.round((cpuPrice / 30000) * 100));
                    const costEff = Math.max(10, 100 - Math.round((totalPrice / 200000) * 100));
                    const thermal = selections["cool"] ? 85 : Math.max(20, 70 - Math.round(estimatedWattage / 20));
                    const radarData = [
                      { subject: "FPS 1440p", A: fps1440, fullMark: 100 },
                      { subject: "FPS 4K", A: fps4k, fullMark: 100 },
                      { subject: "Çok Görevli", A: multiTask, fullMark: 100 },
                      { subject: "Maliyet", A: costEff, fullMark: 100 },
                      { subject: "Isı Yönetimi", A: thermal, fullMark: 100 },
                    ];
                    const overall = Math.round((fps1440 + fps4k + multiTask + costEff + thermal) / 5);
                    return (
                      <div className="mt-6 p-4 border border-primary/20 bg-[#030a03]"
                        style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                        <div className="flex items-center gap-2 mb-2">
                          <Activity className="h-3.5 w-3.5 text-primary/70" />
                          <span className="text-[9px] font-mono font-black text-primary/60 uppercase tracking-widest">Performans Skoru</span>
                          <div className="ml-auto flex items-baseline gap-1">
                            <span className="font-mono font-black text-xl" style={{ color: overall >= 70 ? "#00ff41" : overall >= 40 ? "#f59e0b" : "#ef4444" }}>{overall}</span>
                            <span className="text-[8px] text-white/20 font-mono">/ 100</span>
                          </div>
                        </div>
                        <ResponsiveContainer width="100%" height={160}>
                          <RadarChart data={radarData} margin={{ top: 4, right: 20, bottom: 4, left: 20 }}>
                            <PolarGrid stroke="rgba(255,255,255,0.06)" />
                            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 7, fill: "rgba(255,255,255,0.3)", fontFamily: "monospace" }} />
                            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar name="Sistem" dataKey="A" stroke="#00ff41" fill="#00ff41" fillOpacity={0.12} strokeWidth={1.5} dot={{ fill: "#00ff41", r: 2 }} />
                          </RadarChart>
                        </ResponsiveContainer>
                        <div className="grid grid-cols-5 gap-1 mt-1">
                          {radarData.map(d => (
                            <div key={d.subject} className="text-center">
                              <div className="text-[6px] font-mono text-white/20 truncate">{d.subject}</div>
                              <div className="text-[8px] font-mono font-black" style={{ color: d.A >= 70 ? "#00ff41" : d.A >= 40 ? "#f59e0b" : "#ef4444" }}>{d.A}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
