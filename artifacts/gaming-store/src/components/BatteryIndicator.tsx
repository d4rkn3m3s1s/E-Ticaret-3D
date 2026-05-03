import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Battery, BatteryCharging, Zap } from "lucide-react";

interface BatteryIndicatorProps {
  level?: number;
  charging?: boolean;
  deviceName?: string;
  showLabel?: boolean;
}

export function BatteryIndicator({ level: initialLevel = 78, charging = false, deviceName = "Gaming Headset", showLabel = true }: BatteryIndicatorProps) {
  const [level, setLevel] = useState(initialLevel);
  const [isCharging, setIsCharging] = useState(charging);

  useEffect(() => {
    if (typeof navigator !== "undefined" && "getBattery" in navigator) {
      (navigator as Navigator & { getBattery(): Promise<{ level: number; charging: boolean }> }).getBattery().then(battery => {
        setLevel(Math.round(battery.level * 100));
        setIsCharging(battery.charging);
      }).catch(() => {});
    }
  }, []);

  const color = isCharging ? "#00ff41" : level > 50 ? "#00ff41" : level > 20 ? "#ff6b00" : "#ef4444";
  const segments = 5;
  const filledSegments = Math.round((level / 100) * segments);

  return (
    <div className="flex items-center gap-3">
      {showLabel && (
        <div className="min-w-0">
          <div className="text-[7px] font-mono text-white/20 uppercase truncate">{deviceName}</div>
        </div>
      )}
      <div className="flex items-center gap-1.5 shrink-0">
        {isCharging ? <BatteryCharging className="h-3.5 w-3.5" style={{ color }} /> : <Battery className="h-3.5 w-3.5" style={{ color }} />}
        <div className="flex gap-0.5">
          {Array.from({ length: segments }).map((_, i) => (
            <motion.div key={i}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: i < filledSegments ? 1 : 0.2 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 300 }}
              className="w-2 h-3"
              style={{
                background: i < filledSegments ? color : "rgba(255,255,255,0.08)",
                clipPath: "polygon(0 0,calc(100% - 1px) 0,100% 1px,100% 100%,1px 100%,0 calc(100% - 1px))",
                boxShadow: i < filledSegments ? `0 0 4px ${color}60` : "none",
              }} />
          ))}
        </div>
        <span className="text-[9px] font-black font-mono" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
          {level}%
        </span>
        {isCharging && <Zap className="h-2.5 w-2.5 text-primary" />}
      </div>
    </div>
  );
}
