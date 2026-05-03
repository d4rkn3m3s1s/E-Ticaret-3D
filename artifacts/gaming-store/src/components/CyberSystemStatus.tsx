import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Server, CheckCircle, AlertTriangle, XCircle, RefreshCw } from "lucide-react";

type Status = "operational" | "degraded" | "down";

interface Service {
  name: string;
  status: Status;
  uptime: string;
  latency: number;
}

const SERVICES_BASE: Service[] = [
  { name: "Web Sitesi", status: "operational", uptime: "99.98%", latency: 42 },
  { name: "Ödeme API", status: "operational", uptime: "99.99%", latency: 67 },
  { name: "Stok Sistemi", status: "operational", uptime: "99.95%", latency: 31 },
  { name: "Kargo Entegrasyonu", status: "operational", uptime: "99.87%", latency: 112 },
  { name: "CDN (Resimler)", status: "operational", uptime: "100%", latency: 8 },
  { name: "E-posta Servisi", status: "degraded", uptime: "98.2%", latency: 890 },
];

const STATUS_CONFIG = {
  operational: { icon: CheckCircle, color: "#00ff41", label: "Aktif" },
  degraded: { icon: AlertTriangle, color: "#f59e0b", label: "Yavaş" },
  down: { icon: XCircle, color: "#ef4444", label: "Kapalı" },
};

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberSystemStatus() {
  const [services, setServices] = useState(SERVICES_BASE);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const refresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1000));
    setServices(SERVICES_BASE.map(s => ({
      ...s,
      latency: s.latency + Math.round((Math.random() - 0.5) * 20),
    })));
    setLastUpdated(new Date());
    setRefreshing(false);
  };

  const operationalCount = services.filter(s => s.status === "operational").length;
  const overallStatus: Status = services.every(s => s.status === "operational") ? "operational"
    : services.some(s => s.status === "down") ? "down" : "degraded";
  const overall = STATUS_CONFIG[overallStatus];
  const OIcon = overall.icon;

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Server className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Sistem Durumu</span>
        </div>
        <button onClick={refresh} disabled={refreshing}
          className="text-white/15 hover:text-white/50 transition-colors disabled:opacity-40">
          <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Overall status */}
      <div className="px-4 py-3 border-b border-white/5" style={{ background: `${overall.color}06` }}>
        <div className="flex items-center gap-2">
          <OIcon className="h-4 w-4" style={{ color: overall.color }} />
          <div>
            <div className="text-[9px] font-black" style={{ color: overall.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
              {overallStatus === "operational" ? "Tüm Sistemler Normal" : overallStatus === "degraded" ? "Bazı Sistemler Yavaş" : "Sistem Kesintisi"}
            </div>
            <div className="text-[6px] font-mono text-white/20">
              {operationalCount}/{services.length} aktif · Son güncelleme: {lastUpdated.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
        </div>
      </div>

      {/* Services list */}
      <div className="divide-y divide-white/4">
        {services.map((svc, i) => {
          const cfg = STATUS_CONFIG[svc.status];
          const Icon = cfg.icon;
          const latencyColor = svc.latency < 100 ? "#00ff41" : svc.latency < 300 ? "#f59e0b" : "#ef4444";
          return (
            <motion.div key={svc.name}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 px-4 py-2">
              <Icon className="h-3 w-3 shrink-0" style={{ color: cfg.color }} />
              <span className="text-[8px] font-mono text-white/50 flex-1">{svc.name}</span>
              <span className="text-[6px] font-mono" style={{ color: latencyColor }}>{svc.latency}ms</span>
              <span className="text-[6px] font-mono text-white/15">{svc.uptime}</span>
              <span className="text-[6px] font-black border px-1.5 py-0.5 uppercase"
                style={{ color: cfg.color, borderColor: `${cfg.color}30`, background: `${cfg.color}08` }}>
                {cfg.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
