import { motion } from "framer-motion";
import { BarChart3, Activity, Zap, TrendingUp } from "lucide-react";
import { LiveStockTicker } from "@/components/LiveStockTicker";
import { FPSCounter } from "@/components/FPSCounter";
import { LatencyMeter } from "@/components/LatencyMeter";
import { HeatmapCalendar } from "@/components/HeatmapCalendar";
import { ShoppingMilestone } from "@/components/ShoppingMilestone";
import { CyberTerminal } from "@/components/CyberTerminal";
import { StoreAnnouncement } from "@/components/StoreAnnouncement";
import { NeuralNetworkLoader } from "@/components/NeuralNetworkLoader";
import { MemoryUsageBar } from "@/components/MemoryUsageBar";
import { TemperatureGauge } from "@/components/TemperatureGauge";
import { GamepadInputDisplay } from "@/components/GamepadInputDisplay";
import { CyberRadarChart } from "@/components/CyberRadarChart";
import { CyberSpeedTest } from "@/components/CyberSpeedTest";
import { CyberBenchmarkBar } from "@/components/CyberBenchmarkBar";
import { CyberCompareWidget } from "@/components/CyberCompareWidget";
import { CyberOrderTracker } from "@/components/CyberOrderTracker";
import { CyberHeatBar } from "@/components/CyberHeatBar";
import { CyberSystemStatus } from "@/components/CyberSystemStatus";
import { CyberTechNews } from "@/components/CyberTechNews";
import { CyberTopSellers } from "@/components/CyberTopSellers";
import { CyberCategoryMenu } from "@/components/CyberCategoryMenu";
import { CyberAnalyticsCard } from "@/components/CyberAnalyticsCard";
import { CyberPriceHistory } from "@/components/CyberPriceHistory";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function Stats() {
  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-2">/// SİSTEM DURUMU</div>
        <h1 className="font-mono font-black text-4xl md:text-5xl tracking-wider text-white mb-2">
          <span className="text-primary">PLATFORM</span> İSTATİSTİKLERİ
        </h1>
        <p className="text-white/30 text-sm">Gerçek zamanlı sistem metrikleri ve performans göstergeleri</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Performance Row */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <FPSCounter targetFPS={144} resolution="1440p" gpuName="RTX 4090" />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <LatencyMeter />
            </motion.div>
          </div>

          {/* Live Stock */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="flex items-center gap-2 mb-3">
              <Activity className="h-3.5 w-3.5 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                Canlı Stok & Fiyat Hareketleri
              </span>
            </div>
            <LiveStockTicker />
          </motion.div>

          {/* System gauges */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
            <div className="grid grid-cols-2 gap-3">
              <TemperatureGauge label="CPU" baseTemp={62} />
              <TemperatureGauge label="GPU" baseTemp={74} />
            </div>
          </motion.div>

          {/* Memory */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
            <MemoryUsageBar />
          </motion.div>

          {/* Heatmap */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <HeatmapCalendar title="Platform Sipariş Aktivitesi (26 Hafta)" color="#00ff41" />
          </motion.div>

          {/* Gamepad input */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.27 }}>
            <GamepadInputDisplay />
          </motion.div>

          {/* Tech News */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
            <CyberTechNews maxItems={4} compact />
          </motion.div>

          {/* Top Sellers */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.29 }}>
            <CyberTopSellers />
          </motion.div>

          {/* Terminal */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <CyberTerminal title="TEKDEN_SYSTEM_LOG" lines={[
              "API Server v2.1.4 başlatılıyor...",
              "PostgreSQL bağlantısı kuruldu [OK]",
              "Drizzle ORM hazır [OK]",
              "12,847 ürün cache'e yüklendi [OK]",
              "Redis session store aktif [OK]",
              "Webhook handler dinlemede: port 8080",
              "Cron job: fiyat güncellemesi 02:00",
              "Anlık aktif kullanıcı: 2,341",
              "Son 1 saatte sipariş: 47",
              "Günlük satış: ₺892,450",
              "Sistem durumu: OPTIMAL ✓",
            ]} />
          </motion.div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Analytics Card */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.09 }}>
            <CyberAnalyticsCard />
          </motion.div>

          {/* Category Menu */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.095 }}>
            <CyberCategoryMenu compact />
          </motion.div>

          {/* Announcements */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <StoreAnnouncement />
          </motion.div>

          {/* Shopping Milestone */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <ShoppingMilestone currentSpend={2350} />
          </motion.div>

          {/* Neural loader as decoration */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="border border-white/8 bg-[#060606] p-6 flex flex-col items-center gap-3" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest">/// AI Motor Aktif</div>
            <NeuralNetworkLoader size={140} color="#00ff41" label="Tahmin modeli çalışıyor..." />
            <div className="text-center space-y-1">
              {[
                { label: "Model Doğruluğu", value: "94.7%" },
                { label: "Fiyat Tahmini", value: "±%2.3" },
                { label: "Stok Tahmini", value: "±%1.8" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between gap-4 text-[7px] font-mono">
                  <span className="text-white/25">{label}</span>
                  <span className="text-primary font-black">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Radar chart */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.32 }}>
            <CyberRadarChart
              title="Platform Skor Metrikleri"
              color="#00ff41"
              stats={[
                { label: "Hız", value: 88 },
                { label: "Güven", value: 95 },
                { label: "Çeşitlilik", value: 79 },
                { label: "Fiyat", value: 91 },
                { label: "Destek", value: 84 },
                { label: "UX", value: 87 },
              ]}
            />
          </motion.div>

          {/* Speed test */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.33 }}>
            <CyberSpeedTest />
          </motion.div>

          {/* Benchmark */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.34 }}>
            <CyberBenchmarkBar />
          </motion.div>

          {/* Compare widget */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.36 }}>
            <CyberCompareWidget />
          </motion.div>

          {/* Order tracker */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.37 }}>
            <CyberOrderTracker />
          </motion.div>

          {/* Heat bar */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.38 }}>
            <CyberHeatBar title="Kategori Satış Isısı" entries={[
              { label: "Ekran Kartı", value: 847 },
              { label: "İşlemci", value: 612 },
              { label: "RAM", value: 534 },
              { label: "SSD", value: 721 },
              { label: "Monitör", value: 389 },
              { label: "Mouse", value: 456 },
            ]} />
          </motion.div>

          {/* Price History */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.385 }}>
            <CyberPriceHistory />
          </motion.div>

          {/* System status */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.39 }}>
            <CyberSystemStatus />
          </motion.div>

          {/* Radar Chart */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.41 }}>
            <CyberRadarChart
              title="Platform Performans Radarı"
              stats={[
                { label: "Hız", value: 92 },
                { label: "Güvenilirlik", value: 98 },
                { label: "Fiyat", value: 87 },
                { label: "Seçim", value: 95 },
                { label: "Destek", value: 89 },
                { label: "Teslimat", value: 94 },
              ]}
            />
          </motion.div>

          {/* Quick stats */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
            className="border border-white/8 bg-[#060606] p-4" style={{ clipPath: clip(10) }}>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-3.5 w-3.5 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                Bugün
              </span>
            </div>
            <div className="space-y-2">
              {[
                { label: "Sipariş", value: "247", trend: "+12%" },
                { label: "Ziyaretçi", value: "8,412", trend: "+5%" },
                { label: "Dönüşüm", value: "2.94%", trend: "+0.3%" },
                { label: "Ortalama Sepet", value: "₺3,620", trend: "+8%" },
              ].map(({ label, value, trend }) => (
                <div key={label} className="flex items-center justify-between border-b border-white/4 pb-1.5 last:border-0 last:pb-0">
                  <span className="text-[8px] font-mono text-white/30">{label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black font-mono text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</span>
                    <span className="text-[7px] font-mono text-primary border border-primary/20 bg-primary/8 px-1">{trend}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
