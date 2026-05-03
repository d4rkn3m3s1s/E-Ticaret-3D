import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, brandPagesTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

(async () => {
  try {
    const existing = await db.select({ id: brandPagesTable.id }).from(brandPagesTable).limit(1);
    if (existing.length === 0) {
      await db.insert(brandPagesTable).values([
        { slug: "asus", name: "ASUS", coverColor: "#00b4d8", description: "Dünya lideri gaming donanım üreticisi. ROG ve TUF serisiyle oyun deneyimini zirveye taşı.", heroText: "For Those Who Dare", founded: "1989", origin: "Tayvan", featured: true, sortOrder: 1, active: true },
        { slug: "msi", name: "MSI", coverColor: "#e63946", description: "Dragon Spirit ile gaming'in sınırlarını zorlayan donanımlar. Laptop, GPU ve anakartlarda güvenilir tercih.", heroText: "The Dragon Rises", founded: "1986", origin: "Tayvan", featured: true, sortOrder: 2, active: true },
        { slug: "nvidia", name: "NVIDIA", coverColor: "#76b900", description: "GeForce RTX serisinin mucidi. Ray tracing ve DLSS teknolojileriyle gerçek zamanlı görsel mükemmellik.", heroText: "The Way It's Meant to Be Played", founded: "1993", origin: "ABD", featured: true, sortOrder: 3, active: true },
        { slug: "amd", name: "AMD", coverColor: "#ed1c24", description: "Ryzen işlemciler ve Radeon GPU'larla oyun performansını demokratikleştiriyor. Kırmızı takım!", heroText: "Together We Advance", founded: "1969", origin: "ABD", featured: true, sortOrder: 4, active: true },
        { slug: "corsair", name: "Corsair", coverColor: "#f4d03f", description: "DDR5 RAM, AIO soğutucu, klavye ve kasa alanında premium gaming ekipmanların adresi.", heroText: "Engineered for Victory", founded: "1994", origin: "ABD", featured: false, sortOrder: 5, active: true },
        { slug: "logitech", name: "Logitech G", coverColor: "#00c8ff", description: "G502, G Pro X ve diğer efsanevi periferikleriyle profesyonel esports sahnesine hâkim.", heroText: "Play Legendary", founded: "1981", origin: "İsviçre", featured: false, sortOrder: 6, active: true },
        { slug: "kingston", name: "Kingston", coverColor: "#e05c00", description: "HyperX RAM ve SSD çözümleriyle sistem performansını katlayan depolama dünya devi.", heroText: "Ask a Pro", founded: "1987", origin: "ABD", featured: false, sortOrder: 7, active: true },
        { slug: "samsung", name: "Samsung", coverColor: "#1428a0", description: "970 EVO Plus ve 990 Pro SSD'leriyle en hızlı depolama deneyimini sunan Kore devi.", heroText: "Do What You Can't", founded: "1969", origin: "Güney Kore", featured: false, sortOrder: 8, active: true },
      ]);
    }
  } catch {}
})();

router.get("/brands", async (_req, res): Promise<void> => {
  const brands = await db.select().from(brandPagesTable)
    .where(eq(brandPagesTable.active, true))
    .orderBy(brandPagesTable.sortOrder);
  res.json(brands);
});

router.get("/brands/:slug", async (req, res): Promise<void> => {
  const [brand] = await db.select().from(brandPagesTable)
    .where(eq(brandPagesTable.slug, req.params.slug));
  if (!brand) { res.status(404).json({ error: "Marka bulunamadı" }); return; }

  const products = await db.select().from(productsTable)
    .where(eq(productsTable.brand, brand.name))
    .orderBy(desc(productsTable.reviewCount));

  res.json({ brand, products });
});

export default router;
