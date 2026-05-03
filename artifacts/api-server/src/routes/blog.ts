import { Router } from "express";
import { eq, desc, and, sql } from "drizzle-orm";
import { db, blogPostsTable } from "@workspace/db";

const router = Router();

// ── Seed demo blog posts ───────────────────────────────────────────────────────
(async () => {
  try {
    const ex = await db.select({ id: blogPostsTable.id }).from(blogPostsTable).limit(1);
    if (ex.length === 0) {
      await db.insert(blogPostsTable).values([
        {
          slug: "rtx-5090-inceleme",
          title: "NVIDIA GeForce RTX 5090 İnceleme: Gerçek Oyun Canavarı",
          excerpt: "RTX 5090'ın 4K performansı, ray tracing kapasitesi ve fiyat/performans oranını inceledik.",
          content: "NVIDIA'nın yeni amiral gemisi RTX 5090, oyun dünyasında çığır açıyor...\n\n## Performans Testleri\n\nCyberpunk 2077'de 4K/Ultra ayarlarla 165+ FPS alıyoruz. Ray tracing açıkken bile 120 FPS üzerinde.\n\n## Sonuç\n\nRTX 5090, paranın karşılığını veriyor.",
          category: "inceleme", tags: "nvidia,rtx5090,gpu,4k", author: "Tekden Gaming", published: true, featured: true, viewCount: 1847, readingTime: 8,
          imageUrl: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
          metaTitle: "RTX 5090 İnceleme | Tekden Gaming", metaDescription: "NVIDIA RTX 5090'ın kapsamlı incelemesi."
        },
        {
          slug: "gaming-pc-kurma-rehberi-2025",
          title: "2025 Gaming PC Kurma Rehberi — Bütçene Göre En İyi Yapılar",
          excerpt: "5.000₺'den 50.000₺'ye kadar her bütçe için optimize edilmiş oyun bilgisayarı yapılandırmaları.",
          content: "Gaming PC kurarken hangi parçaları seçmeli?\n\n## 5.000₺ Bütçe\n\nRyzen 5 7600 + RX 7600 kombinasyonu 1080p'de harika performans sunar.\n\n## 15.000₺ Bütçe\n\nRyzen 7 7700X + RTX 4070 Super ile 1440p oyun keyfi yaşayın.",
          category: "rehber", tags: "gaming-pc,kurulum,rehber", author: "Tekden Gaming", published: true, viewCount: 3241, readingTime: 12,
          imageUrl: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
        },
        {
          slug: "amd-vs-intel-2025",
          title: "AMD vs Intel 2025: Hangisi Daha İyi?",
          excerpt: "Ryzen 9 9950X ile Core Ultra 9 285K karşı karşıya. Kim kazanıyor?",
          content: "AMD ve Intel arasındaki savaş 2025'te yeni bir boyut kazandı...\n\n## Oyun Performansı\n\nIntel hâlâ oyun framerate'inde küçük bir avantaj tutuyor.\n\n## Çok Çekirdekli İş Yükü\n\nAMD'nin X3D teknolojisi burada öne çıkıyor.",
          category: "karsilastirma", tags: "amd,intel,karsilastirma,cpu", author: "Tekden Gaming", published: true, viewCount: 2105, readingTime: 10,
          imageUrl: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=800&q=80",
        },
        {
          slug: "ddr5-ram-rehberi",
          title: "DDR5 RAM Rehberi: Frekans ve Zamanlama Seçimi",
          excerpt: "DDR5 6000 MT/s mı, 7200 MT/s mı? Aradaki fark ne kadar önemli?",
          content: "DDR5 bellekler artık DDR4'ün yerini aldı...\n\n## Frekans Önemli mi?\n\nRyzen platformlarında DDR5-6000 CL30 altın standart olarak kabul ediliyor.",
          category: "rehber", tags: "ram,ddr5,bellek", author: "Tekden Gaming", published: true, viewCount: 987, readingTime: 6,
          imageUrl: "https://images.unsplash.com/photo-1562976540-1502c2145851?w=800&q=80",
        },
        {
          slug: "monitor-alim-rehberi-2025",
          title: "Oyun Monitörü Alım Rehberi 2025",
          excerpt: "1080p/144Hz'den 4K/240Hz'e kadar her bütçe için en iyi monitör önerileri.",
          content: "Doğru monitör seçimi oyun deneyimini doğrudan etkiler...\n\n## 1080p Oyuncular İçin\n\n165Hz ve üzeri refresh rate ile rekabetçi oyunlarda avantaj sağlarsınız.",
          category: "rehber", tags: "monitor,oyun,rehber", author: "Tekden Gaming", published: false, viewCount: 0, readingTime: 9,
          imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a573d5f5dc?w=800&q=80",
        },
      ] as any[]);
    }
  } catch {}
})();

