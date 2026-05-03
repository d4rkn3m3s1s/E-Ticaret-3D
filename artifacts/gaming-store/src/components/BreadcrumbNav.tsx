import { motion } from "framer-motion";
import { Link } from "wouter";
import { ChevronRight, Home } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Crumb {
  label: string;
  href?: string;
}

interface Props {
  crumbs: Crumb[];
  showHome?: boolean;
}

export function BreadcrumbNav({ crumbs, showHome = true }: Props) {
  const all = showHome ? [{ label: "Ana Sayfa", href: BASE || "/" }, ...crumbs] : crumbs;

  return (
    <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1">
      {all.map((crumb, i) => {
        const isLast = i === all.length - 1;
        return (
          <motion.div key={i} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
            className="flex items-center gap-1 shrink-0">
            {i === 0 && showHome ? (
              <Link href={crumb.href ?? "/"}>
                <div className="flex items-center gap-1 text-[8px] font-mono text-white/20 hover:text-white/40 transition-colors cursor-pointer">
                  <Home className="h-2.5 w-2.5" />
                  <span>{crumb.label}</span>
                </div>
              </Link>
            ) : isLast ? (
              <span className="text-[8px] font-mono font-black text-white/40 max-w-[160px] truncate">{crumb.label}</span>
            ) : (
              <Link href={crumb.href ?? "#"}>
                <span className="text-[8px] font-mono text-white/20 hover:text-white/40 transition-colors cursor-pointer max-w-[120px] truncate">{crumb.label}</span>
              </Link>
            )}
            {!isLast && <ChevronRight className="h-2.5 w-2.5 text-white/10 shrink-0" />}
          </motion.div>
        );
      })}
    </nav>
  );
}
