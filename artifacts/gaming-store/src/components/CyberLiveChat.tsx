import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot, User, Minimize2 } from "lucide-react";

interface Message {
  id: number;
  from: "bot" | "user";
  text: string;
  time: string;
}

const BOT_RESPONSES: Record<string, string> = {
  default: "Merhaba! Tekden Gaming'e hoş geldiniz. Size nasıl yardımcı olabilirim?",
  fiyat: "Fiyat konusunda yardımcı olabilirim! Hangi ürünün fiyatını öğrenmek istersiniz?",
  kargo: "Standart kargo 1-3 iş günü, hızlı kargo ise aynı gün teslimattır. (İstanbul ve Ankara için geçerli)",
  iade: "İade işlemi için 14 gün içinde başvurmanız gerekir. Ürünün kullanılmamış ve orijinal ambalajında olması şartıyla tam iade yapılır.",
  garanti: "Tüm ürünlerimiz resmi distribütör garantisi ile satılmaktadır. Garanti süresi üreticiye göre değişir (1-5 yıl).",
  indirim: "Flash indirimlerimizi takip etmek için e-bültenimize kayıt olabilirsiniz! Ayrıca 'Fırsatlar' sayfamızı inceleyebilirsiniz.",
  teknik: "Teknik destek için teknik@tekden.com adresine veya 0850 XXX XX XX numaralı hattımıza başvurabilirsiniz.",
};

const SUGGESTIONS = ["Kargo süresi?", "İade politikası", "Garanti bilgisi", "İndirimler"];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

let msgCounter = 1;
const now = () => new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

const INITIAL_MESSAGES: Message[] = [
  { id: msgCounter++, from: "bot", text: BOT_RESPONSES.default, time: now() },
];

export function CyberLiveChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: msgCounter++, from: "user", text, time: now() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    await new Promise(r => setTimeout(r, 800 + Math.random() * 600));

    const key = Object.keys(BOT_RESPONSES).find(k => text.toLowerCase().includes(k)) ?? "default";
    const botMsg: Message = { id: msgCounter++, from: "bot", text: BOT_RESPONSES[key], time: now() };
    setMessages(prev => [...prev, botMsg]);
    setTyping(false);
  };

  return (
    <div className="fixed bottom-24 right-4 z-50">
      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="absolute bottom-14 right-0 w-80 border border-white/10 bg-[#070707] shadow-2xl overflow-hidden mb-2"
            style={{ clipPath: clip(12) }}>

            {/* Header */}
            <div className="h-0.5 bg-gradient-to-r from-primary/60 to-transparent" />
            <div className="flex items-center gap-2.5 px-3 py-2.5 border-b border-white/5 bg-black/40">
              <div className="relative">
                <Bot className="h-5 w-5 text-primary" />
                <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-primary border border-[#070707]" />
              </div>
              <div className="flex-1">
                <div className="text-[9px] font-black text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Tekden AI Asistan</div>
                <div className="text-[6px] font-mono text-primary/60">● Çevrimiçi · 7/24 aktif</div>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/15 hover:text-white/50 transition-colors">
                <Minimize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Messages */}
            <div className="h-64 overflow-y-auto p-3 space-y-3 scrollbar-none">
              {messages.map(msg => (
                <motion.div key={msg.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.from === "user" ? "flex-row-reverse" : ""}`}>
                  <div className="w-6 h-6 flex items-center justify-center border shrink-0"
                    style={{ clipPath: clip(3), borderColor: msg.from === "bot" ? "rgba(0,255,65,0.25)" : "rgba(255,255,255,0.08)", background: msg.from === "bot" ? "rgba(0,255,65,0.06)" : "rgba(255,255,255,0.03)" }}>
                    {msg.from === "bot" ? <Bot className="h-3 w-3 text-primary" /> : <User className="h-3 w-3 text-white/30" />}
                  </div>
                  <div className="max-w-[80%]">
                    <div className="px-2.5 py-1.5 text-[8px] font-mono leading-relaxed"
                      style={{ clipPath: clip(5), background: msg.from === "bot" ? "rgba(0,255,65,0.05)" : "rgba(255,255,255,0.04)", borderLeft: msg.from === "bot" ? "1px solid rgba(0,255,65,0.2)" : "none", borderRight: msg.from === "user" ? "1px solid rgba(255,255,255,0.08)" : "none", color: "rgba(255,255,255,0.6)" }}>
                      {msg.text}
                    </div>
                    <div className="text-[5px] font-mono text-white/15 mt-0.5 px-1">{msg.time}</div>
                  </div>
                </motion.div>
              ))}

              {typing && (
                <div className="flex gap-2">
                  <div className="w-6 h-6 flex items-center justify-center border border-primary/25 bg-primary/6" style={{ clipPath: clip(3) }}>
                    <Bot className="h-3 w-3 text-primary" />
                  </div>
                  <div className="flex items-center gap-1 px-3 py-2 bg-primary/5 border-l border-primary/20" style={{ clipPath: clip(5) }}>
                    {[0, 1, 2].map(i => (
                      <motion.div key={i} className="w-1 h-1 rounded-full bg-primary/60"
                        animate={{ y: [0, -3, 0] }} transition={{ duration: 0.5, delay: i * 0.15, repeat: Infinity }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Suggestions */}
            <div className="flex gap-1.5 flex-wrap px-3 pb-2">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => sendMessage(s)}
                  className="text-[6px] font-mono border border-white/8 bg-white/2 px-2 py-0.5 text-white/30 hover:text-white/60 hover:border-white/15 transition-all"
                  style={{ clipPath: clip(3) }}>
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-2 px-3 pb-3">
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage(input)}
                placeholder="Mesajınızı yazın..."
                className="flex-1 bg-white/3 border border-white/8 px-3 py-1.5 text-[8px] font-mono text-white/60 placeholder:text-white/15 outline-none focus:border-primary/30 transition-colors"
                style={{ clipPath: clip(5) }} />
              <button onClick={() => sendMessage(input)}
                className="p-1.5 border border-primary/30 bg-primary/8 text-primary hover:bg-primary/15 transition-all"
                style={{ clipPath: clip(4) }}>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2 px-4 py-2.5 border border-primary/40 bg-primary/10 text-primary shadow-lg backdrop-blur-sm"
        style={{ clipPath: clip(8) }}>
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}><X className="h-4 w-4" /></motion.div>
            : <motion.div key="chat" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}><MessageSquare className="h-4 w-4" /></motion.div>
          }
        </AnimatePresence>
        <span className="text-[9px] font-black uppercase tracking-widest" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          {open ? "Kapat" : "Destek"}
        </span>
        {!open && (
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        )}
      </motion.button>
    </div>
  );
}
