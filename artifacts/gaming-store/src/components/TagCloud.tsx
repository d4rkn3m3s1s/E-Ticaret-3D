import { motion } from "framer-motion";
import { Link } from "wouter";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Tag {
  label: string;
  count?: number;
  href?: string;
  color?: string;
}

interface Props {
  tags: Tag[];
  title?: string;
}

export function TagCloud({ tags, title }: Props) {
  const maxCount = Math.max(...tags.map(t => t.count ?? 1));

  return (
    <div className="space-y-3">
      {title && (
        <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest">{title}</div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag, i) => {
          const weight = tag.count ? (tag.count / maxCount) : 0.5;
          const size = weight > 0.8 ? "text-[10px]" : weight > 0.5 ? "text-[8px]" : "text-[7px]";
          const color = tag.color ?? "#00ff41";

          const inner = (
            <motion.div
              key={tag.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ scale: 1.05 }}
              className={`inline-flex items-center gap-1 px-2 py-1 border transition-all cursor-pointer ${size}`}
              style={{ clipPath: clip(4), borderColor: `${color}20`, background: `${color}04` }}
            >
              <span className="font-mono font-black" style={{ color: `${color}${Math.round(40 + weight * 80).toString(16)}` }}>
                {tag.label}
              </span>
              {tag.count !== undefined && (
                <span className="text-[6px] font-mono text-white/10">({tag.count})</span>
              )}
            </motion.div>
          );

          return tag.href ? (
            <Link key={tag.label} href={`${BASE}${tag.href}`}>{inner}</Link>
          ) : inner;
        })}
      </div>
    </div>
  );
}
