import { Package, Clock, Truck, Check, X, RefreshCcw } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";

const STATUS_MAP: Record<OrderStatus, { label: string; color: string; icon: typeof Package }> = {
  pending:    { label: "Beklemede", color: "#fbbf24", icon: Clock },
  processing: { label: "Hazırlanıyor", color: "#00c8ff", icon: Package },
  shipped:    { label: "Kargoda", color: "#a78bfa", icon: Truck },
  delivered:  { label: "Teslim Edildi", color: "#00ff41", icon: Check },
  cancelled:  { label: "İptal Edildi", color: "#ef4444", icon: X },
  refunded:   { label: "İade Edildi", color: "#f97316", icon: RefreshCcw },
};

interface Props {
  status: OrderStatus;
  size?: "sm" | "md";
}

export function OrderStatusBadge({ status, size = "md" }: Props) {
  const cfg = STATUS_MAP[status] ?? STATUS_MAP.pending;
  const Icon = cfg.icon;
  const isSm = size === "sm";

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1"
      style={{
        clipPath: clip(isSm ? 3 : 5),
        background: `${cfg.color}12`,
        border: `1px solid ${cfg.color}30`,
      }}>
      <Icon className={isSm ? "h-2.5 w-2.5" : "h-3 w-3"} style={{ color: cfg.color }} />
      <span className={`font-mono font-black uppercase tracking-widest ${isSm ? "text-[6px]" : "text-[7px]"}`} style={{ color: cfg.color }}>
        {cfg.label}
      </span>
    </div>
  );
}
