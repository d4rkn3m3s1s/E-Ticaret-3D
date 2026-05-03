import { CheckCircle, XCircle, AlertCircle } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

type Status = "compatible" | "incompatible" | "partial";

interface Props {
  label: string;
  status: Status;
  reason?: string;
  size?: "xs" | "sm" | "md";
}

const CONFIG: Record<Status, { icon: typeof CheckCircle; color: string; bg: string; text: string }> = {
  compatible: { icon: CheckCircle, color: "#00ff41", bg: "rgba(0,255,65,0.08)", text: "Uyumlu" },
  incompatible: { icon: XCircle, color: "#ef4444", bg: "rgba(239,68,68,0.08)", text: "Uyumsuz" },
  partial: { icon: AlertCircle, color: "#f59e0b", bg: "rgba(245,158,11,0.08)", text: "Kısmi" },
};

export function CompatibilityBadge({ label, status, reason, size = "sm" }: Props) {
  const cfg = CONFIG[status];
  const isXs = size === "xs";
  const textSize = isXs ? "text-[6px]" : "text-[7px]";
  const iconSize = isXs ? "h-2 w-2" : "h-2.5 w-2.5";
  const px = isXs ? "px-1.5 py-0.5" : "px-2 py-1";

  return (
    <div title={reason} className={`inline-flex items-center gap-1 ${px} border cursor-default`}
      style={{ clipPath: clip(isXs ? 3 : 4), borderColor: `${cfg.color}25`, background: cfg.bg }}>
      <cfg.icon className={`${iconSize} shrink-0`} style={{ color: cfg.color }} />
      <span className={`font-mono font-black uppercase tracking-wider ${textSize}`} style={{ color: cfg.color }}>{label}</span>
      <span className={`font-mono ${textSize} opacity-50`} style={{ color: cfg.color }}>— {cfg.text}</span>
    </div>
  );
}
