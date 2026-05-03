import { motion } from "framer-motion";
import { Link } from "wouter";
import { Home, ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface CyberBreadcrumbProps {
  items: BreadcrumbItem[];
}

export function CyberBreadcrumb({ items }: CyberBreadcrumbProps) {
  return (
    <nav className="flex items-center gap-1 text-[8px] font-mono text-white/25 mb-4">
      <Link href="/">
        <span className="flex items-center gap-1 hover:text-primary/60 transition-colors cursor-pointer">
          <Home className="h-2.5 w-2.5" />
          Ana Sayfa
        </span>
      </Link>
      {items.map((item, i) => (
        <motion.span key={i} className="flex items-center gap-1"
          initial={{ opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}>
          <ChevronRight className="h-2.5 w-2.5 text-white/10" />
          {item.href ? (
            <Link href={item.href}>
              <span className="hover:text-primary/60 transition-colors cursor-pointer uppercase tracking-wider">{item.label}</span>
            </Link>
          ) : (
            <span className="text-white/50 uppercase tracking-wider">{item.label}</span>
          )}
        </motion.span>
      ))}
    </nav>
  );
}
