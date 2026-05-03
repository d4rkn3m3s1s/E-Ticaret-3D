import { motion } from "framer-motion";
import { Calendar, ArrowRight, Trophy, Zap, Star } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const EVENTS = [
  {
    title: "TEKDEN CUP 2025",
    sub: "10.000₺ Ödül Havuzu",
    date: "15-17 Haziran 2025",
    color: "#00ff41",
    icon: Trophy,
    badge: "TURNİYE",
  },
  {
    title: "Donanım Günleri",
    sub: "Özel İndirimler & Demo",
    date: "22 Haziran 2025",
    color: "#00c8ff",
    icon: Zap,
    badge: "ETKINLIK",
  },
  {
    title: "Battle Royale Finali",
    sub: "Canlı Yayın + Ödüller",
    date: "30 Haziran 2025",
    color: "#a78bfa",
    icon: Star,
    badge: "CANLI",
  },
];

export function GamingEventsBanner() {
  return (
    <section className="py-8 border-t border-white/5 bg-[#060606]">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-primary/40" />
            <span className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest">/// YAKLAŞAN ETKİNLİKLER</span>
          </div>
          <Link href="/events">
            <span className="flex items-center gap-1 text-[8px] font-mono text-white/15 hover:text-primary transition-colors uppercase tracking-wider">
              Tümü <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {EVENTS.map((ev, i) => (
            <motion.div key={ev.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -3 }}
              className="relative flex items-center gap-4 p-4 border border-white/5 hover:border-opacity-30 bg-[#080808] transition-all group overflow-hidden cursor-pointer"
              style={{ clipPath: clip(10), borderColor: "rgba(255,255,255,0.05)" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${ev.color}25`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.05)"; }}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                style={{ background: `radial-gradient(ellipse at 0% 50%,${ev.color}04,transparent 60%)` }} />

              <div className="w-10 h-10 flex items-center justify-center border shrink-0 group-hover:scale-110 transition-transform"
                style={{ clipPath: clip(6), borderColor: `${ev.color}25`, background: `${ev.color}08` }}>
                <ev.icon className="h-4.5 w-4.5" style={{ color: ev.color }} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-black text-sm text-white/60 group-hover:text-white/80 transition-colors leading-tight"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {ev.title}
                  </span>
                  <span className="text-[6px] font-mono font-black px-1.5 py-0.5 shrink-0"
                    style={{ clipPath: clip(2), background: `${ev.color}15`, color: ev.color }}>
                    {ev.badge}
                  </span>
                </div>
                <div className="text-[8px] font-mono text-white/25">{ev.sub}</div>
                <div className="flex items-center gap-1 mt-1">
                  <Calendar className="h-2.5 w-2.5" style={{ color: `${ev.color}50` }} />
                  <span className="text-[7px] font-mono" style={{ color: `${ev.color}60` }}>{ev.date}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