// ── GET /admin/blog ────────────────────────────────────────────────────────────
router.get("/admin/blog", async (_req, res): Promise<void> => {
  const posts = await db.select().from(blogPostsTable).orderBy(desc(blogPostsTable.createdAt));
  res.json(posts);
});

// ── POST /admin/blog ───────────────────────────────────────────────────────────
router.post("/admin/blog", async (req, res): Promise<void> => {
  const { slug, title, excerpt, content, category, tags, author, imageUrl, published, featured, readingTime, metaTitle, metaDescription } = req.body;
  const [post] = await db.insert(blogPostsTable).values({ slug, title, excerpt, content, category, tags, author, imageUrl, published: !!published, featured: !!featured, readingTime: parseInt(readingTime) || 5, metaTitle, metaDescription }).returning();
  res.json(post);
});

// ── PATCH /admin/blog/:id ──────────────────────────────────────────────────────
router.patch("/admin/blog/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const { published, featured, title, excerpt, content, category, tags, author, imageUrl, readingTime, metaTitle, metaDescription } = req.body;
  await db.update(blogPostsTable).set({ published, featured, title, excerpt, content, category, tags, author, imageUrl, readingTime, metaTitle, metaDescription, updatedAt: new Date() }).where(eq(blogPostsTable.id, id));
  res.json({ ok: true });
});

// ── DELETE /admin/blog/:id ─────────────────────────────────────────────────────
router.delete("/admin/blog/:id", async (req, res): Promise<void> => {
  await db.delete(blogPostsTable).where(eq(blogPostsTable.id, parseInt(req.params.id)));
  res.status(204).end();
});

// ── Public: GET /blog ──────────────────────────────────────────────────────────
router.get("/blog", async (req, res): Promise<void> => {
  const { category, featured } = req.query as any;
  let q = db.select({ id: blogPostsTable.id, slug: blogPostsTable.slug, title: blogPostsTable.title, excerpt: blogPostsTable.excerpt, category: blogPostsTable.category, tags: blogPostsTable.tags, author: blogPostsTable.author, imageUrl: blogPostsTable.imageUrl, featured: blogPostsTable.featured, viewCount: blogPostsTable.viewCount, readingTime: blogPostsTable.readingTime, createdAt: blogPostsTable.createdAt }).from(blogPostsTable)
    .where(and(eq(blogPostsTable.published, true), category ? eq(blogPostsTable.category, category) : undefined, featured === "true" ? eq(blogPostsTable.featured, true) : undefined))
    .orderBy(desc(blogPostsTable.createdAt)) as any;
  const posts = await q;
  res.json(posts);
});

// ── Public: GET /blog/:slug ────────────────────────────────────────────────────
router.get("/blog/:slug", async (req, res): Promise<void> => {
  const post = await db.select().from(blogPostsTable).where(and(eq(blogPostsTable.slug, req.params.slug), eq(blogPostsTable.published, true))).then(r => r[0] ?? null);
  if (!post) { res.status(404).json({ error: "Bulunamadı" }); return; }
  await db.update(blogPostsTable).set({ viewCount: sql`${blogPostsTable.viewCount} + 1` }).where(eq(blogPostsTable.id, post.id));
  res.json(post);
});

export default router;
