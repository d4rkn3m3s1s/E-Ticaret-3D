import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { MessageSquare, Send, Check, Clock, X, Loader2 } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  open:    { label: "Açık",    color: "#00ff41" },
  waiting: { label: "Bekliyor", color: "#f59e0b" },
  closed:  { label: "Kapalı", color: "#666" },
};

export function ChatTab({ toast, api }: { toast: any; api: any }) {
  const [sessions, setSessions] = useState<any[]>([]);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const msgEndRef = useRef<HTMLDivElement>(null);

  const loadSessions = async () => {
    try { const d = await api("chat/sessions"); setSessions(d ?? []); }
    catch {}
    finally { setLoading(false); }
  };

  const openSession = async (s: any) => {
    setActiveSession(s);
    const msgs = await api(`chat/${s.id}/messages`);
    setMessages(msgs ?? []);
    loadSessions();
  };

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !activeSession) return;
    setSending(true);
    try {
      const msg = await api(`chat/${activeSession.id}/reply`, { method: "POST", body: JSON.stringify({ message: reply }) });
      setMessages(m => [...m, msg]);
      setReply("");
    } catch { toast({ title: "Gönderim hatası", variant: "destructive" }); }
    finally { setSending(false); }
  };

  const closeSession = async (s: any) => {
    await api(`chat/${s.id}`, { method: "PATCH", body: JSON.stringify({ status: "closed", resolved: true }) });
    if (activeSession?.id === s.id) setActiveSession(null);
    loadSessions();
  };

  useEffect(() => { loadSessions(); const t = setInterval(loadSessions, 10000); return () => clearInterval(t); }, []);
  useEffect(() => { msgEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const unreadTotal = sessions.reduce((a, s) => a + (s.unreadCount || 0), 0);
  const openCount = sessions.filter(s => s.status === "open").length;
  const waitingCount = sessions.filter(s => s.status === "waiting").length;
  const closedCount = sessions.filter(s => s.status === "closed").length;

  return (
    <div className="space-y-4">
    {/* Session stats */}
    <div className="grid grid-cols-4 gap-3">
      {[
        { label: "Açık", value: openCount, color: "#00ff41" },
        { label: "Bekliyor", value: waitingCount, color: "#f59e0b" },
        { label: "Kapalı", value: closedCount, color: "#666" },
        { label: "Okunmamış", value: unreadTotal, color: "#ef4444" },
      ].map(s => (
        <div key={s.label} className="p-3 border border-white/6 text-center" style={{ clipPath: clip(6) }}>
          <div className="font-mono font-black text-xl" style={{ color: s.color }}>{s.value}</div>
          <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{s.label}</div>
        </div>
      ))}
    </div>
    <div className="h-[calc(100vh-280px)] min-h-[450px] flex gap-4">
      {/* Session list */}
      <div className="w-64 shrink-0 flex flex-col border border-white/8" style={{ clipPath: clip(10) }}>
        <div className="px-4 py-3 border-b border-white/8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" />
            <span className="font-mono font-black text-sm">CHAT</span>
          </div>
          {unreadTotal > 0 && <span className="px-1.5 py-0.5 text-[8px] font-black bg-secondary/20 text-secondary border border-secondary/30">{unreadTotal} yeni</span>}
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary/40" /></div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-8 text-white/20 text-[10px] font-mono">Henüz konuşma yok</div>
          ) : sessions.map(s => {
            const st = STATUS_MAP[s.status] ?? STATUS_MAP.closed;
            const isActive = activeSession?.id === s.id;
            return (
              <button key={s.id} onClick={() => openSession(s)} className={`w-full text-left px-4 py-3 border-b border-white/5 transition-colors ${isActive ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-white/2"}`}>
                <div className="flex items-start justify-between gap-1">
                  <div className="font-mono font-black text-[10px] text-white/80 truncate">{s.visitorName}</div>
                  {s.unreadCount > 0 && <span className="shrink-0 px-1 py-0.5 text-[7px] font-black bg-primary/20 text-primary">{s.unreadCount}</span>}
                </div>
                <div className="text-[8px] text-white/30 truncate mt-0.5">{s.lastMessage || "..."}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: st.color }} />
                  <span className="text-[7px] font-mono" style={{ color: st.color }}>{st.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat window */}
      <div className="flex-1 flex flex-col border border-white/8" style={{ clipPath: clip(10) }}>
        {!activeSession ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="h-12 w-12 text-white/10 mx-auto mb-3" />
              <p className="text-white/25 text-sm font-mono">Sol taraftan bir konuşma seç</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="px-5 py-3 border-b border-white/8 flex items-center justify-between shrink-0">
              <div>
                <div className="font-mono font-black text-sm">{activeSession.visitorName}</div>
                <div className="text-[8px] text-white/30">{activeSession.email || "Anonim"} · {activeSession.page}</div>
              </div>
              <button onClick={() => closeSession(activeSession)} className="flex items-center gap-1 text-[9px] font-mono text-white/40 hover:text-white border border-white/10 hover:border-white/25 px-2 py-1 transition-colors" style={{ clipPath: clip(4) }}>
                <Check className="h-3 w-3" /> Kapat
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg: any) => (
                <div key={msg.id} className={`flex ${msg.sender === "admin" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] px-3 py-2 text-[11px] font-mono ${msg.sender === "admin" ? "bg-primary/10 border border-primary/20 text-primary/90" : "bg-white/5 border border-white/10 text-white/70"}`} style={{ clipPath: clip(6) }}>
                    {msg.message}
                    <div className="text-[7px] opacity-40 mt-0.5 text-right">
                      {new Date(msg.createdAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={msgEndRef} />
            </div>

            {/* Reply input */}
            <form onSubmit={sendReply} className="p-4 border-t border-white/8 flex gap-2 shrink-0">
              <input value={reply} onChange={e => setReply(e.target.value)} placeholder="Yanıt yaz..." disabled={activeSession.status === "closed"}
                className="flex-1 px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/40 font-mono disabled:opacity-40"
                style={{ clipPath: clip(5) }} />
              <button type="submit" disabled={sending || !reply.trim() || activeSession.status === "closed"}
                className="px-3 py-2 bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 disabled:opacity-40 transition-colors" style={{ clipPath: clip(5) }}>
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
    </div>
  );
}
