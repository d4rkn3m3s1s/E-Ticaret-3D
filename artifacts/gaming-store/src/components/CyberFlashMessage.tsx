import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

type MessageType = "success" | "error" | "info" | "warning";

interface FlashMessage {
  id: number;
  type: MessageType;
  title: string;
  body?: string;
  duration?: number;
}

const CONFIG: Record<MessageType, { icon: typeof CheckCircle; color: string; bg: string }> = {
  success: { icon: CheckCircle, color: "#00ff41", bg: "rgba(0,255,65,0.06)" },
  error: { icon: AlertCircle, color: "#ef4444", bg: "rgba(239,68,68,0.06)" },
  info: { icon: Info, color: "#00d4ff", bg: "rgba(0,212,255,0.06)" },
  warning: { icon: AlertTriangle, color: "#f59e0b", bg: "rgba(245,158,11,0.06)" },
};

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

let msgId = 100;

// Global flash message store
const listeners = new Set<(msgs: FlashMessage[]) => void>();
let globalMsgs: FlashMessage[] = [];

export function showFlash(type: MessageType, title: string, body?: string, duration = 3500) {
  const msg: FlashMessage = { id: msgId++, type, title, body, duration };
  globalMsgs = [...globalMsgs, msg];
  listeners.forEach(l => l([...globalMsgs]));
  setTimeout(() => {
    globalMsgs = globalMsgs.filter(m => m.id !== msg.id);
    listeners.forEach(l => l([...globalMsgs]));
  }, duration);
}

export function CyberFlashMessage() {
  const [messages, setMessages] = useState<FlashMessage[]>([]);

  useEffect(() => {
    const listener = (msgs: FlashMessage[]) => setMessages(msgs);
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }, []);

  const dismiss = (id: number) => {
    globalMsgs = globalMsgs.filter(m => m.id !== id);
    listeners.forEach(l => l([...globalMsgs]));
  };

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] space-y-2 pointer-events-none w-full max-w-md px-4">
      <AnimatePresence>
        {messages.map(msg => {
          const cfg = CONFIG[msg.type];
          const Icon = cfg.icon;
          return (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="relative border shadow-2xl backdrop-blur-md pointer-events-auto"
              style={{ clipPath: clip(8), borderColor: `${cfg.color}25`, background: cfg.bg }}>

              <div className="h-0.5" style={{ background: `linear-gradient(90deg,${cfg.color},transparent)` }} />

              <div className="flex items-start gap-2.5 px-3 py-2.5">
                <Icon className="h-4 w-4 shrink-0 mt-0.5" style={{ color: cfg.color }} />
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] font-black text-white/80" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{msg.title}</div>
                  {msg.body && <div className="text-[7px] font-mono text-white/35 mt-0.5">{msg.body}</div>}
                </div>
                <button onClick={() => dismiss(msg.id)} className="p-0.5 text-white/15 hover:text-white/50 transition-colors shrink-0">
                  <X className="h-3 w-3" />
                </button>
              </div>

              {/* Progress bar */}
              <motion.div className="absolute bottom-0 left-0 h-px"
                style={{ background: cfg.color, transformOrigin: "left" }}
                initial={{ scaleX: 1 }} animate={{ scaleX: 0 }}
                transition={{ duration: (msg.duration ?? 3500) / 1000, ease: "linear" }} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
