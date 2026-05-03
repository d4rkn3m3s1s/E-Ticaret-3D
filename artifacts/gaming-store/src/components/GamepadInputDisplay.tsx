import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gamepad2 } from "lucide-react";

interface InputEvent {
  id: number;
  button: string;
  symbol: string;
  time: number;
}

const BUTTON_COMBOS = [
  { button: "A", symbol: "🟢" },
  { button: "B", symbol: "🔴" },
  { button: "X", symbol: "🔵" },
  { button: "Y", symbol: "🟡" },
  { button: "LB", symbol: "◀" },
  { button: "RB", symbol: "▶" },
  { button: "Start", symbol: "▶️" },
  { button: "RT", symbol: "R2" },
];

let nextId = 1;

export function GamepadInputDisplay() {
  const [events, setEvents] = useState<InputEvent[]>([]);
  const [combo, setCombo] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let animId: number;
    let lastCheck = 0;
    const buttonStates = new Map<number, boolean>();

    const poll = () => {
      const gamepads = navigator.getGamepads?.() ?? [];
      const gp = Array.from(gamepads).find(g => g);

      if (gp && !connected) setConnected(true);
      if (!gp && connected) setConnected(false);

      if (gp) {
        gp.buttons.forEach((btn, i) => {
          if (btn.pressed && !buttonStates.get(i)) {
            buttonStates.set(i, true);
            const mapping = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "Sel", "Start", "L3", "R3", "Up", "Down", "Left", "Right"][i] ?? `B${i}`;
            const symbol = ["🟢", "🔴", "🔵", "🟡", "◀", "▶", "↙", "↘", "⊖", "▶️", "↗", "↘", "⬆", "⬇", "⬅", "➡"][i] ?? "●";
            const ev: InputEvent = { id: nextId++, button: mapping, symbol, time: Date.now() };
            setEvents(prev => [ev, ...prev].slice(0, 8));
            setCombo(c => [...c.slice(-4), mapping]);
          } else if (!btn.pressed) {
            buttonStates.set(i, false);
          }
        });
      }

      animId = requestAnimationFrame(poll);
    };

    animId = requestAnimationFrame(poll);

    // Demo events when no gamepad
    const demoId = setInterval(() => {
      if (connected) return;
      const btn = BUTTON_COMBOS[Math.floor(Math.random() * BUTTON_COMBOS.length)];
      const ev: InputEvent = { id: nextId++, button: btn.button, symbol: btn.symbol, time: Date.now() };
      setEvents(prev => [ev, ...prev].slice(0, 8));
      setCombo(c => [...c.slice(-4), btn.button]);
    }, 1200);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(demoId);
    };
  }, [connected]);

  return (
    <div className="border border-white/8 bg-[#060606] p-4"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-3.5 w-3.5 text-primary" />
          <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">Gamepad Girişi</span>
        </div>
        <div className="flex items-center gap-1.5">
          <motion.div className="w-1.5 h-1.5 rounded-full"
            style={{ background: connected ? "#00ff41" : "#ff6b00" }}
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1, repeat: Infinity }} />
          <span className="text-[7px] font-mono" style={{ color: connected ? "#00ff41" : "#ff6b00" }}>
            {connected ? "Bağlı" : "Demo Modu"}
          </span>
        </div>
      </div>

      {/* Combo display */}
      <div className="flex gap-1.5 mb-3 min-h-[28px] items-center flex-wrap">
        {combo.length > 0 ? combo.map((btn, i) => (
          <motion.div key={`${btn}-${i}`}
            initial={{ scale: 1.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 - i * 0.15 }}
            className="px-2 py-0.5 border border-primary/40 bg-primary/10 text-[8px] font-black font-mono text-primary"
            style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))", fontFamily: "'Barlow Condensed',sans-serif" }}>
            {btn}
          </motion.div>
        )) : (
          <span className="text-[7px] font-mono text-white/15">Kombo bekleniyor...</span>
        )}
      </div>

      {/* Input log */}
      <div className="space-y-1">
        <AnimatePresence initial={false}>
          {events.map(ev => (
            <motion.div key={ev.id}
              initial={{ opacity: 0, x: -10, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2 text-[8px] font-mono text-white/30">
              <span className="text-base leading-none">{ev.symbol}</span>
              <span className="font-black text-white/50" style={{ color: "#00ff41" }}>{ev.button}</span>
              <span className="ml-auto text-[6px]">{new Date(ev.time).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {events.length === 0 && (
          <div className="text-center py-3 text-[7px] font-mono text-white/15">Henüz giriş yok</div>
        )}
      </div>
    </div>
  );
}
