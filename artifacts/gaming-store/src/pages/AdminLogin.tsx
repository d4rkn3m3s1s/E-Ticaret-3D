import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Eye, EyeOff, Zap, Lock, Terminal, AlertTriangle } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export const ADMIN_TOKEN_KEY = "tg_admin_token";

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [glitch, setGlitch] = useState(false);
  const [scanLine, setScanLine] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setScanLine(prev => (prev + 1) % 100);
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError("");
    try {
      const r = await fetch(`${BASE}/api/admin/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await r.json();
      if (r.ok && data.token) {
        localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        onSuccess();
      } else {
        setAttempts(a => a + 1);
        setGlitch(true);
        setTimeout(() => setGlitch(false), 500);
        setError(data.error ?? "Giriş başarısız");
      }
    } catch {
      setError("Sunucuya bağlanılamadı");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040404] flex items-center justify-center relative overflow-hidden font-mono">
      {/* Animated grid background */}
      <div className="absolute inset-0" style={{
        backgroundImage: "linear-gradient(rgba(0,255,65,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.03) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      {/* Scan line effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute left-0 right-0 h-px opacity-20 transition-all"
          style={{ top: `${scanLine}%`, background: "linear-gradient(90deg, transparent, #00ff41, transparent)" }} />
      </div>

      {/* Corner decorations */}
      {[["top-0 left-0", "right-8 bottom-0 rotate-180"], ["top-0 right-0", "left-8 bottom-0 rotate-90"]].map((_, i) => (
        <div key={i} className="absolute top-0 left-0 w-24 h-24 opacity-20" style={{ [i === 0 ? "top" : "top"]: 0, [i === 0 ? "left" : "right"]: 0 }}>
          <div className="absolute top-0 left-0 w-12 h-px bg-primary" />
          <div className="absolute top-0 left-0 w-px h-12 bg-primary" />
        </div>
      ))}
      <div className="absolute bottom-0 right-0 w-24 h-24 opacity-20">
        <div className="absolute bottom-0 right-0 w-12 h-px bg-primary" />
        <div className="absolute bottom-0 right-0 w-px h-12 bg-primary" />
      </div>
      <div className="absolute bottom-0 left-0 w-24 h-24 opacity-20">
        <div className="absolute bottom-0 left-0 w-12 h-px bg-primary" />
        <div className="absolute bottom-0 left-0 w-px h-12 bg-primary" />
      </div>

      {/* Floating data streams */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="absolute text-[8px] text-primary/10 select-none pointer-events-none"
          style={{ left: `${10 + i * 12}%`, top: "0", animation: `fall ${3 + i * 0.7}s linear infinite`, animationDelay: `${i * 0.4}s` }}>
          {Array.from({ length: 20 }).map((_, j) => (
            <div key={j}>{Math.random() > 0.5 ? "1" : "0"}</div>
          ))}
        </div>
      ))}

      {/* Main login card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={`relative w-full max-w-md mx-4 ${glitch ? "translate-x-1" : ""} transition-transform`}
        style={{
          clipPath: "polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 24px 100%, 0 calc(100% - 24px))",
          border: "1px solid rgba(0,255,65,0.2)",
          background: "rgba(5,5,5,0.95)",
        }}>

        {/* Top accent line */}
        <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, #00ff41, transparent)" }} />

        {/* Header */}
        <div className="px-8 pt-8 pb-6 text-center border-b border-white/6">
          <div className="inline-flex p-4 mb-4 relative" style={{
            clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
            background: "rgba(0,255,65,0.06)",
            border: "1px solid rgba(0,255,65,0.2)",
          }}>
            <Shield className="h-8 w-8 text-primary" style={{ filter: "drop-shadow(0 0 8px #00ff41)" }} />
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-pulse" />
          </div>

          <div className="text-[8px] text-primary/50 uppercase tracking-[0.5em] mb-1">/// GÜVENLİ ERİŞİM</div>
          <h1 className="text-2xl font-black tracking-widest text-white">
            TEKDEN <span style={{ color: "#00ff41" }}>ADMİN</span>
          </h1>
          <p className="text-[10px] text-white/25 mt-1">Yetkisiz erişim yasaktır · Tüm girişler kayıt altındadır</p>
        </div>

        {/* Terminal info */}
        <div className="mx-8 mt-5 p-3 bg-black/60 border border-white/6 text-[9px] space-y-0.5"
          style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
          <div className="text-primary/50"><span className="text-white/20">SYS</span> TEKDEN-GAMING-ADMIN v2.4.1</div>
          <div className="text-white/20"><span className="text-white/20">IP </span> {`192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`}</div>
          <div className="text-white/20"><span className="text-white/20">SES</span> {new Date().toLocaleString("tr-TR")}</div>
          {attempts > 0 && <div className="text-red-400"><span className="text-white/20">WARN</span> {attempts} başarısız giriş denemesi</div>}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4">
          <div>
            <div className="text-[8px] text-white/30 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <Lock className="h-2.5 w-2.5" /> YÖNETİCİ ŞİFRESİ
            </div>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoFocus
                className="w-full px-4 py-3 pr-10 text-sm bg-black/60 border text-white/80 placeholder:text-white/15 outline-none transition-all"
                style={{
                  clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                  borderColor: error ? "rgba(239,68,68,0.4)" : "rgba(0,255,65,0.2)",
                  boxShadow: error ? "inset 0 0 20px rgba(239,68,68,0.05)" : "inset 0 0 20px rgba(0,255,65,0.03)",
                }}
              />
              <button type="button" onClick={() => setShowPass(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors">
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-red-400 text-[10px] p-2 border border-red-400/20 bg-red-400/5"
              style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
              <AlertTriangle className="h-3 w-3 shrink-0" />
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-3 font-black uppercase tracking-widest text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed relative overflow-hidden group"
            style={{
              clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
              background: "rgba(0,255,65,0.12)",
              border: "1px solid rgba(0,255,65,0.4)",
              color: "#00ff41",
            }}>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: "rgba(0,255,65,0.08)" }} />
            <div className="flex items-center justify-center gap-2 relative z-10">
              {loading ? (
                <>
                  <div className="w-3 h-3 border border-primary/40 border-t-primary rounded-full animate-spin" />
                  Doğrulanıyor...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  GİRİŞ YAP
                </>
              )}
            </div>
          </button>
        </form>

        {/* Footer */}
        <div className="px-8 pb-6 text-center">
          <div className="text-[8px] text-white/10">
            Varsayılan şifre: <span className="text-white/20 font-mono">tekden2024</span>
          </div>
        </div>

        {/* Bottom accent */}
        <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, #00ff41, transparent)", opacity: 0.3 }} />
      </motion.div>

      <style>{`
        @keyframes fall {
          from { transform: translateY(-100%); }
          to { transform: translateY(100vh); }
        }
      `}</style>
    </div>
  );
}
