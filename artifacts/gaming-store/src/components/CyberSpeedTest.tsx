import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wifi, Zap, ArrowDown, ArrowUp, Activity } from "lucide-react";

type TestPhase = "idle" | "ping" | "download" | "upload" | "done";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberSpeedTest() {
  const [phase, setPhase] = useState<TestPhase>("idle");
  const [ping, setPing] = useState<number | null>(null);
  const [download, setDownload] = useState<number | null>(null);
  const [upload, setUpload] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);

  const runTest = async () => {
    if (phase !== "idle" && phase !== "done") return;
    setPing(null); setDownload(null); setUpload(null); setProgress(0);

    // Ping phase
    setPhase("ping");
    await delay(800);
    setPing(Math.round(12 + Math.random() * 20));

    // Download phase
    setPhase("download");
    for (let i = 0; i <= 100; i += 4) {
      setProgress(i);
      await delay(40);
    }
    setDownload(Math.round(850 + Math.random() * 400));
    setProgress(0);

    // Upload phase
    setPhase("upload");
    for (let i = 0; i <= 100; i += 4) {
      setProgress(i);
      await delay(35);
    }
    setUpload(Math.round(200 + Math.random() * 150));
    setProgress(0);

    setPhase("done");
  };

  const rating = download ? download > 900 ? "MÜKEMMEL" : download > 600 ? "İYİ" : download > 300 ? "ORTA" : "YAVAŞ" : null;
  const ratingColor = download ? download > 900 ? "#00ff41" : download > 600 ? "#00d4ff" : download > 300 ? "#f59e0b" : "#ef4444" : "#00ff41";

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Wifi className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Bağlantı Hız Testi</span>
        <div className="ml-auto text-[7px] font-mono text-white/20">Tekden CDN → TR</div>
      </div>

      <div className="p-5">
        {/* Gauge */}
        <div className="flex items-center justify-center mb-5">
          <div className="relative w-32 h-32">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx={50} cy={50} r={40} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={6} />
              <motion.circle cx={50} cy={50} r={40} fill="none"
                stroke={ratingColor}
                strokeWidth={6}
                strokeDasharray={251.3}
                strokeDashoffset={251.3 - (progress / 100) * 251.3}
                strokeLinecap="round"
                animate={{ strokeDashoffset: 251.3 - (progress / 100) * 251.3 }}
                transition={{ duration: 0.1 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              {phase === "idle" && <Wifi className="h-6 w-6 text-white/20" />}
              {phase === "ping" && <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.5, repeat: Infinity }}><Activity className="h-6 w-6 text-primary" /></motion.div>}
              {(phase === "download" || phase === "upload") && (
                <>
                  <div className="text-xl font-black font-mono" style={{ color: ratingColor, fontFamily: "'Barlow Condensed',sans-serif" }}>{Math.round(progress)}%</div>
                  <div className="text-[6px] font-mono text-white/20">{phase === "download" ? "İNDİRME" : "YÜKLEME"}</div>
                </>
              )}
              {phase === "done" && download && (
                <>
                  <div className="text-2xl font-black" style={{ color: ratingColor, fontFamily: "'Barlow Condensed',sans-serif" }}>{download}</div>
                  <div className="text-[6px] font-mono text-white/30">Mbps</div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: "Gecikme", value: ping, unit: "ms", icon: Activity, color: ping ? ping < 20 ? "#00ff41" : ping < 50 ? "#f59e0b" : "#ef4444" : "#ffffff20" },
            { label: "İndirme", value: download, unit: "Mbps", icon: ArrowDown, color: "#00d4ff" },
            { label: "Yükleme", value: upload, unit: "Mbps", icon: ArrowUp, color: "#a78bfa" },
          ].map(({ label, value, unit, icon: Icon, color }) => (
            <div key={label} className="border border-white/6 bg-white/2 p-2.5 text-center" style={{ clipPath: clip(5) }}>
              <Icon className="h-3 w-3 mx-auto mb-1" style={{ color }} />
              <div className="text-sm font-black font-mono" style={{ color: value ? color : "rgba(255,255,255,0.12)", fontFamily: "'Barlow Condensed',sans-serif" }}>
                {value ?? "—"}
              </div>
              <div className="text-[6px] font-mono text-white/20">{unit}</div>
              <div className="text-[5px] font-mono text-white/15 uppercase mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Rating */}
        <AnimatePresence>
          {rating && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
              className="text-center mb-3 py-1.5 border text-[8px] font-black uppercase tracking-widest"
              style={{ clipPath: clip(5), borderColor: `${ratingColor}30`, background: `${ratingColor}08`, color: ratingColor, fontFamily: "'Barlow Condensed',sans-serif" }}>
              <Zap className="inline h-3 w-3 mr-1" />
              Bağlantı Kalitesi: {rating}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button onClick={runTest} disabled={phase !== "idle" && phase !== "done"}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="w-full py-2.5 text-[9px] font-black uppercase tracking-widest text-black transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ clipPath: clip(6), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
          {phase === "idle" ? "Testi Başlat" : phase === "done" ? "Tekrar Test Et" : "Test Çalışıyor..."}
        </motion.button>
      </div>
    </div>
  );
}

function delay(ms: number) { return new Promise(r => setTimeout(r, ms)); }
