import { Link } from "wouter";
import { motion } from "framer-motion";
import { Home, Search, Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#050505]">
      {/* Grid bg */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(0,255,65,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }} />

      {/* Large 404 bg text */}
      <div className="absolute select-none font-mono font-black text-[28vw] leading-none text-white/[0.015] pointer-events-none"
        style={{ letterSpacing: "-0.05em" }}>
        404
      </div>

      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-secondary/5 blur-3xl pointer-events-none" />

      {/* Corner accents */}
      <div className="absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-primary/25" />
      <div className="absolute top-8 right-8 w-12 h-12 border-t-2 border-r-2 border-primary/25" />
      <div className="absolute bottom-8 left-8 w-12 h-12 border-b-2 border-l-2 border-primary/15" />
      <div className="absolute bottom-8 right-8 w-12 h-12 border-b-2 border-r-2 border-primary/15" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative text-center px-6 max-w-lg"
      >
        {/* Status code */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="h-px w-16 bg-primary/30" />
          <span className="text-[10px] font-mono font-black text-primary/50 uppercase tracking-[0.3em]">ERROR 404</span>
          <div className="h-px w-16 bg-primary/30" />
        </div>

        {/* Glitching 404 */}
        <div className="relative mb-4">
          <h1 className="font-mono font-black leading-none select-none"
            style={{
              fontSize: "clamp(5rem, 20vw, 10rem)",
              color: "#00ff41",
              textShadow: "0 0 30px rgba(0,255,65,0.4), 0 0 80px rgba(0,255,65,0.15)",
              letterSpacing: "-0.02em",
            }}>
            404
          </h1>
          {/* Scan line glitch */}
          <motion.div
            animate={{ top: ["10%", "90%", "10%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-px bg-primary/30 pointer-events-none"
          />
        </div>

        <h2 className="font-mono font-black text-xl text-white/60 mb-3 tracking-widest uppercase">
          Sayfa Bulunamadı
        </h2>
        <p className="text-sm text-white/30 leading-relaxed mb-8">
          Aradığın sayfa bu galaksiden ayrılmış olabilir. Anasayfaya dönmek veya ürünlere göz atmak için aşağıdaki butonları kullanabilirsin.
        </p>

        {/* Scan line decoration */}
        <div className="border border-primary/15 p-3 mb-8 font-mono text-[10px] text-primary/40 text-left"
          style={{ background: "rgba(0,255,65,0.02)", clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
          <span className="text-primary/60">$ </span>
          <span className="text-white/40">curl https://tekdengaming.com</span>
          <span className="text-primary/60">/unknown-path</span>
          <br />
          <span className="text-secondary/60">→ 404 Not Found: Resource does not exist</span>
        </div>

        <div className="flex items-center justify-center gap-3">
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.02 }}
              className="flex items-center gap-2 px-6 py-3 font-mono font-black text-xs uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
              style={{
                clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                boxShadow: "0 0 20px rgba(0,255,65,0.2)",
              }}>
              <Home className="h-3.5 w-3.5" /> Anasayfa
            </motion.button>
          </Link>
          <Link href="/products">
            <motion.button
              whileHover={{ scale: 1.02 }}
              className="flex items-center gap-2 px-6 py-3 font-mono font-black text-xs uppercase tracking-widest border border-primary/30 text-primary/80 hover:bg-primary/8 transition-colors"
              style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
              <Search className="h-3.5 w-3.5" /> Ürünlere Bak
            </motion.button>
          </Link>
        </div>

        {/* Bottom hint */}
        <div className="flex items-center justify-center gap-2 mt-8 text-[9px] font-mono text-white/15">
          <Zap className="h-3 w-3" />
          TEKDEN GAMING — Her Zaman Online
        </div>
      </motion.div>
    </div>
  );
}
