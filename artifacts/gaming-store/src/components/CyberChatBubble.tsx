import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, X, Bot, User, Sparkles } from "lucide-react";

interface Message {
  id: number;
  role: "bot" | "user";
  text: string;
  ts: string;
}

const QUICK_REPLIES = [
  "En iyi ekran kartı hangisi?",
  "500W PSU yeter mi?",
  "Oyun bilgisayarı öner",
  "DDR4 vs DDR5 farkı?",
];

const BOT_REPLIES: Record<string, string> = {
  "En iyi ekran kartı hangisi?": "Bütçenize ve çözünürlüğünüze bağlı! 1440p için RTX 4070 Ti SUPER, 4K için RTX 4090 NVIDIA'nın şu anki zirvesi. AMD tarafında RX 7900 XTX da güçlü bir alternatif. Ne kadar bütçeniz var?",
  "500W PSU yeter mi?": "RTX 4070'e kadar çoğu setup için yeterli. RTX 4080+ için en az 750W, RTX 4090 için 850W+ öneririm. Güvenlik için 20% üst marj bırakın!",
  "Oyun bilgisayarı öner": "Bütçe ve oynadığınız oyunlara göre önerim değişir. 1440p@144Hz için: Ryzen 7 7800X3D + RTX 4070 Super + 32GB DDR5 = ~₺55K mükemmel bir setup!",
  "DDR4 vs DDR5 farkı?": "DDR5 daha hızlı (~6400 MT/s vs 3600 MT/s) ama DDR4 fiyat/performans kazananı. Yeni AM5/Intel 12th+ sistemlerde DDR5 şart, eski sistemlerde DDR4 hâlâ güçlü!",
};

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function now() { return new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }); }

export function CyberChatBubble() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "bot", text: "Merhaba! 👾 Ben Tekden AI Asistanı — donanım seçimi, fiyat karşılaştırma ve teknik sorularda yardımcıyım.", ts: now() },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(1);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) { setUnread(0); bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }
  }, [open, messages]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now(), role: "user", text: text.trim(), ts: now() };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const reply = BOT_REPLIES[text.trim()] ?? "Harika bir soru! Tekden uzman ekibimiz kısa sürede size özel yanıt verecek. İstediğiniz ürünü sepete ekleyebilir veya bize WhatsApp üzerinden ulaşabilirsiniz.";
      setMessages(m => [...m, { id: Date.now() + 1, role: "bot", text: reply, ts: now() }]);
      setTyping(false);
    }, 1200 + Math.random() * 800);
  };

  return (
    <>
      {/* Trigger */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        className="fixed bottom-24 right-4 z-[48] w-12 h-12 flex items-center justify-center border-2 border-secondary/40 bg-[#080808] shadow-lg"
        style={{ clipPath: clip(8) }}>
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}><X className="h-4 w-4 text-secondary" /></motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}>
                <MessageCircle className="h-4 w-4 text-secondary" />
                {unread > 0 && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-4 h-4 text-[7px] font-black flex items-center justify-center bg-red-500 text-white rounded-full">
                    {unread}
                  </motion.span>
                )}
              </motion.div>}
        </AnimatePresence>
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 20, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="fixed bottom-40 right-4 z-[48] w-80 border overflow-hidden shadow-2xl"
            style={{ clipPath: clip(14), borderColor: "rgba(0,212,255,0.3)", background: "#080808" }}>

            {/* Header */}
            <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/5 bg-secondary/5">
              <div className="w-6 h-6 flex items-center justify-center border border-secondary/30 bg-secondary/10" style={{ clipPath: clip(4) }}>
                <Bot className="h-3.5 w-3.5 text-secondary" />
              </div>
              <div>
                <div className="text-[9px] font-black text-secondary uppercase tracking-widest" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Tekden AI</div>
                <div className="flex items-center gap-1">
                  <div className="w-1 h-1 rounded-full bg-primary animate-pulse" />
                  <span className="text-[6px] font-mono text-white/20">Çevrimiçi — Yanıt süresi: &lt;1dk</span>
                </div>
              </div>
              <Sparkles className="h-3 w-3 text-secondary/30 ml-auto" />
            </div>

            {/* Messages */}
            <div className="h-56 overflow-y-auto p-3 space-y-2.5 scrollbar-thin scrollbar-thumb-white/10">
              {messages.map(msg => (
                <div key={msg.id} className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className="w-5 h-5 flex items-center justify-center border shrink-0"
                    style={{ clipPath: clip(4), borderColor: msg.role === "bot" ? "rgba(0,212,255,0.3)" : "rgba(0,255,65,0.3)", background: msg.role === "bot" ? "rgba(0,212,255,0.08)" : "rgba(0,255,65,0.08)" }}>
                    {msg.role === "bot" ? <Bot className="h-2.5 w-2.5 text-secondary" /> : <User className="h-2.5 w-2.5 text-primary" />}
                  </div>
                  <div className={`flex-1 ${msg.role === "user" ? "text-right" : ""}`}>
                    <div className="inline-block text-[8px] font-mono leading-relaxed px-2.5 py-1.5 border"
                      style={{ clipPath: clip(5), borderColor: msg.role === "bot" ? "rgba(0,212,255,0.15)" : "rgba(0,255,65,0.15)", background: msg.role === "bot" ? "rgba(0,212,255,0.05)" : "rgba(0,255,65,0.05)", color: msg.role === "bot" ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.7)", textAlign: "left" }}>
                      {msg.text}
                    </div>
                    <div className="text-[5px] font-mono text-white/10 mt-0.5">{msg.ts}</div>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex gap-2">
                  <div className="w-5 h-5 flex items-center justify-center border border-secondary/30 bg-secondary/08" style={{ clipPath: clip(4) }}>
                    <Bot className="h-2.5 w-2.5 text-secondary" />
                  </div>
                  <div className="border border-secondary/15 bg-secondary/5 px-3 py-2" style={{ clipPath: clip(4) }}>
                    {[0, 1, 2].map(i => (
                      <motion.span key={i} className="inline-block w-1 h-1 bg-secondary/50 rounded-full mx-0.5"
                        animate={{ y: [0, -3, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick replies */}
            <div className="px-3 pb-2 flex flex-wrap gap-1">
              {QUICK_REPLIES.slice(0, 2).map(q => (
                <button key={q} onClick={() => sendMessage(q)}
                  className="text-[6px] font-mono border border-white/8 bg-white/2 hover:border-secondary/30 hover:bg-secondary/5 px-2 py-1 transition-all"
                  style={{ clipPath: clip(4) }}>
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-2 px-3 pb-3">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage(input)}
                placeholder="Sorunuzu yazın…"
                className="flex-1 text-[8px] font-mono bg-white/3 border border-white/8 px-3 py-2 text-white/60 placeholder:text-white/15 outline-none focus:border-secondary/30 transition-colors"
                style={{ clipPath: clip(5) }} />
              <button onClick={() => sendMessage(input)}
                className="px-3 py-2 border border-secondary/30 bg-secondary/10 hover:bg-secondary/20 transition-all"
                style={{ clipPath: clip(5) }}>
                <Send className="h-3.5 w-3.5 text-secondary" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
