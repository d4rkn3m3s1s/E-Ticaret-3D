import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";

interface CyberTerminalProps {
  title?: string;
  lines?: string[];
  autoType?: boolean;
}

const DEFAULT_LINES = [
  "TEKDEN_OS v2.6.1 boot sequence...",
  "Loading gaming modules... [OK]",
  "Initializing RGB controller... [OK]",
  "Connecting to TEKDEN servers... [OK]",
  "User authenticated: CYBER_PLAYER",
  "Loading product database... 12,847 items",
  "Current deals: 48 active flash sales",
  "Your wishlist: 7 items tracked",
  "Price alerts: 3 drops detected!",
  "System ready. TEKDEN GAMING online.",
];

export function CyberTerminal({ title = "TEKDEN_TERMINAL", lines = DEFAULT_LINES, autoType = true }: CyberTerminalProps) {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [currentLine, setCurrentLine] = useState(0);
  const [currentChar, setCurrentChar] = useState(0);
  const [done, setDone] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoType || done) return;
    if (currentLine >= lines.length) { setDone(true); return; }

    const line = lines[currentLine];
    if (currentChar < line.length) {
      const id = setTimeout(() => setCurrentChar(c => c + 1), 18 + Math.random() * 15);
      return () => clearTimeout(id);
    } else {
      const id = setTimeout(() => {
        setVisibleLines(v => [...v, line]);
        setCurrentLine(l => l + 1);
        setCurrentChar(0);
      }, 200 + Math.random() * 200);
      return () => clearTimeout(id);
    }
  }, [autoType, done, currentLine, currentChar, lines]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleLines, currentChar]);

  const currentTyping = !done && currentLine < lines.length ? lines[currentLine].slice(0, currentChar) : "";

  const getLineColor = (line: string) => {
    if (line.includes("[OK]")) return "#00ff41";
    if (line.includes("[ERR]")) return "#ef4444";
    if (line.includes("[WARN]")) return "#ff6b00";
    if (line.startsWith("TEKDEN") || line.includes("v2.")) return "#00d4ff";
    if (line.includes("!")) return "#ff00aa";
    return "rgba(255,255,255,0.5)";
  };

  return (
    <div className="border border-white/8 bg-[#020202] overflow-hidden font-mono"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-black/60">
        <div className="flex items-center gap-2">
          <Terminal className="h-3 w-3 text-primary" />
          <span className="text-[9px] font-black uppercase tracking-widest text-primary/60">{title}</span>
        </div>
        <div className="flex gap-1.5">
          {["bg-red-500/50", "bg-yellow-500/50", "bg-green-500/50"].map((c, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${c}`} />
          ))}
        </div>
      </div>

      {/* Terminal content */}
      <div className="p-4 min-h-[160px] max-h-48 overflow-y-auto space-y-0.5 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10"
        style={{ background: "linear-gradient(180deg,#020202,#050505)" }}>
        {/* Scanlines */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,65,0.4) 2px,rgba(0,255,65,0.4) 4px)" }} />

        {visibleLines.map((line, i) => (
          <motion.div key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.1 }}
            className="flex gap-2 text-[9px] leading-5">
            <span className="text-primary/30 shrink-0 select-none">{">"}</span>
            <span style={{ color: getLineColor(line) }}>{line}</span>
          </motion.div>
        ))}

        {/* Current typing line */}
        {!done && currentLine < lines.length && (
          <div className="flex gap-2 text-[9px] leading-5">
            <span className="text-primary/30 shrink-0">{">"}</span>
            <span style={{ color: getLineColor(lines[currentLine]) }}>
              {currentTyping}
              <motion.span
                className="inline-block w-1.5 h-3 align-middle ml-px"
                style={{ background: "#00ff41" }}
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }} />
            </span>
          </div>
        )}

        {done && (
          <div className="flex gap-2 text-[9px] leading-5">
            <span className="text-primary/50">{"$"}</span>
            <motion.span
              className="inline-block w-1.5 h-3 align-middle"
              style={{ background: "#00ff41" }}
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.7, repeat: Infinity }} />
          </div>
        )}

        <div ref={endRef} />
      </div>
    </div>
  );
}
