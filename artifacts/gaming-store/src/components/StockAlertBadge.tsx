import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  stock: number;
  threshold?: number;
  size?: "xs" | "sm" | "md";
}

export function StockAlertBadge({ stock, threshold = 10, size = "sm" }: Props) {
  const isSm = size === "sm";
  const isXs = size === "xs";
  const textSize = isXs ? "text-[6px]" : isSm ? "text-[7px]" : "text-[9px]";
  const iconSize = isXs ? "h-2 w-2" : isSm ? "h-2.5 w-2.5" : "h-3 w-3";
  const px = isXs ? "px-1.5 py-0.5" : isSm ? "px-2 py-1" : "px-2.5 py-1.5";

  if (stock === 0) {
    return (
      <div className={`inline-flex items-center gap-1 ${px} border`}
        style={{ clipPath: clip(isXs ? 3 : 4), borderColor: "rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.08)" }}>
        <XCircle className={`${iconSize} text-red-400 shrink-0`} />
        <span className={`font-mono font-black uppercase tracking-wider ${textSize} text-red-400`}>Tükendi</span>
      </div>
    );
  }
  if (stock <= threshold) {
    return (
      <div className={`inline-flex items-center gap-1 ${px} border`}
        style={{ clipPath: clip(isXs ? 3 : 4), borderColor: "rgba(245,158,11,0.3)", background: "rgba(245,158,11,0.08)" }}>
        <AlertTriangle className={`${iconSize} text-amber-400 shrink-0`} />
        <span className={`font-mono font-black uppercase tracking-wider ${textSize} text-amber-400`}>Son {stock} Adet</span>
      </div>
    );
  }
  return (
    <div className={`inline-flex items-center gap-1 ${px} border`}
      style={{ clipPath: clip(isXs ? 3 : 4), borderColor: "rgba(0,255,65,0.2)", background: "rgba(0,255,65,0.05)" }}>
      <CheckCircle className={`${iconSize} shrink-0`} style={{ color: "#00ff41" }} />
      <span className={`font-mono font-black uppercase tracking-wider ${textSize}`} style={{ color: "rgba(0,255,65,0.7)" }}>Stokta</span>
    </div>
  );
}
