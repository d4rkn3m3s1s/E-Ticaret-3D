import { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Loader2, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function LiveChatWidget() {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [unread, setUnread] = useState(0);
  const msgEndRef = useRef<HTMLDivElement>(null);

  const startSession = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/chat/start`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name || "Ziyaretçi", email, page: window.location.pathname }) });
      const d = await r.json();
      setSessionId(d.sessionId);
      setStarted(true);
      await loadMessages(d.sessionId);
    } catch {} finally { setLoading(false); }
  };

  const loadMessages = async (sid?: number) => {
    const id = sid ?? sessionId;
    if (!id) return;
    try {
      const msgs = await fetch(`${BASE}/api/chat/${id}/messages`).then(r => r.json());
      setMessages(msgs ?? []);
    } catch {}
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !sessionId) return;
    const msg = input; setInput("");
    const optimistic = { id: Date.now(), sender: "visitor", message: msg, createdAt: new Date() };
    setMessages(m => [...m, optimistic]);
    try {
      await fetch(`${BASE}/api/chat/${sessionId}/message`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: msg }) });
      await loadMessages();
    } catch {}
  };

  useEffect(() => {
    if (!open || !started || !sessionId) return;
    const t = setInterval(() => loadMessages(), 5000);
    return () => clearInterval(t);
  }, [open, started, sessionId]);

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (open) { setUnread(0); }
  }, [open]);

  return (
    <div className="fixed bottom-6 right-24 z-50">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.95 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="mb-3 w-72 border border-white/15 bg-[#080808] shadow-2xl overflow-hidden"
            style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))", boxShadow: "0 0 40px rgba(0,255,65,0.1), 0 20px 60px rgba(0,0,0,0.8)" }}>
            {/* Top accent */}
            <div className="h-[1px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/8" style={{ background: "rgba(0,255,65,0.04)" }}>
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
                    <MessageSquare className="h-4 w-4 text-primary" />
                  </div>
                  <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-primary border-2 border-[#080808] animate-pulse" />
                </div>
                <div>
                  <div className="font-mono font-black text-sm text-white">Tekden Destek</div>
                  <div className="text-[8px] text-primary/60 font-mono">● Çevrimiçi</div>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white transition-colors"><ChevronDown className="h-4 w-4" /></button>
            </div>

            {!started ? (
              /* Start form */
              <form onSubmit={startSession} className="p-4 space-y-3">
                <p className="text-[10px] text-white/40 font-mono">Merhaba! Size nasıl yardımcı olabiliriz?</p>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Adınız (isteğe bağlı)"
                  className="w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 font-mono"
                  style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="E-posta (isteğe bağlı)"
                  className="w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 font-mono"
                  style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }} />
                <button type="submit" disabled={loading} className="w-full py-2.5 text-[10px] font-mono font-black text-black bg-primary hover:bg-primary/90 disabled:opacity-60 transition-colors flex items-center justify-center gap-1.5"
                  style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Konuşmaya Başla"}
                </button>
              </form>
            ) : (
              <>
                {/* Messages */}
                <div className="h-52 overflow-y-auto p-3 space-y-2">
                  {messages.map((msg: any) => (
                    <div key={msg.id} className={`flex ${msg.sender === "visitor" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] px-3 py-2 text-[10px] font-mono ${msg.sender === "visitor" ? "bg-primary/10 border border-primary/20 text-primary/90" : "bg-white/5 border border-white/10 text-white/70"}`}
                        style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                        {msg.message}
                      </div>
                    </div>
                  ))}
                  <div ref={msgEndRef} />
                </div>
                {/* Input */}
                <form onSubmit={sendMessage} className="flex gap-2 p-3 border-t border-white/8">
                  <input value={input} onChange={e => setInput(e.target.value)} placeholder="Mesajınızı yazın..."
                    className="flex-1 px-3 py-1.5 text-xs bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/40 font-mono"
                    style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }} />
                  <button type="submit" disabled={!input.trim()} className="p-1.5 bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 disabled:opacity-40 transition-colors"
                    style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat button */}
      <motion.button onClick={() => setOpen(v => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        className="relative w-12 h-12 flex items-center justify-center border border-primary/50 bg-[#080808] text-primary shadow-lg"
        style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))", boxShadow: "0 0 20px rgba(0,255,65,0.2)" }}>
        <AnimatePresence mode="wait">
          {open ? <motion.div key="x" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><X className="h-5 w-5" /></motion.div>
               : <motion.div key="msg" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><MessageSquare className="h-5 w-5" /></motion.div>}
        </AnimatePresence>
        {unread > 0 && !open && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-secondary text-white text-[9px] font-black flex items-center justify-center rounded-full">{unread}</span>
        )}
      </motion.button>
    </div>
  );
}
