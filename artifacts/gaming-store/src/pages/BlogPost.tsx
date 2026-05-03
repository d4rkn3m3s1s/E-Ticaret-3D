import { useState, useEffect, useRef } from "react";
import { Link, useRoute } from "wouter";
import { Eye, Clock, ChevronLeft, Calendar, Tag, BookOpen, Twitter, Link2, Check, Share2 } from "lucide-react";
import { motion } from "framer-motion";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const CAT_MAP: Record<string, { label: string; color: string }> = {
  rehber:       { label: "Rehber",        color: "#00ff41" },
  haber:        { label: "Haber",         color: "#3b82f6" },
  inceleme:     { label: "İnceleme",      color: "#f59e0b" },
  karsilastirma:{ label: "Karşılaştırma", color: "#a78bfa" },
};

function renderContent(content: string) {
  return content.split("\n\n").map((block, i) => {
    if (block.startsWith("## ")) return <h2 key={i} className="text-xl font-black font-mono text-white mt-6 mb-3 flex items-center gap-2"><span className="text-primary">///</span>{block.slice(3)}</h2>;
    if (block.startsWith("# ")) return <h1 key={i} className="text-2xl font-black font-mono text-white mt-6 mb-3">{block.slice(2)}</h1>;
    if (block.startsWith("- ")) {
      const items = block.split("\n").filter(l => l.startsWith("- "));
      return <ul key={i} className="space-y-1.5 my-3">{items.map((item, j) => <li key={j} className="flex items-start gap-2 text-white/65 text-sm"><span className="text-primary mt-1">›</span>{item.slice(2)}</li>)}</ul>;
    }
    return <p key={i} className="text-white/65 text-sm leading-relaxed">{block}</p>;
  });
}

export function BlogPost() {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug;
  const [post, setPost] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [readPct, setReadPct] = useState(0);
  const [shareCopied, setShareCopied] = useState(false);
  const articleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slug) return;
    fetch(`${BASE}/api/blog/${slug}`).then(r => r.json()).then(p => { setPost(p); return fetch(`${BASE}/api/blog`); }).then(r => r.json()).then(all => setRelated((all as any[]).filter(p => p.slug !== slug).slice(0, 3))).catch(() => {}).finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight;
      const scrolled = Math.max(0, -rect.top);
      setReadPct(Math.min(100, Math.round((scrolled / total) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const sharePost = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: post?.title, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => { setShareCopied(true); setTimeout(() => setShareCopied(false), 2000); });
    }
  };

  if (loading) return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <div className="h-8 bg-white/3 animate-pulse mb-4 w-2/3" />
      <div className="h-52 bg-white/3 animate-pulse mb-6" />
      {[1,2,3].map(i => <div key={i} className="h-4 bg-white/3 animate-pulse mb-3" />)}
    </div>
  );

  if (!post || post.error) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <BookOpen className="h-12 w-12 text-white/10 mx-auto mb-4" />
      <h2 className="font-mono font-black text-lg text-white/40">Yazı bulunamadı</h2>
      <Link href="/blog"><button className="mt-4 text-primary/60 text-sm font-mono hover:text-primary">← Bloga Dön</button></Link>
    </div>
  );

  const cfg = CAT_MAP[post.category];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-white/5">
        <div className="h-full bg-primary transition-all duration-150" style={{ width: `${readPct}%`, boxShadow: "0 0 6px rgba(0,255,65,0.6)" }} />
      </div>

      {/* Back */}
      <Link href="/blog">
        <button className="flex items-center gap-1 text-[10px] font-mono text-white/30 hover:text-primary transition-colors mb-6">
          <ChevronLeft className="h-3 w-3" /> Blog'a Dön
        </button>
      </Link>

      <motion.article ref={articleRef} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {/* Category + title */}
        <div className="mb-6">
          {cfg && <span className="text-[9px] px-2 py-0.5 font-black font-mono mb-3 inline-block" style={{ color: cfg.color, background: `${cfg.color}15`, border: `1px solid ${cfg.color}35` }}>{cfg.label}</span>}
          <h1 className="text-2xl sm:text-3xl font-black font-mono text-white leading-tight">{post.title}</h1>
          {post.excerpt && <p className="text-white/45 mt-2 text-base">{post.excerpt}</p>}
          <div className="flex flex-wrap items-center gap-4 mt-4 text-[9px] text-white/25 font-mono">
            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(post.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</span>
            <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{post.viewCount} görüntülenme</span>
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{post.readingTime} dk okuma</span>
            <span>Yazar: <span className="text-white/50">{post.author}</span></span>
          </div>
        </div>

        {/* Cover image */}
        {post.imageUrl && (
          <div className="mb-6 overflow-hidden border border-white/8" style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
            <img src={post.imageUrl} alt={post.title} className="w-full h-52 object-cover" />
          </div>
        )}

        {/* Content */}
        <div className="border-l-2 border-white/5 pl-5 space-y-4 mb-8">
          {renderContent(post.content)}
        </div>

        {/* Tags */}
        {post.tags && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.split(",").map((t: string) => (
              <Link key={t} href={`/blog?tag=${t.trim()}`}>
                <span className="flex items-center gap-1 text-[9px] font-mono px-2.5 py-1 border border-white/10 text-white/30 hover:border-primary/30 hover:text-primary/60 transition-colors cursor-pointer">
                  <Tag className="h-2.5 w-2.5" />{t.trim()}
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* Social share + reading progress */}
        <div className="flex items-center justify-between p-4 border border-white/6 bg-white/2 mb-6" style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
          <div className="flex items-center gap-3">
            <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Okuma:</div>
            <div className="w-24 h-1 bg-white/8">
              <div className="h-full bg-primary transition-all" style={{ width: `${readPct}%` }} />
            </div>
            <span className="text-[8px] font-mono text-primary/50">{readPct}%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Paylaş:</span>
            <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer"
              className="p-1.5 border border-white/10 text-white/30 hover:border-[#1da1f2]/40 hover:text-[#1da1f2] transition-colors" style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              <Twitter className="h-3 w-3" />
            </a>
            <button onClick={sharePost} className="p-1.5 border border-white/10 text-white/30 hover:border-primary/40 hover:text-primary transition-colors" style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              {shareCopied ? <Check className="h-3 w-3 text-primary" /> : <Link2 className="h-3 w-3" />}
            </button>
            <button onClick={() => { if (navigator.share) navigator.share({ title: post.title, url: window.location.href }).catch(() => {}); }}
              className="p-1.5 border border-white/10 text-white/30 hover:border-white/30 hover:text-white/60 transition-colors" style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              <Share2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Meta */}
        {post.metaDescription && (
          <div className="p-4 border border-white/6 bg-white/2 mb-8" style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
            <div className="text-[8px] text-white/20 font-mono uppercase tracking-widest mb-1">/// SEO AÇIKLAMASI</div>
            <p className="text-[10px] text-white/35 font-mono">{post.metaDescription}</p>
          </div>
        )}
      </motion.article>

      {/* Related posts */}
      {related.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// DİĞER YAZILAR</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {related.map(p => (
              <Link key={p.id} href={`/blog/${p.slug}`}>
                <div className="p-3 border border-white/8 hover:border-white/20 transition-colors cursor-pointer" style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                  <div className="font-mono font-black text-[10px] text-white/70 hover:text-primary transition-colors line-clamp-2">{p.title}</div>
                  <div className="text-[8px] text-white/25 mt-1 font-mono">{p.readingTime} dk</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
