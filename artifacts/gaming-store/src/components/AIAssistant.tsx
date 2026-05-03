import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, Minimize2, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Message {
  role: "user" | "ai";
  text: string;
  time: string;
}

function getTime() {
  return new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

function generateResponse(input: string): string {
  const lower = input.toLowerCase();

  // Budget detection
  const budgetMatch = lower.match(/(\d[\d.,]*)\s*(bin|k|tl|₺)/i);
  const budget = budgetMatch ? parseInt(budgetMatch[1].replace(/[.,]/g, "")) * (lower.includes("bin") || lower.includes("k") ? 1000 : 1) : null;

  // Game detection
  const isValorant = lower.includes("valorant") || lower.includes("cs") || lower.includes("rekabetçi") || lower.includes("fps");
  const isLol = lower.includes("lol") || lower.includes("league") || lower.includes("moba");
  const is4k = lower.includes("4k") || lower.includes("ultra");
  const isStreamer = lower.includes("yayın") || lower.includes("stream") || lower.includes("twitch");
  const isWorkstation = lower.includes("render") || lower.includes("3d") || lower.includes("video") || lower.includes("tasarım");

  if (lower.includes("merhaba") || lower.includes("selam") || lower.includes("hey")) {
    return "Merhaba! 👋 Ben Tekden AI Asistanı. Sana en uygun gaming sistemi yapılandırmasını bulmana yardım edebilirim.\n\nBütçeni, hangi oyunları oynadığını veya kullanım amacını söyle — anında öneride bulunayım!";
  }

  if (lower.includes("teşekkür") || lower.includes("sağol") || lower.includes("tamam")) {
    return "Rica ederim! 😊 Sistemi sepetine eklemek veya daha fazla detay almak için sayfamızdaki ürünleri inceleyebilirsin. Başka sorun olursa buradayım!";
  }

  if (budget && budget <= 15000) {
    return `${budget.toLocaleString("tr-TR")} ₺ bütçeyle harika bir başlangıç sistemi kurabilirsin! 🎮\n\n**Önerilen Yapılandırma:**\n• İşlemci: Intel Core i5-13400F\n• Ekran Kartı: RX 6700 XT\n• RAM: 16GB DDR4 3200MHz\n• SSD: 500GB NVMe\n\n1080p oyunlarda 144Hz+ FPS garantili! Valorant'ta 300+ FPS alırsın. Hazır sistem olarak da bakabilirsin — garanti ve kurulum dahil.`;
  }

  if (budget && budget >= 15001 && budget <= 30000) {
    return `${budget.toLocaleString("tr-TR")} ₺ ile rekabetçi seviyede çok güçlü bir sistem kurulur! ⚡\n\n**Önerilen Yapılandırma:**\n• İşlemci: AMD Ryzen 5 7600X\n• Ekran Kartı: RTX 4070\n• RAM: 32GB DDR5 6000MHz\n• SSD: 1TB PCIe 4.0 NVMe\n\n1440p'de 165Hz+ oyun garantili. ${isValorant ? "Valorant'ta monitörün ne olursa olsun limitini zorlar!" : "AAA oyunlarda Ultra ayarlar sorunsuz çalışır."}`;
  }

  if (budget && budget >= 30001) {
    return `${budget.toLocaleString("tr-TR")} ₺ ile amiral gemisi sistem kurulur! 🚀\n\n**Önerilen Yapılandırma:**\n• İşlemci: Intel Core i9-14900K veya Ryzen 9 7950X\n• Ekran Kartı: RTX 4090 veya RX 7900 XTX\n• RAM: 64GB DDR5 6400MHz\n• SSD: 2TB PCIe 4.0 NVMe\n\n4K Ultra'da 144Hz, ${isStreamer ? "yayın yaparken bile sıfır frame drop," : ""} gelecek 5 yıla hazır bir sistem!`;
  }

  if (isValorant || isLol) {
    return `${isValorant ? "Valorant" : "League of Legends"} için ekran kartından çok CPU önemli! 🎯\n\n**Tavsiyem:**\n• Intel Core i5-13400F veya Ryzen 5 7600X\n• RTX 4060 veya RX 7600 (bu oyunlar için yeterli)\n• 16GB DDR4/DDR5 RAM\n• 240Hz monitör çok önemli!\n\nBütçeni belirtirsen tam yapılandırma önereceğim. Ne kadar harcamayı düşünüyorsun?`;
  }

  if (is4k) {
    return `4K oyun için ciddi bir GPU gerekiyor! 🔥\n\n**4K Ultra için minimum:**\n• RTX 4080 veya RX 7900 XTX\n• Intel i7-14700K veya Ryzen 7 7800X3D\n• 32GB DDR5 RAM\n• PCIe 5.0 SSD (hız farkı inanılmaz)\n\nBütçen ne kadar? 4K için 40-50K TL arası bütçe ideal.`;
  }

  if (isStreamer) {
    return `Yayın yapacaksan hem güçlü CPU hem GPU lazım! 📺\n\n**Streamer Yapılandırması:**\n• Ryzen 9 7900X veya i9-14900K (yayın encoding için)\n• RTX 4070 Ti (NVENC encoding süper)\n• 32GB DDR5 RAM\n• Hızlı upload için iyi ağ kartı\n\nNVIDIA RTX kartlar NVENC ile yayın kalitesi çok üstün. Bütçen nedir?`;
  }

  if (isWorkstation) {
    return `Render ve 3D iş için workstation donanım seçimi farklı! 💻\n\n**Öneri:**\n• AMD Threadripper veya Intel i9\n• NVIDIA RTX A-serisi (CUDA çekirdeği önemli)\n• 64GB+ ECC RAM\n• RAID SSD depolama\n\nHangi yazılımları kullanıyorsun? (Blender, After Effects, DaVinci?)`;
  }

  if (lower.includes("hazır") || lower.includes("sistem") || lower.includes("pc")) {
    return `Hazır sistemlerimiz test edilmiş, dengeli ve garantili! ✅\n\n**Popüler Seçenekler:**\n🟢 **Başlangıç** (~15K TL) — 1080p 144Hz oyun\n🔵 **Rekabetçi** (~25K TL) — 1440p 165Hz yüksek FPS\n🟣 **Amiral Gemisi** (~50K+ TL) — 4K Ultra\n\nHazır sistem al, fişe tak oyna! Hangi seviye sana uygun?`;
  }

  if (lower.includes("rtx") || lower.includes("gpu") || lower.includes("ekran kartı")) {
    return `Ekran kartı seçimi en kritik karar! 🎮\n\n**2025 En İyi Seçimler:**\n• **RTX 4060** — 1080p kral, uygun fiyat\n• **RTX 4070** — 1440p perfect, DLSS 3 avantajı\n• **RTX 4080** — 4K capable, profesyonel\n• **RTX 4090** — Mutlak performans, 4K144Hz\n\nHangi çözünürlük ve FPS hedefliyorsun?`;
  }

  return `Anlıyorum! Sana en uygun gaming yapılandırmasını bulmak için biraz daha bilgiye ihtiyacım var 🤖\n\nLütfen şunları belirt:\n1. **Bütçen** (TL olarak)\n2. **Hangi oyunları** oynayacaksın?\n3. **Çözünürlük** hedefin (1080p / 1440p / 4K)?\n4. **Kullanım amacı** (oyun, yayın, iş?)\n\nBu bilgilerle sana saniyeler içinde mükemmel öneri yapabilirim!`;
}

export function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Merhaba! Ben Tekden AI Asistanı 🤖\n\nBütçeni ve oyun tercihlerini söyle — sana saniyeler içinde en uygun sistemi önereceğim!\n\n*Örn: \"40 bin TL bütçem var, Valorant oynuyorum\"*",
      time: getTime(),
    },
  ]);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    const userMsg: Message = { role: "user", text, time: getTime() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setTyping(true);

    const delay = 600 + Math.random() * 800;
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [
        ...m,
        { role: "ai", text: generateResponse(text), time: getTime() },
      ]);
    }, delay);
  };

  return (
    <>
      {/* Floating button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-24 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-secondary shadow-[0_0_24px_rgba(0,255,65,0.5)] flex items-center justify-center group hover:scale-110 transition-transform"
          >
            <Bot className="h-6 w-6 text-black" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-orange-500 border-2 border-background animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] max-h-[560px] flex flex-col rounded-2xl bg-card border border-border/60 shadow-2xl shadow-black/70 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary/20 to-secondary/20 border-b border-border/40 px-4 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(0,255,65,0.4)]">
                <Bot className="h-4 w-4 text-black" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-mono font-bold text-sm text-foreground">Tekden AI</p>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] text-primary">Çevrimiçi · 7/24</span>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-white/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-border/50" style={{ maxHeight: "380px" }}>
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === "ai"
                      ? "bg-gradient-to-br from-primary/30 to-secondary/30 border border-primary/40"
                      : "bg-muted border border-border"
                  }`}>
                    {msg.role === "ai" ? (
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </div>
                  <div className={`max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                    <div className={`rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === "ai"
                        ? "bg-background/80 border border-border/40 text-foreground/90 rounded-tl-sm"
                        : "bg-primary/20 border border-primary/30 text-foreground rounded-tr-sm"
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-muted-foreground px-1">{msg.time}</span>
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-primary/30 to-secondary/30 border border-primary/40">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div className="bg-background/80 border border-border/40 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick suggestions */}
            <div className="px-4 py-2 border-t border-border/30 flex gap-2 overflow-x-auto scrollbar-none">
              {["40K bütçe", "Hazır sistem", "RTX 4090", "Valorant için"].map((s) => (
                <button
                  key={s}
                  onClick={() => { setInput(s); setTimeout(() => inputRef.current?.focus(), 50); }}
                  className="shrink-0 text-[10px] font-medium px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border/40">
              <div className="flex items-center gap-2 bg-background/60 border border-border/60 rounded-xl px-3 py-2 focus-within:border-primary/50 transition-colors">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  placeholder="Bütçeni ve oyunlarını yaz..."
                  className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none"
                />
                <button
                  onClick={send}
                  disabled={!input.trim() || typing}
                  className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors shrink-0"
                >
                  <Send className="h-3.5 w-3.5 text-black" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
