import { ReactNode, useRef } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

interface Props {
  children: ReactNode;
  label?: string;
  className?: string;
}

export function ScrollToSection({ children, label = "Devam Et", className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  function scrollToNext() {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    window.scrollBy({ top: rect.height, behavior: "smooth" });
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      {children}
      <motion.button
        onClick={scrollToNext}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/15 hover:text-primary/60 transition-colors"
        animate={{ y: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
      >
        <span className="text-[7px] font-mono uppercase tracking-widest">{label}</span>
        <ChevronDown className="h-4 w-4" />
      </motion.button>
    </div>
  );
}
