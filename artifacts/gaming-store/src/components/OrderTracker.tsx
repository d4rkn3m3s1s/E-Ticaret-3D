import { motion } from "framer-motion";
import { Package, Truck, CheckCircle, Clock, MapPin, Loader2 } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

type Status = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

interface TrackStep {
  status: Status;
  label: string;
  description: string;
  time?: string;
  icon: typeof Package;
  color: string;
}

const STEPS: TrackStep[] = [
  { status: "pending", label: "Sipariş Alındı", description: "Siparişiniz başarıyla alındı", icon: Clock, color: "#fbbf24" },
  { status: "processing", label: "Hazırlanıyor", description: "Ürününüz paketleniyor", icon: Package, color: "#00c8ff" },
  { status: "shipped", label: "Kargoya Verildi", description: "Kargoya teslim edildi", icon: Truck, color: "#a78bfa" },
  { status: "delivered", label: "Teslim Edildi", description: "Siparişiniz teslim edildi", icon: CheckCircle, color: "#00ff41" },
];

const STATUS_INDEX: Record<Status, number> = { pending: 0, processing: 1, shipped: 2, delivered: 3, cancelled: -1 };

interface Props {
  currentStatus: Status;
  orderId: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  carrier?: string;
}

export function OrderTracker({ currentStatus, orderId, trackingNumber, estimatedDelivery, carrier }: Props) {
  const currentIdx = STATUS_INDEX[currentStatus];

  if (currentStatus === "cancelled") {
    return (
      <div className="border border-red-500/20 bg-red-500/4 p-4 text-center" style={{ clipPath: clip(10) }}>
        <div className="text-[9px] font-mono font-black text-red-400 uppercase tracking-wider">İptal Edildi</div>
        <div className="text-[8px] font-mono text-white/20 mt-1">Sipariş #{orderId} iptal edildi</div>
      </div>
    );
  }

  return (
    <div className="border border-white/6 bg-[#080808] p-4 space-y-4" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest">SİPARİŞ TAKİP</div>
          <div className="font-mono font-black text-sm text-white/60 mt-0.5">#{orderId}</div>
        </div>
        {estimatedDelivery && (
          <div className="text-right">
            <div className="text-[6px] font-mono text-white/10 uppercase">Tahmini Teslimat</div>
            <div className="text-[9px] font-mono font-black text-primary/60">{estimatedDelivery}</div>
          </div>
        )}
      </div>

      {/* Steps */}
      <div className="relative">
        {/* Connector line */}
        <div className="absolute top-4 left-4 right-4 h-0.5 bg-white/4" style={{ zIndex: 0 }}>
          <motion.div className="h-full bg-primary/40"
            initial={{ width: 0 }}
            animate={{ width: `${currentIdx > 0 ? (currentIdx / (STEPS.length - 1)) * 100 : 0}%` }}
            transition={{ duration: 1, ease: "easeOut" }} />
        </div>

        <div className="relative flex justify-between" style={{ zIndex: 1 }}>
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const done = i < currentIdx;
            const active = i === currentIdx;
            return (
              <div key={step.status} className="flex flex-col items-center gap-1.5 flex-1">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: active ? [1, 1.1, 1] : 1 }}
                  transition={{ duration: 1.5, repeat: active ? Infinity : 0 }}
                  className="w-8 h-8 flex items-center justify-center border-2"
                  style={{
                    clipPath: clip(5),
                    background: done ? step.color : active ? `${step.color}15` : "rgba(255,255,255,0.03)",
                    borderColor: done || active ? step.color : "rgba(255,255,255,0.08)",
                  }}
                >
                  {active && !done
                    ? <Loader2 className="h-3.5 w-3.5 animate-spin" style={{ color: step.color }} />
                    : <Icon className="h-3.5 w-3.5" style={{ color: done ? "#000" : active ? step.color : "rgba(255,255,255,0.1)" }} />}
                </motion.div>
                <div className="text-center">
                  <div className="text-[7px] font-mono font-black leading-tight"
                    style={{ color: active ? step.color : done ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.12)" }}>
                    {step.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {trackingNumber && carrier && (
        <div className="flex items-center gap-2 px-3 py-2 border border-white/5 bg-white/1" style={{ clipPath: clip(6) }}>
          <MapPin className="h-3 w-3 text-white/15 shrink-0" />
          <span className="text-[8px] font-mono text-white/30">{carrier}: <span className="text-white/50 font-black">{trackingNumber}</span></span>
        </div>
      )}
    </div>
  );
}
