import { db, categoriesTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const GPU_IMG = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600";
const CPU_IMG = "https://images.unsplash.com/photo-1555617766-4d00d8cc5ead?w=600";
const SSD_IMG = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600";
const MOUSE_IMG = "https://images.unsplash.com/photo-1527814050087-3793815479db?w=600";
const KB_IMG = "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600";
const HS_IMG = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600";
const MON_IMG = "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600";
const PAD_IMG = "https://images.unsplash.com/photo-1527814050087-3793815479db?w=600";
const CAM_IMG = "https://images.unsplash.com/photo-1596742578443-7682ef5251cd?w=600";
const CHAIR_IMG = "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600";
const CTRL_IMG = "https://images.unsplash.com/photo-1593118247619-e2d6f056869e?w=600";

export async function extendedSeed() {
  try {
    const existing = await db.select({ id: categoriesTable.id }).from(categoriesTable).limit(1);
    if (existing.length === 0) return;

    // ─── New Categories ────────────────────────────────────────────────────────
    const slugCheck = async (slug: string) => {
      const [r] = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, slug)).limit(1);
      return r?.id ?? null;
    };

    const getOrCreate = async (slug: string, name: string, desc: string, img: string) => {
      const id = await slugCheck(slug);
      if (id) return id;
      const [cat] = await db.insert(categoriesTable).values({ name, slug, description: desc, imageUrl: img }).returning();
      return cat.id;
    };

    const mouseId  = await getOrCreate("mouse",    "Gaming Mouse",       "Profesyonel oyun mousiclerı ve kablosuz tasarımlar", MOUSE_IMG);
    const kbId     = await getOrCreate("klavye",   "Gaming Klavye",      "Mekanik, optik ve sessiz gaming klavyeler", KB_IMG);
    const headId   = await getOrCreate("kulaklik", "Kulaklık",           "Surround ses ve noise-cancelling gaming kulaklıklar", HS_IMG);
    const padId    = await getOrCreate("mousepad", "Mousepad & Aksesuar","XL ve 3XL gaming mousepadler ve masaüstü aksesuarları", PAD_IMG);
    const camId    = await getOrCreate("webcam",   "Webcam & Yayın",     "4K/1080p streaming kameralar ve aksesuarlar", CAM_IMG);
    const chairId  = await getOrCreate("sandalye", "Gaming Sandalye",    "Ergonomik gaming sandalyeler ve masa aksesuarları", CHAIR_IMG);
    const ctrlId   = await getOrCreate("kontrolcu","Kontrolcü & Joystick","PC, PS5 ve Xbox uyumlu oyun kontrolcüleri", CTRL_IMG);

    // Get existing category IDs for expansion
    const [ssdCat]  = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, "ssd")).limit(1);
    const [perCat]  = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, "periferal")).limit(1);
    const [monCat]  = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, "monitor")).limit(1);
    const [gpuCat]  = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, "gpu")).limit(1);
    const [sysCat]  = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, "hazir-sistem")).limit(1);
    const [kasaCat] = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, "kasa")).limit(1);
    const [psuCat]  = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, "psu")).limit(1);
    const [ramCat]  = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, "ram")).limit(1);
    const coolerCat = await getOrCreate("sogutma", "Soğutma Sistemi", "CPU soğutucu ve kasa fanları", CPU_IMG);

    // ─── Products ──────────────────────────────────────────────────────────────
    await db.insert(productsTable).values([

      // ── SSDs ──────────────────────────────────────────────────────────────────
      { name: "Samsung 990 Pro NVMe SSD 4TB", slug: "samsung-990-pro-4tb", price: 7499, originalPrice: 8999, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Samsung", rating: 4.9, reviewCount: 423, stock: 28, featured: true, newArrival: true,
        description: "Samsung'un en hızlı NVMe SSD'si. 7450 MB/s okuma ve 6900 MB/s yazma hızlarıyla oyun yükleme sürelerini minimuma indirir. PCIe 4.0 x4 arayüzü ve akıllı termal kontrol ile maksimum performans.",
        specs: { capacity: "4TB", interface: "PCIe 4.0 NVMe M.2", readSpeed: "7450 MB/s", writeSpeed: "6900 MB/s", formFactor: "M.2 2280", tbw: "2400 TBW", warranty: "5 Yıl" } },

      { name: "Samsung 990 Pro NVMe SSD 1TB", slug: "samsung-990-pro-1tb", price: 2199, originalPrice: 2599, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Samsung", rating: 4.9, reviewCount: 1892, stock: 87, featured: false, newArrival: false,
        description: "Giriş seviyesi bütçeye mükemmel performans. 7450 MB/s okuma hızıyla PCIe 4.0 NVMe standarttaki en iyilerinden biri.",
        specs: { capacity: "1TB", interface: "PCIe 4.0 NVMe M.2", readSpeed: "7450 MB/s", writeSpeed: "6900 MB/s", formFactor: "M.2 2280", warranty: "5 Yıl" } },

      { name: "WD Black SN850X NVMe SSD 4TB", slug: "wd-black-sn850x-4tb", price: 6999, originalPrice: 8499, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "WD", rating: 4.8, reviewCount: 312, stock: 22, featured: false, newArrival: true,
        description: "PlayStation 5 ve PC için optimize edilmiş oyun SSD'si. Game Mode 2.0 özelliği ile akıllı önbellek yönetimi sayesinde oyun yükleme süresi keskin biçimde azalır.",
        specs: { capacity: "4TB", interface: "PCIe 4.0 NVMe M.2", readSpeed: "7300 MB/s", writeSpeed: "6600 MB/s", formFactor: "M.2 2280", gameMode: "Game Mode 2.0" } },

      { name: "WD Black SN850X NVMe SSD 1TB", slug: "wd-black-sn850x-1tb", price: 2299, originalPrice: 2799, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "WD", rating: 4.8, reviewCount: 1023, stock: 63, featured: false, newArrival: false,
        description: "PlayStation 5 ve PC için optimize edilmiş 1TB oyun SSD'si. Yüksek yoğun iş yüklerinde tutarlı performans.",
        specs: { capacity: "1TB", interface: "PCIe 4.0 NVMe M.2", readSpeed: "7300 MB/s", writeSpeed: "6300 MB/s", formFactor: "M.2 2280" } },

      { name: "Seagate FireCuda 530 NVMe SSD 2TB", slug: "seagate-firecuda-530-2tb", price: 3799, originalPrice: 4499, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Seagate", rating: 4.8, reviewCount: 567, stock: 41, featured: false, newArrival: false,
        description: "PCIe 4.0 NVMe ile 7300 MB/s'ye kadar okuma hızı. PS5 uyumlu, dahili ısı yayıcı ile uzun vadeli güvenilirlik. 5 yıl garanti.",
        specs: { capacity: "2TB", interface: "PCIe 4.0 NVMe M.2", readSpeed: "7300 MB/s", writeSpeed: "6900 MB/s", formFactor: "M.2 2280", ps5: "PS5 Uyumlu" } },

      { name: "Crucial T700 PCIe 5.0 NVMe SSD 2TB", slug: "crucial-t700-pcie5-2tb", price: 5499, originalPrice: 6999, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Crucial", rating: 4.7, reviewCount: 234, stock: 18, featured: true, newArrival: true,
        description: "Nesil atlayan PCIe 5.0 NVMe teknolojisi. 12,400 MB/s okuma hızıyla bilgisayar dünyasında bir devrim. Gelecek nesil sistemler için hazır.",
        specs: { capacity: "2TB", interface: "PCIe 5.0 NVMe M.2", readSpeed: "12400 MB/s", writeSpeed: "11800 MB/s", formFactor: "M.2 2280", warranty: "5 Yıl" } },

      { name: "Crucial T700 PCIe 5.0 NVMe SSD 1TB", slug: "crucial-t700-pcie5-1tb", price: 3299, originalPrice: 3999, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Crucial", rating: 4.7, reviewCount: 189, stock: 31, featured: false, newArrival: true,
        description: "1TB kapasitede PCIe 5.0 hızı. 12,400 MB/s okuma ile şimdiye kadarki en hızlı SSD deneyimi.",
        specs: { capacity: "1TB", interface: "PCIe 5.0 NVMe M.2", readSpeed: "12400 MB/s", writeSpeed: "11800 MB/s", formFactor: "M.2 2280" } },

      { name: "Kingston KC3000 NVMe SSD 2TB", slug: "kingston-kc3000-2tb", price: 2999, originalPrice: 3699, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Kingston", rating: 4.7, reviewCount: 445, stock: 55, featured: false, newArrival: false,
        description: "PCIe 4.0 NVMe ile 7000 MB/s'ye ulaşan okuma hızı. Yüksek kapasiteli oyun kütüphanesi için ideal. M.2 2280 formfaktörü.",
        specs: { capacity: "2TB", interface: "PCIe 4.0 NVMe M.2", readSpeed: "7000 MB/s", writeSpeed: "7000 MB/s", formFactor: "M.2 2280" } },

      { name: "Sabrent Rocket 4 Plus-G 2TB PCIe 4.0", slug: "sabrent-rocket-4-plus-2tb", price: 3199, originalPrice: 3999, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Sabrent", rating: 4.6, reviewCount: 178, stock: 24, featured: false, newArrival: false,
        description: "Phison E18 kontrolcüyle güçlendirilmiş yüksek performanslı NVMe SSD. 7100 MB/s okuma hızıyla en zorlu oyunlarda bile hız kaybı yaşamaz.",
        specs: { capacity: "2TB", interface: "PCIe 4.0 NVMe M.2", readSpeed: "7100 MB/s", writeSpeed: "6600 MB/s" } },

      { name: "SK Hynix Platinum P41 NVMe SSD 2TB", slug: "sk-hynix-p41-2tb", price: 3099, originalPrice: 3699, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "SK Hynix", rating: 4.8, reviewCount: 334, stock: 42, featured: false, newArrival: false,
        description: "DRAM önbelleği ile sürekli yüksek performans. Güç verimliliği ve hız dengesini mükemmel kuran PCIe 4.0 NVMe SSD.",
        specs: { capacity: "2TB", interface: "PCIe 4.0 NVMe M.2", readSpeed: "7000 MB/s", writeSpeed: "6500 MB/s", dram: "DRAM önbellek" } },

      { name: "Samsung 870 EVO SATA SSD 4TB", slug: "samsung-870-evo-4tb", price: 4299, originalPrice: 5299, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Samsung", rating: 4.8, reviewCount: 2341, stock: 29, featured: false, newArrival: false,
        description: "SATA arayüzünün en iyi SSD'si. 560 MB/s okuma hızıyla HDD'den upgrade için mükemmel tercih. 2.5 inç formfaktörü, laptop ve masaüstü uyumlu.",
        specs: { capacity: "4TB", interface: "SATA III 2.5\"", readSpeed: "560 MB/s", writeSpeed: "530 MB/s", formFactor: "2.5 inç", warranty: "5 Yıl" } },

      { name: "Seagate BarraCuda HDD 8TB 3.5\"", slug: "seagate-barracuda-8tb", price: 2799, originalPrice: 3299, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Seagate", rating: 4.6, reviewCount: 891, stock: 38, featured: false, newArrival: false,
        description: "8TB kapasitede uygun fiyatlı depolama. Büyük oyun kütüphaneleri ve yedekleme için ideal. 7200 RPM yüksek hızlı disk.",
        specs: { capacity: "8TB", interface: "SATA III 3.5\"", rpm: "7200 RPM", cache: "256MB", warranty: "2 Yıl" } },

      // ── Gaming Mice ───────────────────────────────────────────────────────────
      { name: "Logitech G Pro X Superlight 2 DEX Black", slug: "logitech-gpx-sl2-dex-black", price: 2999, originalPrice: 3499, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Logitech", rating: 4.9, reviewCount: 1245, stock: 53, featured: true, newArrival: true,
        description: "Profesyonel esport oyuncuları için tasarlanmış. 60g ultra hafif gövde, HERO 2 sensör ile 32.000 DPI, 95 saate kadar batarya ömrü. Tekden Gaming özel fiyatıyla!",
        specs: { sensor: "HERO 2", dpi: "100-32000 DPI", weight: "60g", buttons: "5", battery: "95 saat", connection: "LIGHTSPEED Wireless", polling: "2000 Hz" } },

      { name: "Logitech G Pro X Superlight 2 White", slug: "logitech-gpx-sl2-white", price: 2999, originalPrice: 3499, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Logitech", rating: 4.9, reviewCount: 876, stock: 31, featured: false, newArrival: false,
        description: "Süpersonik hafiflikte esport mouse beyaz renk seçeneğiyle. HERO 2 sensör, LIGHTSPEED kablosuz, 95+ saat batarya.",
        specs: { sensor: "HERO 2", dpi: "100-32000 DPI", weight: "60g", buttons: "5", battery: "95 saat", color: "Beyaz" } },

      { name: "Logitech G502 X Plus Hero Wireless White", slug: "logitech-g502-x-plus-white", price: 2499, originalPrice: 2999, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Logitech", rating: 4.8, reviewCount: 567, stock: 38, featured: false, newArrival: false,
        description: "13 programlanabilir düğme ve HERO sensör ile tam kontrol. LIGHTFORCE manyetik mekanik anahtarlar, LIGHTSPEED kablosuz bağlantı.",
        specs: { sensor: "HERO 25K", dpi: "100-25600 DPI", weight: "106g", buttons: "13", battery: "130 saat", color: "Beyaz" } },

      { name: "Razer DeathAdder V3 Pro Wireless", slug: "razer-deathadder-v3-pro", price: 3299, originalPrice: 3999, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Razer", rating: 4.8, reviewCount: 892, stock: 44, featured: true, newArrival: false,
        description: "Razer'ın amiral gemisi wireless mouse. Focus Pro 30K optik sensör, 90 saate kadar batarya, ergonomik tasarım. Dünya şampiyonları bu mouse'u kullanıyor.",
        specs: { sensor: "Focus Pro 30K", dpi: "30000 DPI", weight: "63g", buttons: "6", battery: "90 saat", connection: "HyperSpeed Wireless" } },

      { name: "Razer Viper V3 HyperSpeed Wireless", slug: "razer-viper-v3-hyperspeed", price: 1499, originalPrice: 1999, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Razer", rating: 4.7, reviewCount: 445, stock: 67, featured: false, newArrival: true,
        description: "Bütçe dostu esport wireless mouse. Focus X 26K optik sensör, simetrik ambidextrous tasarım. 280 saate kadar pil ömrü.",
        specs: { sensor: "Focus X 26K", dpi: "26000 DPI", weight: "82g", battery: "280 saat", connection: "HyperSpeed Wireless" } },

      { name: "SteelSeries Aerox 9 Wireless Ultra Lightweight", slug: "steelseries-aerox-9-wireless", price: 2799, originalPrice: 3299, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "SteelSeries", rating: 4.7, reviewCount: 334, stock: 29, featured: false, newArrival: false,
        description: "9 düğme ve 3 hız seçici ile MOBA ve MMO oyunları için özel tasarım. TrueMove Air sensör, delikli gövde ile 89g ultra hafiflik.",
        specs: { sensor: "TrueMove Air", dpi: "18000 DPI", weight: "89g", buttons: "9", battery: "200 saat" } },

      { name: "Zowie EC2-C eSports Mouse", slug: "zowie-ec2-c", price: 1799, originalPrice: 2199, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Zowie", rating: 4.8, reviewCount: 678, stock: 82, featured: false, newArrival: false,
        description: "Plug & Play, sürücüsüz kullanım. 3600 DPI, kablolu yapı ile pro oyuncular için sıfır gecikme. DPI fiziksel buton ile anında değiştirme.",
        specs: { sensor: "3360", dpi: "400-3600 DPI", weight: "82g", buttons: "5", connection: "Kablolu USB-A" } },

      { name: "ASUS ROG Harpe Ace Aim Lab Wireless", slug: "asus-rog-harpe-ace-wireless", price: 2499, originalPrice: 2999, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "ASUS", rating: 4.7, reviewCount: 234, stock: 36, featured: false, newArrival: true,
        description: "Aim Lab ile işbirliğinde tasarlanmış. ROG AimPoint Pro optik sensör, 54g ultra hafif ABS plastik gövde. ROG SpeedNova kablosuz teknoloji.",
        specs: { sensor: "ROG AimPoint Pro 36K", dpi: "36000 DPI", weight: "54g", battery: "100 saat" } },

      { name: "Corsair M75 Air Wireless Ultra-Lightweight", slug: "corsair-m75-air-wireless", price: 2299, originalPrice: 2799, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Corsair", rating: 4.7, reviewCount: 189, stock: 41, featured: false, newArrival: true,
        description: "SlipStream kablosuz ile 2000 Hz polling rate. Marksman Elite sensör, 60g gövde ağırlığı. Corsair iCUE uyumlu RGB aydınlatma.",
        specs: { sensor: "Marksman Elite 26K", dpi: "26000 DPI", weight: "60g", polling: "2000 Hz", battery: "80 saat" } },

      { name: "Endgame Gear XM2w Wireless", slug: "endgame-gear-xm2w-wireless", price: 1899, originalPrice: 2399, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Endgame Gear", rating: 4.8, reviewCount: 312, stock: 27, featured: false, newArrival: false,
        description: "German engineering ile üretilmiş oyun mouse'u. PixArt 3370 sensör, 55g hafiflik, 70 saat batarya. Kaplama yüzey ile kaymaz tutuş.",
        specs: { sensor: "PixArt 3370", dpi: "19000 DPI", weight: "55g", battery: "70 saat" } },

      { name: "HyperX Pulsefire Haste 2 Wireless", slug: "hyperx-pulsefire-haste2-wireless", price: 1699, originalPrice: 2199, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Kingston", rating: 4.7, reviewCount: 445, stock: 59, featured: false, newArrival: false,
        description: "HyperFlex kablo simüle eden kablosuz tasarım. 61g honeycomb gövde, HyperX 26K sensör. Hızlı şarj: 15 dakika ile 4 saat kullanım.",
        specs: { sensor: "HyperX 26K", dpi: "26000 DPI", weight: "61g", battery: "100 saat", quickCharge: "15dk = 4 saat" } },

      { name: "MSI Clutch GM51 Lightweight Wireless", slug: "msi-clutch-gm51-wireless", price: 1999, originalPrice: 2499, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "MSI", rating: 4.6, reviewCount: 178, stock: 33, featured: false, newArrival: false,
        description: "PixArt PAW3395 sensör ile 26K DPI. Honeycomb kabuğu ile 57g hafiflik. 2.4GHz + Bluetooth çift bağlantı desteği. RGB aydınlatma.",
        specs: { sensor: "PixArt PAW3395", dpi: "26000 DPI", weight: "57g", battery: "150 saat" } },

      // ── Gaming Keyboards ──────────────────────────────────────────────────────
      { name: "Logitech G Pro X TKL LIGHTSPEED Wireless", slug: "logitech-gpx-tkl-wireless", price: 4499, originalPrice: 5299, imageUrl: KB_IMG, categoryId: kbId, brand: "Logitech", rating: 4.8, reviewCount: 534, stock: 27, featured: true, newArrival: true,
        description: "Pro oyuncular için tasarlanmış TKL format wireless klavye. GX Blue mekanik anahtarlar, LIGHTSPEED kablosuz, 40 saate kadar batarya ömrü. Turnuva uyumlu.",
        specs: { switch: "GX Blue / GX Red", layout: "TKL (75%)", battery: "40 saat", connection: "LIGHTSPEED 2.4GHz / Bluetooth", rgb: "LIGHTSYNC RGB", anti_ghost: "Full N-Key Rollover" } },

      { name: "Razer Huntsman V3 Pro Wireless", slug: "razer-huntsman-v3-pro-wireless", price: 6999, originalPrice: 7999, imageUrl: KB_IMG, categoryId: kbId, brand: "Razer", rating: 4.9, reviewCount: 312, stock: 15, featured: true, newArrival: true,
        description: "Analog optik anahtarlar ile tuş hassasiyetini tam kontrol edin. 8000 Hz polling rate, 40ms öngörüm teknolojisi ile rakiplerinizin önüne geçin.",
        specs: { switch: "Analog Optik (2. Nesil)", layout: "Tam boyut", polling: "8000 Hz", connection: "HyperSpeed Wireless", rgb: "Chroma RGB" } },

      { name: "Razer BlackWidow V4 Pro Wireless", slug: "razer-blackwidow-v4-pro-wireless", price: 5499, originalPrice: 6499, imageUrl: KB_IMG, categoryId: kbId, brand: "Razer", rating: 4.8, reviewCount: 445, stock: 22, featured: false, newArrival: false,
        description: "Üçlü bağlantı (wireless/BT/USB) desteği. Razer Green anahtarlar, makro düğme paneli, medya tuşları. Razer iCUE uyumlu RGB.",
        specs: { switch: "Razer Green / Yellow", layout: "Full size", battery: "200 saat BT", connection: "HyperSpeed 2.4 / BT / USB" } },

      { name: "Corsair K100 RGB Optik Mekanik Klavye", slug: "corsair-k100-rgb-optical", price: 4999, originalPrice: 5999, imageUrl: KB_IMG, categoryId: kbId, brand: "Corsair", rating: 4.8, reviewCount: 678, stock: 19, featured: true, newArrival: false,
        description: "CORSAIR OPX optik-mekanik anahtarlar ile 1.0mm aktüasyon. 44 bölgeli RGB, çelik çerçeve, ayarlanabilir aktuasyon. Yüksek performanslı kablolu klavye.",
        specs: { switch: "CORSAIR OPX Optik", layout: "Full size", polling: "4000 Hz", rgb: "44 Bölge RGB", material: "Çelik Çerçeve" } },

      { name: "ASUS ROG Strix Scope II 96 Wireless", slug: "asus-rog-strix-scope-ii-96", price: 3499, originalPrice: 4199, imageUrl: KB_IMG, categoryId: kbId, brand: "ASUS", rating: 4.7, reviewCount: 289, stock: 34, featured: false, newArrival: true,
        description: "%96 layout ile numpad'siz kompakt yapı. ROG NX Red anahtarlar, üçlü bağlantı modu (2.4G + BT + USB). Alüminyum üst kapak, PBT çift atım keycap.",
        specs: { switch: "ROG NX Red / NX Snow", layout: "96%", battery: "2000 mAh", connection: "2.4GHz / BT 5.0 / USB", keycap: "PBT Çift Atım" } },

      { name: "SteelSeries Apex Pro TKL Wireless (2023)", slug: "steelseries-apex-pro-tkl-2023", price: 5999, originalPrice: 7499, imageUrl: KB_IMG, categoryId: kbId, brand: "SteelSeries", rating: 4.9, reviewCount: 423, stock: 12, featured: true, newArrival: false,
        description: "Ayarlanabilir mekanik anahtarlar ile kişiselleştirilebilir aktüasyon. OmniPoint 2.0 anahtarlar, 0.2-3.8mm arası hassasiyet ayarı. OLED ekran.",
        specs: { switch: "OmniPoint 2.0 Manyetik", layout: "TKL", battery: "35 saat", connection: "Quantum 2.0 Wireless", oled: "OLED Smart Display" } },

      { name: "Ducky One 3 TKL Fuji Cherry MX Red", slug: "ducky-one3-tkl-fuji-red", price: 2799, originalPrice: 3299, imageUrl: KB_IMG, categoryId: kbId, brand: "Ducky", rating: 4.8, reviewCount: 567, stock: 41, featured: false, newArrival: false,
        description: "Sınırlı edisyon Fuji renk teması. Cherry MX Red anahtarlar, kablolu hot-swap desteği. Pastel renk PBT double-shot keycap.",
        specs: { switch: "Cherry MX Red / Blue / Brown", layout: "TKL", hotSwap: "Evet", keycap: "PBT Double-Shot", rgb: "RGB LED" } },

      { name: "Keychron Q1 Pro QMK Wireless", slug: "keychron-q1-pro-qmk", price: 3999, originalPrice: 4799, imageUrl: KB_IMG, categoryId: kbId, brand: "Keychron", rating: 4.9, reviewCount: 789, stock: 38, featured: false, newArrival: false,
        description: "CNC alüminyum gövde, QMK/VIA programlanabilir. Gasket mount yapısı ile mükemmel ses profili. Kablosuz + kablolu çift bağlantı.",
        specs: { switch: "Gateron G Pro Red / Brown / Blue", layout: "%75 (84 tuş)", hotSwap: "5-pin Hot-swap", material: "CNC Alüminyum", connection: "BT 5.1 / USB-C" } },

      { name: "HyperX Alloy Origins 65 Wireless", slug: "hyperx-alloy-origins-65-wireless", price: 2199, originalPrice: 2699, imageUrl: KB_IMG, categoryId: kbId, brand: "Kingston", rating: 4.7, reviewCount: 334, stock: 46, featured: false, newArrival: false,
        description: "Kompakt %65 layout ile daha geniş masaüstü alanı. HyperX Red anahtarlar, uçak sınıfı alüminyum gövde, 3 renkli RGB.",
        specs: { switch: "HyperX Red Linear", layout: "65%", material: "Alüminyum", rgb: "3 Bölge RGB", connection: "Wireless 2.4G / USB-C" } },

      { name: "Corsair K70 RGB Pro Mekanik Klavye", slug: "corsair-k70-rgb-pro", price: 3299, originalPrice: 3999, imageUrl: KB_IMG, categoryId: kbId, brand: "Corsair", rating: 4.7, reviewCount: 1023, stock: 55, featured: false, newArrival: false,
        description: "Cherry MX Speed Silver anahtarlar ile 1.2mm hiper hızlı aktüasyon. 8MB onboard bellek ile makro profilleri saklayın. Alüminyum çerçeve, brushed finiş.",
        specs: { switch: "Cherry MX Speed / Red / Brown / Blue", layout: "Full size", polling: "8000 Hz", storage: "8MB Onboard", rgb: "Per-key RGB" } },

      { name: "Endgame Gear KB65HE Analog Switch", slug: "endgame-gear-kb65he-analog", price: 4299, originalPrice: 5299, imageUrl: KB_IMG, categoryId: kbId, brand: "Endgame Gear", rating: 4.8, reviewCount: 156, stock: 17, featured: false, newArrival: true,
        description: "Hall Effect manyetik anahtarlar ile 0.1mm hassasiyetli analog tuş basımı. Rapid trigger desteği, 8000 Hz polling. Kompakt 65% layout.",
        specs: { switch: "Analog Hall Effect", layout: "65%", polling: "8000 Hz", rapidTrigger: "0.1mm", actuation: "Ayarlanabilir 0.1-4.0mm" } },

      // ── Headsets ──────────────────────────────────────────────────────────────
      { name: "SteelSeries Arctis Nova Pro Wireless", slug: "steelseries-arctis-nova-pro-wireless", price: 6999, originalPrice: 7999, imageUrl: HS_IMG, categoryId: headId, brand: "SteelSeries", rating: 4.9, reviewCount: 678, stock: 14, featured: true, newArrival: false,
        description: "Aktif gürültü engelleme ve şeffaflık modu. Yerleştirilebilir baz istasyonu, dual batarya sistemi ile kesintisiz oyun. Hi-Res ses sertifikası.",
        specs: { driver: "40mm", frequency: "10-40000 Hz", battery: "22 saat (dual)", anc: "Aktif Gürültü Engelleme", connection: "2.4GHz + BT 5.3", microphone: "Geri çekilebilir ClearCast" } },

      { name: "HyperX Cloud Alpha Wireless", slug: "hyperx-cloud-alpha-wireless", price: 3499, originalPrice: 4199, imageUrl: HS_IMG, categoryId: headId, brand: "Kingston", rating: 4.9, reviewCount: 1245, stock: 32, featured: true, newArrival: false,
        description: "300 saate kadar batarya ömrüyle eşsiz kablosuz deneyim. Çift odacıklı sürücü teknolojisi, metal çerçeve ve soğutma jeli bellek köpük kulak yastıkları.",
        specs: { driver: "50mm Çift Odacık", frequency: "15-21000 Hz", battery: "300 saat", connection: "2.4GHz Wireless", microphone: "Geri çekilebilir" } },

      { name: "Corsair HS80 RGB Wireless Gaming Headset", slug: "corsair-hs80-rgb-wireless", price: 2999, originalPrice: 3699, imageUrl: HS_IMG, categoryId: headId, brand: "Corsair", rating: 4.8, reviewCount: 567, stock: 41, featured: false, newArrival: false,
        description: "Dolby Atmos 7.1 surround ses, 20 saat batarya. Akustik mühendislik ile ayarlanmış 50mm özel sürücüler. İkincil bellek köpük kulak yastıkları.",
        specs: { driver: "50mm", frequency: "20-20000 Hz", battery: "20 saat", connection: "2.4GHz Wireless", surround: "Dolby Atmos 7.1" } },

      { name: "ASUS ROG Delta S Wireless", slug: "asus-rog-delta-s-wireless", price: 3299, originalPrice: 3999, imageUrl: HS_IMG, categoryId: headId, brand: "ASUS", rating: 4.8, reviewCount: 312, stock: 26, featured: false, newArrival: true,
        description: "AI mikrofon ile gerçek zamanlı gürültü filtreleme. 25 saat batarya, USB-C şarj. ROG Hybrid eartip teknolojisi ile temas konforu.",
        specs: { driver: "50mm", battery: "25 saat", connection: "2.4GHz + BT", microphone: "AI Noise Cancelling", surround: "ROG 7.1 Virtual Surround" } },

      { name: "Razer Barracuda X 2022 Edition Wireless", slug: "razer-barracuda-x-2022", price: 2199, originalPrice: 2699, imageUrl: HS_IMG, categoryId: headId, brand: "Razer", rating: 4.7, reviewCount: 789, stock: 48, featured: false, newArrival: false,
        description: "PC ve konsol çoklu platform uyumu. 50 saate kadar batarya, simetrik tasarım. Chroma RGB ile kişiselleştirme. 250g hafif yapı.",
        specs: { driver: "40mm", battery: "50 saat", connection: "2.4GHz Wireless", weight: "250g", microphone: "HyperClear Cardioid" } },

      { name: "Logitech G535 LIGHTSPEED Wireless", slug: "logitech-g535-wireless", price: 1999, originalPrice: 2499, imageUrl: HS_IMG, categoryId: headId, brand: "Logitech", rating: 4.7, reviewCount: 445, stock: 62, featured: false, newArrival: false,
        description: "Ultra hafif 236g tasarım. LIGHTSPEED kablosuz, 33 saat batarya. TENSEGRITY kafa bandı yapısı ile kişiye özel esneklik. Discord ve Teams sertifikalı mikrofon.",
        specs: { driver: "40mm", battery: "33 saat", connection: "LIGHTSPEED Wireless", weight: "236g", microphone: "Cardioid", platform: "PC / Mac / PlayStation" } },

      { name: "Audio-Technica ATH-GL3 Wired Gaming", slug: "audio-technica-ath-gl3", price: 1799, originalPrice: 2299, imageUrl: HS_IMG, categoryId: headId, brand: "Audio-Technica", rating: 4.8, reviewCount: 334, stock: 37, featured: false, newArrival: false,
        description: "Ses kalitesiyle ödüllü Audio-Technica'nın oyun dünyasına girişi. 45mm hassas ses sürücüsü, tutturmalı geri çekilebilir mikrofon. Tüm platform uyumlu.",
        specs: { driver: "45mm", frequency: "5-40000 Hz", impedance: "42Ω", microphone: "Kardioid Kondenser", connection: "3.5mm + USB-C Adaptör" } },

      { name: "Beyerdynamic MMX 300 Pro Wired", slug: "beyerdynamic-mmx-300-pro", price: 4299, originalPrice: 5299, imageUrl: HS_IMG, categoryId: headId, brand: "Beyerdynamic", rating: 4.9, reviewCount: 189, stock: 11, featured: false, newArrival: false,
        description: "Beyerdynamic'in profesyonel mikrofon teknolojisi oyun dünyasında. Tesla sürücüsü ile stüdyo kalitesinde ses. Çelik yapı, lastik döşemeli kafa bandı.",
        specs: { driver: "Tesla", frequency: "5-35000 Hz", impedance: "32Ω", microphone: "Süper Kardioid Kondenser", connection: "3.5mm" } },

      // ── Mousepads & Accessories ───────────────────────────────────────────────
      { name: "SteelSeries QcK Heavy XXL Gaming Mousepad", slug: "steelseries-qck-heavy-xxl", price: 899, originalPrice: 1199, imageUrl: PAD_IMG, categoryId: padId, brand: "SteelSeries", rating: 4.8, reviewCount: 2341, stock: 94, featured: true, newArrival: false,
        description: "900x300mm XXL boyutu ile tüm masaüstünü kaplar. 6mm yoğun köpük taban, dikiş kenarlı kenar. Hem kontrol hem de hız dengesi.",
        specs: { size: "900x300mm", thickness: "6mm", surface: "Mikro dokuma kumaş", base: "Kauçuk", stitching: "Dikiş kenar" } },

      { name: "Logitech G840 XL Gaming Mousepad", slug: "logitech-g840-xl", price: 1199, originalPrice: 1499, imageUrl: PAD_IMG, categoryId: padId, brand: "Logitech", rating: 4.8, reviewCount: 1456, stock: 78, featured: false, newArrival: false,
        description: "Tutarlı düşük sürtünme yüzeyi. 900x400mm XL boyutu, 3mm ince profil. Tüm mouse türleriyle uyumlu, optimize edilmiş yüzey.",
        specs: { size: "900x400mm", thickness: "3mm", surface: "Özel dokuma", base: "Doğal kauçuk" } },

      { name: "Corsair MM700 RGB XXL Extended Mousepad", slug: "corsair-mm700-rgb-xxl", price: 1699, originalPrice: 1999, imageUrl: PAD_IMG, categoryId: padId, brand: "Corsair", rating: 4.7, reviewCount: 678, stock: 45, featured: false, newArrival: false,
        description: "360° çevre aydınlatmalı RGB mousepad. USB pass-through hub, 930x400mm XXL boyut. Mikro dokuma kumaş yüzey, dikiş kenar.",
        specs: { size: "930x400mm", rgb: "360° Çevre RGB", usb: "USB Pass-through Hub", base: "Kauçuk Anti-kayar" } },

      { name: "ASUS ROG Scabbard II XXL Gaming Mousepad", slug: "asus-rog-scabbard-ii-xxl", price: 1299, originalPrice: 1599, imageUrl: PAD_IMG, categoryId: padId, brand: "ASUS", rating: 4.7, reviewCount: 312, stock: 56, featured: false, newArrival: false,
        description: "900x400mm XXL boyutu, su ve yağ geçirmez nano kaplama. ROG logo baskısı ve dikiş kenarlı tasarım.",
        specs: { size: "900x400mm", thickness: "3mm", coating: "Su/Yağ Geçirmez Nano Kaplama", stitching: "Dikiş kenar" } },

      { name: "Razer Strider XXL Hybrid Mouse Mat", slug: "razer-strider-xxl", price: 1599, originalPrice: 1999, imageUrl: PAD_IMG, categoryId: padId, brand: "Razer", rating: 4.7, reviewCount: 445, stock: 63, featured: false, newArrival: true,
        description: "Hibrit sert yüzey ve esnek tabanlı tasarım. 940x410mm XXL boyut, hem hız hem kontrol için optimize edilmiş mikro dokuma.",
        specs: { size: "940x410mm", thickness: "3.5mm", surface: "Hibrit Sert Yüzey", base: "Esnek Kauçuk" } },

      { name: "Artisan Hien Soft XL Mousepad", slug: "artisan-hien-soft-xl", price: 2199, originalPrice: 2699, imageUrl: PAD_IMG, categoryId: padId, brand: "Artisan", rating: 4.9, reviewCount: 234, stock: 19, featured: false, newArrival: false,
        description: "Japonya'dan gelen premium mousepad. Ultra akışkan XSOFT yüzey profili. Hassas ince yapısına karşın olağanüstü hız ve kontrol dengesi.",
        specs: { size: "490x420mm", profile: "XSOFT", origin: "Japonya", texture: "Ultra akışkan mikro-dokuma" } },

      // ── Webcams ───────────────────────────────────────────────────────────────
      { name: "Logitech Brio 4K Ultra HD Webcam", slug: "logitech-brio-4k", price: 4999, originalPrice: 5999, imageUrl: CAM_IMG, categoryId: camId, brand: "Logitech", rating: 4.8, reviewCount: 1245, stock: 23, featured: true, newArrival: false,
        description: "4K 30fps veya 1080p 60fps kayıt. HDR, 90° geniş görüş açısı, Windows Hello yüz tanıma. Profesyonel yayıncılar ve streamerlar için.",
        specs: { resolution: "4K 30fps / 1080p 60fps", fov: "90° (ayarlanabilir)", hdr: "RightLight 3 HDR", autofocus: "Evet", noise: "Stereo Mikrofon Gürültü Engelleme" } },

      { name: "Logitech C922 Pro Stream 1080p", slug: "logitech-c922-pro", price: 2499, originalPrice: 2999, imageUrl: CAM_IMG, categoryId: camId, brand: "Logitech", rating: 4.7, reviewCount: 3456, stock: 48, featured: false, newArrival: false,
        description: "Twitch ve YouTube yayıncıları için optimize edilmiş. 1080p 30fps / 720p 60fps, otomatik ışık düzeltme, çift stereo mikrofon.",
        specs: { resolution: "1080p 30fps / 720p 60fps", fov: "78°", autofocus: "Evet", microphone: "Çift Stereo Mikrofon", software: "XSplit 3 ay premium" } },

      { name: "Razer Kiyo Pro Ultra 4K Webcam", slug: "razer-kiyo-pro-ultra", price: 5999, originalPrice: 6999, imageUrl: CAM_IMG, categoryId: camId, brand: "Razer", rating: 4.8, reviewCount: 234, stock: 14, featured: true, newArrival: true,
        description: "4K 30fps Sony STARVIS 2 sensör. Yapay zeka HDR, geniş açı değiştirilebilir lens. Karanlık ortamlarda mükemmel performans.",
        specs: { resolution: "4K 30fps", sensor: "Sony STARVIS 2", fov: "Değiştirilebilir (67° / 82° / 103°)", hdr: "AI HDR", background: "Arka plan kaldırma" } },

      { name: "Elgato Facecam Pro 4K60 Webcam", slug: "elgato-facecam-pro-4k", price: 4499, originalPrice: 5499, imageUrl: CAM_IMG, categoryId: camId, brand: "Elgato", rating: 4.8, reviewCount: 445, stock: 18, featured: false, newArrival: true,
        description: "4K 60fps kesintisiz kayıt. Sabit odak, geniş açı lens, 1/1.8\" Sony sensör. Elgato 4K60 Pro ile mükemmel uyum.",
        specs: { resolution: "4K 60fps", sensor: "Sony 1/1.8\"", fov: "90°", focus: "Sabit Odak", mount: "1/4\" Vida" } },

      { name: "ASUS ROG Eye S 1080p 60fps Webcam", slug: "asus-rog-eye-s-1080p", price: 2999, originalPrice: 3599, imageUrl: CAM_IMG, categoryId: camId, brand: "ASUS", rating: 4.7, reviewCount: 189, stock: 31, featured: false, newArrival: false,
        description: "AI gürültü engelleme mikrofonu ve 1080p 60fps. AI yüz izleme, Sony STARVIS sensör. ROG tasarımıyla masaüstüne yakışır.",
        specs: { resolution: "1080p 60fps", sensor: "Sony STARVIS", microphone: "AI Gürültü Engelleme", autofocus: "Evet" } },

      // ── Gaming Chairs ─────────────────────────────────────────────────────────
      { name: "SecretLab TITAN Evo 2022 SoftWeave Plus", slug: "secretlab-titan-evo-2022-softweave", price: 14999, originalPrice: 17999, imageUrl: CHAIR_IMG, categoryId: chairId, brand: "SecretLab", rating: 4.9, reviewCount: 892, stock: 8, featured: true, newArrival: false,
        description: "Dünya şampiyonlarının tercihi. Ayarlanabilir dört yönlü bel desteği, memory foam boyun yastığı. SoftWeave Plus kumaş, nefes alabilir yüzey.",
        specs: { material: "SoftWeave Plus Kumaş", lumbar: "4 Yönlü Ayarlanabilir", height: "165-210 cm", weight: "Max. 130 kg", tilt: "Çok açılı eğme kilidi" } },

      { name: "SecretLab TITAN Evo 2022 NEO Hybrid Leatherette", slug: "secretlab-titan-evo-neo-leather", price: 16999, originalPrice: 19999, imageUrl: CHAIR_IMG, categoryId: chairId, brand: "SecretLab", rating: 4.9, reviewCount: 567, stock: 6, featured: false, newArrival: true,
        description: "NEO Hybrid yapay deri premium his. Manyetik başlık yastığı, 4D kolçak, ayarlanabilir bel desteği. Esport etkinlikleri için üretilen sandalye.",
        specs: { material: "NEO Hybrid Yapay Deri", lumbar: "Manyetik 4 Yönlü", armrest: "4D Kolçak", mechanism: "Multi-tilt" } },

      { name: "ASUS ROG Chariot Core Gaming Chair", slug: "asus-rog-chariot-core", price: 11999, originalPrice: 13999, imageUrl: CHAIR_IMG, categoryId: chairId, brand: "ASUS", rating: 4.7, reviewCount: 234, stock: 11, featured: false, newArrival: false,
        description: "ROG tasarım felsefesiyle kapsüllü yarış koltuğu. Deri döşeme, 4D kolçak, 135° yatırma. USB şarj portu entegre.",
        specs: { material: "PU Deri", armrest: "4D Kolçak", reclining: "90-135°", height: "160-200 cm", extra: "USB Şarj Portu" } },

      { name: "Corsair TC100 Relaxed Fabric Gaming Chair", slug: "corsair-tc100-fabric", price: 6999, originalPrice: 8499, imageUrl: CHAIR_IMG, categoryId: chairId, brand: "Corsair", rating: 4.6, reviewCount: 445, stock: 19, featured: false, newArrival: false,
        description: "Giriş fiyatlı gaming sandalye. Nefes alabilir kumaş, belirgin bel desteği yastığı, 90-170° yatırma mekanizması.",
        specs: { material: "Nefes Alabilir Kumaş", reclining: "90-170°", armrest: "2D Kolçak", weight: "Max 100 kg" } },

      { name: "DXRacer Formula Series F08 Gaming Chair", slug: "dxracer-formula-f08", price: 9999, originalPrice: 11999, imageUrl: CHAIR_IMG, categoryId: chairId, brand: "DXRacer", rating: 4.7, reviewCount: 1892, stock: 15, featured: false, newArrival: false,
        description: "Gaming sandalye markasının klasiği. PU deri döşeme, yüksek arkalıklı tasarım, bellek köpük oturma yüzeyi. Sınırlı stok.",
        specs: { material: "PU Deri", armrest: "3D Kolçak", reclining: "90-135°", height: "155-185 cm" } },

      // ── Controllers ───────────────────────────────────────────────────────────
      { name: "Xbox Wireless Controller Carbon Black", slug: "xbox-controller-carbon", price: 1799, originalPrice: 2199, imageUrl: CTRL_IMG, categoryId: ctrlId, brand: "Microsoft", rating: 4.8, reviewCount: 3456, stock: 89, featured: true, newArrival: false,
        description: "PC, Xbox ve Android uyumlu resmi Xbox kontrolcüsü. Bluetooth + USB-C bağlantı, hibrit d-pad, özel paylaşım butonu. AA pil ile 40 saat kullanım.",
        specs: { connection: "Bluetooth + USB-C Kablolu", battery: "40 saat (AA pil)", platform: "Xbox Series X|S / PC / Android / iOS", rumble: "Dahili titreşim motorları" } },

      { name: "Xbox Elite Wireless Controller Series 2", slug: "xbox-elite-controller-s2", price: 4999, originalPrice: 5999, imageUrl: CTRL_IMG, categoryId: ctrlId, brand: "Microsoft", rating: 4.9, reviewCount: 1234, stock: 21, featured: true, newArrival: false,
        description: "Pro oyuncular için 30'dan fazla özelleştirme seçeneği. Kısaltılmış tetik kilitleri, 3 profil, ayarlanabilir paddles. 40 saatlik şarjlı pil.",
        specs: { connection: "Xbox Wireless + USB-C", battery: "40 saat (şarj edilebilir)", paddles: "4 arka paddle", thumbsticks: "Değiştirilebilir bas", trigger: "Kısaltılmış kilit" } },

      { name: "8BitDo Ultimate Wireless Controller", slug: "8bitdo-ultimate-wireless", price: 2499, originalPrice: 2999, imageUrl: CTRL_IMG, categoryId: ctrlId, brand: "8BitDo", rating: 4.8, reviewCount: 678, stock: 44, featured: false, newArrival: true,
        description: "Hall Effect tetikler ve thumbstick — manyetik sensör ile sürüklenme yok. Şarj istasyonu dahil, 22 saat batarya. PC ve Nintendo Switch uyumlu.",
        specs: { connection: "2.4GHz + BT + USB-C", battery: "22 saat", hallEffect: "Tetik + Thumbstick Hall Effect", platform: "PC / Switch / Android", charging: "Şarj İstasyonu Dahil" } },

      { name: "Sony DualSense Edge Wireless Controller", slug: "sony-dualsense-edge", price: 4499, originalPrice: 5499, imageUrl: CTRL_IMG, categoryId: ctrlId, brand: "Sony", rating: 4.8, reviewCount: 445, stock: 17, featured: false, newArrival: false,
        description: "PlayStation 5 için ultra özelleştirilebilir kontrolcü. Değiştirilebilir back button modülleri, tetik efekt ayarları, fonksiyon profilleri.",
        specs: { connection: "DualSense Wireless + USB-C", platform: "PS5 / PC", paddles: "2 geri düğme modülü", trigger: "Kısaltılmış efekt", haptics: "Adaptif tetik + Haptik" } },

      { name: "Thrustmaster T248 Racing Wheel PC/PS", slug: "thrustmaster-t248-racing", price: 5999, originalPrice: 6999, imageUrl: CTRL_IMG, categoryId: ctrlId, brand: "Thrustmaster", rating: 4.7, reviewCount: 312, stock: 9, featured: false, newArrival: false,
        description: "Yarış simülatörleri için yön kolu. Manyetik pedaller, 25 eylem düğmesi, HYBRID Drive sistem. PC, PS4 ve PS5 uyumlu.",
        specs: { connection: "USB", platform: "PC / PS4 / PS5", rotation: "900°", pedals: "Manyetik Pedal", buttons: "25 Eylem Düğmesi" } },

      // ── Additional GPUs ────────────────────────────────────────────────────────
      { name: "ASUS ROG STRIX RTX 4060 Ti OC 16GB", slug: "asus-rog-rtx-4060-ti-16gb", price: 16999, originalPrice: 19999, imageUrl: GPU_IMG, categoryId: gpuCat?.id ?? 1, brand: "ASUS", rating: 4.7, reviewCount: 312, stock: 28, featured: false, newArrival: true,
        description: "1440p gaming için ideal orta segment GPU. 16GB GDDR6 bellek ile geleceğe hazır. DLSS 3.0 ve Frame Generation desteği. ROG Axial Tech Triple Fan.",
        specs: { memory: "16GB GDDR6", boostClock: "2625MHz", tdp: "165W", pcie: "4.0 x8", outputs: "3x DP 1.4a, 1x HDMI 2.1" } },

      { name: "MSI GeForce RTX 4060 Gaming X 8GB", slug: "msi-rtx-4060-gaming-x-8gb", price: 10999, originalPrice: 12999, imageUrl: GPU_IMG, categoryId: gpuCat?.id ?? 1, brand: "MSI", rating: 4.6, reviewCount: 567, stock: 47, featured: false, newArrival: false,
        description: "1080p gaming için mükemmel performans/fiyat oranı. Ada Lovelace mimarisi, DLSS 3.0. Sessiz çalışma modunda fanlar durur.",
        specs: { memory: "8GB GDDR6", boostClock: "2565MHz", tdp: "115W", pcie: "4.0 x8", silent: "0dB Sessiz Mod" } },

      // ── Additional Ready Systems ───────────────────────────────────────────────
      { name: "Tekden Ultra Beast — RTX 4090 + i9-14900K + 128GB", slug: "tekden-ultra-beast", price: 129999, originalPrice: 149999, imageUrl: "https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=600", categoryId: sysCat?.id ?? 1, brand: "Tekden", rating: 5.0, reviewCount: 23, stock: 3, featured: true, newArrival: true, isReadySystem: true,
        description: "Türkiye'nin en güçlü hazır gaming sistemi. 4K 144fps garanti, 4 yıl yerinde servis, ömür boyu teknik destek. Sınırlı stok.",
        specs: { cpu: "Intel Core i9-14900K", gpu: "ASUS ROG STRIX RTX 4090 24GB", ram: "128GB DDR5 6400MHz", storage: "4TB NVMe Gen4 + 8TB HDD", cooling: "ASUS ROG Ryujin III 360", os: "Windows 11 Pro", psu: "1200W 80+ Titanium", warranty: "4 Yıl Yerinde Servis" } },

      { name: "Tekden Streaming Beast — RTX 4080S + i9 + Capture Card", slug: "tekden-streaming-beast", price: 99999, originalPrice: 114999, imageUrl: "https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=600", categoryId: sysCat?.id ?? 1, brand: "Tekden", rating: 4.9, reviewCount: 45, stock: 4, featured: true, newArrival: true, isReadySystem: true,
        description: "Yayıncılar için özel hazırlanmış sistem. Dahili Elgato 4K60 Pro capture card, dual NVMe SSD kurulum. Stream ve oyun aynı anda kesintisiz.",
        specs: { cpu: "Intel Core i9-14900K", gpu: "MSI RTX 4080 SUPER 16GB", ram: "64GB DDR5 6000MHz", storage: "2TB + 2TB NVMe SSD (Dual)", capture: "Elgato 4K60 Pro Dahili", os: "Windows 11 Pro" } },

      { name: "Tekden Compact Gamer — RTX 4070 + Ryzen 5 7600X Mini ITX", slug: "tekden-compact-gamer-itx", price: 52999, originalPrice: 59999, imageUrl: "https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=600", categoryId: sysCat?.id ?? 1, brand: "Tekden", rating: 4.8, reviewCount: 78, stock: 7, featured: false, newArrival: true, isReadySystem: true,
        description: "Mini ITX kasa, büyük güç. Taşınabilir ve kompakt tasarım. LAN partisi için ideal. Aynı performans, çok daha az yer.",
        specs: { cpu: "AMD Ryzen 5 7600X", gpu: "MSI RTX 4070 12GB", ram: "32GB DDR5 5600MHz", storage: "1TB NVMe SSD", formFactor: "Mini ITX", os: "Windows 11 Home" } },

      // ── Monitor expansions ─────────────────────────────────────────────────────
      { name: "LG UltraGear 45GR95QE 45\" OLED 240Hz", slug: "lg-45gr95qe-ultrawide-oled", price: 39999, originalPrice: 44999, imageUrl: MON_IMG, categoryId: monCat?.id ?? 1, brand: "LG", rating: 4.9, reviewCount: 134, stock: 5, featured: true, newArrival: true,
        description: "21:9 ultra geniş OLED 45 inç. 3440x1440 çözünürlük, 240Hz, 0.03ms yanıt süresi. G-Sync Compatible, FreeSync Premium Pro.",
        specs: { panel: "OLED", resolution: "3440x1440", refreshRate: "240Hz", responseTime: "0.03ms", size: "45 inç", ratio: "21:9 Ultrawide", hdr: "DisplayHDR True Black 400" } },

      { name: "ASUS ROG Swift PG32UQXR 4K 160Hz", slug: "asus-rog-swift-pg32uqxr", price: 18999, originalPrice: 22999, imageUrl: MON_IMG, categoryId: monCat?.id ?? 1, brand: "ASUS", rating: 4.8, reviewCount: 189, stock: 12, featured: false, newArrival: true,
        description: "4K 160Hz Mini LED IPS panel. ASUS ELMB-Sync ile hareket bulanıklığı sıfır. 1152 bölgeli local dimming, HDR1400 sertifikalı.",
        specs: { panel: "Mini LED IPS", resolution: "3840x2160", refreshRate: "160Hz", responseTime: "1ms GTG", hdr: "HDR1400 (1152 zone)", size: "32 inç" } },

      { name: "Gigabyte M28U 4K 144Hz IPS Gaming Monitor", slug: "gigabyte-m28u-4k-144hz", price: 11999, originalPrice: 13999, imageUrl: MON_IMG, categoryId: monCat?.id ?? 1, brand: "Gigabyte", rating: 4.7, reviewCount: 445, stock: 21, featured: false, newArrival: false,
        description: "4K 144Hz IPS uygun fiyatlı seçenek. KVM switcher, USB-C 90W Power Delivery, HDMI 2.1 girişler.",
        specs: { panel: "IPS", resolution: "3840x2160", refreshRate: "144Hz", responseTime: "1ms GTG", usbC: "USB-C 90W PD", kvm: "KVM Switcher" } },

      // ── Peripherals (general) ─────────────────────────────────────────────────
      { name: "Logitech G733 Lightspeed Wireless Headset Lilac", slug: "logitech-g733-lilac", price: 2299, originalPrice: 2799, imageUrl: HS_IMG, categoryId: perCat?.id ?? 1, brand: "Logitech", rating: 4.7, reviewCount: 567, stock: 35, featured: false, newArrival: false,
        description: "Renkli tasarım, geniş bant mikrofon, 29 saat batarya. LIGHTSPEED kablosuz, DTS Headphone:X 2.0 surround ses. Ayarlanabilir kafa bandı.",
        specs: { driver: "40mm", battery: "29 saat", connection: "LIGHTSPEED Wireless", color: "Leylak", surround: "DTS Headphone:X 2.0" } },

      { name: "Elgato Stream Deck MK.2 15 Key", slug: "elgato-stream-deck-mk2", price: 3999, originalPrice: 4799, imageUrl: CAM_IMG, categoryId: perCat?.id ?? 1, brand: "Elgato", rating: 4.9, reviewCount: 2341, stock: 29, featured: true, newArrival: false,
        description: "15 LCD tuşlu akıllı kontrol paneli. Twitch, YouTube, OBS, Discord anında kontrol. 6 aylık Elgato Stream Deck Mobile premium dahil.",
        specs: { buttons: "15 LCD Tuş", lcd: "Per-tuş LCD ekran", connection: "USB-C", software: "Stream Deck Yazılımı", platform: "PC / Mac" } },

      { name: "Elgato Wave:3 USB Condenser Microphone", slug: "elgato-wave3-usb-mic", price: 3499, originalPrice: 4299, imageUrl: CAM_IMG, categoryId: perCat?.id ?? 1, brand: "Elgato", rating: 4.8, reviewCount: 1234, stock: 37, featured: false, newArrival: false,
        description: "Streaming için profesyonel kondenser mikrofon. Klip koruması ve karıştırma yazılımı dahil. Kardioid polar pattern, 96kHz/24bit ses.",
        specs: { type: "Kondenser", polar: "Kardioid", sample: "96kHz/24bit", connection: "USB-C", software: "Wave Link Mixer dahil" } },

      // ── PSU expansions ─────────────────────────────────────────────────────────
      { name: "Corsair HX1500i Platinum 1500W Modüler", slug: "corsair-hx1500i-platinum", price: 7999, originalPrice: 9499, imageUrl: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=600", categoryId: psuCat?.id ?? 1, brand: "Corsair", rating: 4.9, reviewCount: 189, stock: 11, featured: false, newArrival: true,
        description: "RTX 4090 + i9 sistemler için yeterli güç. 80+ Platinum verimliliği, tam modüler kablolama, iCUE uyumlu akıllı fan kontrolü. 10 yıl garanti.",
        specs: { wattage: "1500W", efficiency: "80+ Platinum", modular: "Tam Modüler", fanless: "Hibrit", warranty: "10 Yıl" } },

      { name: "Lian Li SP750 SFX 750W Gold", slug: "lian-li-sp750-sfx", price: 3299, originalPrice: 3999, imageUrl: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=600", categoryId: psuCat?.id ?? 1, brand: "Lian Li", rating: 4.8, reviewCount: 234, stock: 28, featured: false, newArrival: false,
        description: "Mini ITX kasalar için SFX boyutunda güç kaynağı. 80+ Gold, tam modüler, aktif PFC. Küçük boyut büyük performans.",
        specs: { wattage: "750W", efficiency: "80+ Gold", form: "SFX", modular: "Tam Modüler", warranty: "7 Yıl" } },

      // ── Case expansions ────────────────────────────────────────────────────────
      { name: "Fractal Design Torrent Compact RGB", slug: "fractal-torrent-compact-rgb", price: 4499, originalPrice: 5299, imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600", categoryId: kasaCat?.id ?? 1, brand: "Fractal Design", rating: 4.8, reviewCount: 334, stock: 13, featured: false, newArrival: true,
        description: "Mükemmel yüksek akışlı hava soğutma tasarımı. 2x180mm + 2x140mm yüksek debili fan dahil. RGB sürüm, cam panel.",
        specs: { formFactor: "ATX/mATX", fans: "2x180mm + 2x140mm Dahil", airflow: "Yüksek Akış Tasarımı", tempered: "Siyah Cam Panel" } },

      { name: "Corsair 5000D Airflow Mid-Tower", slug: "corsair-5000d-airflow", price: 3999, originalPrice: 4799, imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600", categoryId: kasaCat?.id ?? 1, brand: "Corsair", rating: 4.8, reviewCount: 891, stock: 22, featured: false, newArrival: false,
        description: "Yüksek akışlı airflow kasa tasarımı. Delme ön panel, 3x120mm fan desteği ön-üst. GPU 420mm uzunluğa kadar uyumlu.",
        specs: { formFactor: "E-ATX/ATX/mATX/ITX", fans: "Ön: 3x120mm, Üst: 3x120mm", gpu: "Maks 420mm GPU", radiator: "360mm ön/üst" } },

      // ── RAM expansions ─────────────────────────────────────────────────────────
      { name: "G.Skill Trident Z5 RGB DDR5 64GB 6000MHz", slug: "gskill-trident-z5-64gb-6000", price: 7999, originalPrice: 9499, imageUrl: "https://images.unsplash.com/photo-1562408590-e32931084e23?w=600", categoryId: ramCat?.id ?? 1, brand: "G.Skill", rating: 4.8, reviewCount: 234, stock: 19, featured: false, newArrival: true,
        description: "64GB DDR5 6000MHz yüksek kapasiteli kit. Intel XMP 3.0 ve AMD EXPO desteği. RGB kızılötesi sensör senkronizasyon.",
        specs: { capacity: "64GB (2x32GB)", speed: "6000MHz", type: "DDR5", latency: "CL36", voltage: "1.35V", xmp: "XMP 3.0 / EXPO" } },

      { name: "Corsair Vengeance DDR5 32GB 5600MHz", slug: "corsair-vengeance-ddr5-32gb-5600", price: 3299, originalPrice: 3999, imageUrl: "https://images.unsplash.com/photo-1562408590-e32931084e23?w=600", categoryId: ramCat?.id ?? 1, brand: "Corsair", rating: 4.7, reviewCount: 567, stock: 55, featured: false, newArrival: false,
        description: "Intel XMP 3.0 ve AMD EXPO otomatik hız profili. Düşük profilli tasarım ile büyük soğutucularla uyumluluk. Siyah alüminyum ısı yayıcı.",
        specs: { capacity: "32GB (2x16GB)", speed: "5600MHz", type: "DDR5", latency: "CL36", profile: "XMP 3.0 / EXPO" } },

      { name: "Kingston FURY Beast DDR5 64GB 6000MHz RGB", slug: "kingston-fury-beast-ddr5-64gb", price: 6999, originalPrice: 8499, imageUrl: "https://images.unsplash.com/photo-1562408590-e32931084e23?w=600", categoryId: ramCat?.id ?? 1, brand: "Kingston", rating: 4.7, reviewCount: 312, stock: 28, featured: false, newArrival: true,
        description: "XMP 3.0 ve EXPO destekli DDR5 64GB kit. Kızdırılmış siyah ısı yayıcı üzerinde RGB aydınlatma. Intel ve AMD en yeni platformlarla uyumlu.",
        specs: { capacity: "64GB (2x32GB)", speed: "6000MHz", type: "DDR5", latency: "CL40", rgb: "IR Sync RGB" } },

      // ── NVMe SSD Expansions ─────────────────────────────────────────────────────
      { name: "Samsung 990 Pro 2TB NVMe Gen4 SSD", slug: "samsung-990-pro-2tb-gen4", price: 5499, originalPrice: 6499, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Samsung", rating: 4.9, reviewCount: 3421, stock: 78, featured: true, newArrival: false,
        description: "Piyasanın en hızlı tüketici NVMe SSD'si. 7450/6900 MB/s okuma/yazma hızı. PCIe 4.0 x4 arayüzü, HMB teknolojisi ile DRAM'siz cache.",
        specs: { capacity: "2TB", interface: "PCIe 4.0 x4 NVMe", read: "7450 MB/s", write: "6900 MB/s", nand: "Samsung V-NAND TLC", endurance: "1200 TBW", warranty: "5 Yıl" } },

      { name: "WD Black SN850X 2TB NVMe Gen4 SSD", slug: "wd-black-sn850x-2tb", price: 4999, originalPrice: 5999, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "WD", rating: 4.8, reviewCount: 2134, stock: 62, featured: false, newArrival: false,
        description: "PlayStation 5 resmi lisanslı NVMe SSD. 7300 MB/s okuma. Game Mode teknolojisi ile oyun yükleme sürelerini minimize eder.",
        specs: { capacity: "2TB", interface: "PCIe 4.0 x4 NVMe", read: "7300 MB/s", write: "6600 MB/s", ps5: "PS5 Uyumlu", endurance: "1200 TBW" } },

      { name: "Seagate FireCuda 530 4TB NVMe Gen4 Heatsink", slug: "seagate-firecuda-530-4tb", price: 8999, originalPrice: 10999, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Seagate", rating: 4.8, reviewCount: 567, stock: 23, featured: false, newArrival: true,
        description: "4TB kapasiteli ultra hızlı Gen4 NVMe. Dahili alüminyum heatsink ile sürekli yüksek hız. 3 yıl veri kurtarma servisi dahil.",
        specs: { capacity: "4TB", interface: "PCIe 4.0 x4 NVMe", read: "7300 MB/s", write: "6900 MB/s", heatsink: "Dahil", endurance: "5110 TBW" } },

      { name: "Crucial T705 1TB NVMe Gen5 SSD", slug: "crucial-t705-1tb-gen5", price: 4299, originalPrice: 5499, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Crucial", rating: 4.7, reviewCount: 891, stock: 34, featured: false, newArrival: true,
        description: "PCIe 5.0 nesil 14500 MB/s okuma hızı. Z790 ve X670E anakartlar için gelecek nesil depolama çözümü.",
        specs: { capacity: "1TB", interface: "PCIe 5.0 x4 NVMe 2.0", read: "14500 MB/s", write: "10000 MB/s", endurance: "600 TBW" } },

      { name: "Samsung 870 EVO 4TB SATA SSD", slug: "samsung-870-evo-4tb-sata", price: 5999, originalPrice: 7499, imageUrl: SSD_IMG, categoryId: ssdCat?.id ?? 1, brand: "Samsung", rating: 4.9, reviewCount: 1234, stock: 41, featured: false, newArrival: false,
        description: "Oyun arşivi, veri depolama ve eski sistemler için büyük kapasiteli SATA SSD. 560/530 MB/s okuma/yazma, MJX kontrolcü.",
        specs: { capacity: "4TB", interface: "SATA III", read: "560 MB/s", write: "530 MB/s", nand: "Samsung V-NAND MLC", warranty: "5 Yıl" } },

      // ── Gaming Mouse Expansions ─────────────────────────────────────────────────
      { name: "Logitech G Pro X Superlight 2 DEX", slug: "logitech-gpro-x-superlight2-dex", price: 4299, originalPrice: 4999, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Logitech", rating: 4.9, reviewCount: 2341, stock: 67, featured: true, newArrival: true,
        description: "60 gramlık ultra hafif kablosuz gaming mouse. HERO 2 sensör 44000 DPI, LIGHTSPEED Pro 4ms polling rate. Asymmetric Pro tasarım.",
        specs: { weight: "60g", sensor: "HERO 2 (44000 DPI)", wireless: "LIGHTSPEED Pro 4ms", battery: "95 saat", buttons: "5 Programmable" } },

      { name: "Razer DeathAdder V3 Hyperspeed", slug: "razer-deathadder-v3-hyperspeed", price: 2999, originalPrice: 3499, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Razer", rating: 4.8, reviewCount: 1567, stock: 53, featured: false, newArrival: true,
        description: "İkonik ergonomik tasarım, yeni HYPERSPEED kablosuz teknolojisi. Razer Focus Pro 30000 DPI sensör, 90 saat batarya.",
        specs: { weight: "82g", sensor: "Focus Pro (30000 DPI)", wireless: "HyperSpeed Wireless", battery: "90 saat", scroll: "Tilt Scroll" } },

      { name: "SteelSeries Prime Wireless Gaming Mouse", slug: "steelseries-prime-wireless", price: 2499, originalPrice: 2999, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "SteelSeries", rating: 4.7, reviewCount: 892, stock: 41, featured: false, newArrival: false,
        description: "Manyetik hızlı tetik düğmesi, Prime Quantum sensör (18000 DPI). 2.4GHz kablosuz, USB-C, 100 saat batarya.",
        specs: { weight: "80g", sensor: "Prime Quantum (18000 DPI)", wireless: "2.4GHz", battery: "100 saat", clicks: "Manyetik Tetik" } },

      { name: "Glorious Model O 2 Wireless", slug: "glorious-model-o2-wireless", price: 1899, originalPrice: 2299, imageUrl: MOUSE_IMG, categoryId: mouseId, brand: "Glorious", rating: 4.7, reviewCount: 678, stock: 55, featured: false, newArrival: false,
        description: "Hafif delikli tasarım, 67g. BAMF 2.0 26000 DPI sensör, 210 saat dev batarya. 2.4GHz ve Bluetooth çift bağlantı.",
        specs: { weight: "67g", sensor: "BAMF 2.0 (26000 DPI)", wireless: "2.4GHz + BT", battery: "210 saat", design: "Honeycomb" } },

      // ── Gaming Keyboard Expansions ─────────────────────────────────────────────
      { name: "Keychron Q1 Pro QMK Wireless Gasket", slug: "keychron-q1-pro-qmk-wireless", price: 4999, originalPrice: 5999, imageUrl: KB_IMG, categoryId: kbId, brand: "Keychron", rating: 4.9, reviewCount: 1234, stock: 29, featured: true, newArrival: true,
        description: "QMK/VIA destekli tam özelleştirilebilir 75% kompakt klavye. Gasket mount, south-facing PCB, RGB. Bluetooth 5.1 + USB-C.",
        specs: { layout: "75% (84 tuş)", switch: "Gateron G Pro 3.0 Brown", connection: "BT 5.1 + USB-C", mount: "Gasket", qmk: "QMK/VIA Destekli", battery: "4000mAh" } },

      { name: "Corsair K100 RGB Optical-Mechanical", slug: "corsair-k100-rgb-optical", price: 5499, originalPrice: 6499, imageUrl: KB_IMG, categoryId: kbId, brand: "Corsair", rating: 4.8, reviewCount: 891, stock: 19, featured: false, newArrival: false,
        description: "OPX optik-mekanik switch ile 0.2ms tetiklenme. iCUE NEXUS akıllı dokunmatik ekran, 6 makro tuşu. Çift katmanlı alüminyum çerçeve.",
        specs: { layout: "Tam (104 tuş)", switch: "Corsair OPX Optik", actuation: "0.2ms", display: "NEXUS Touch Yan Ekran", rgb: "Per-key RGB 44 bölge" } },

      { name: "ASUS ROG Strix Flare II TKL", slug: "asus-rog-strix-flare-ii-tkl", price: 3299, originalPrice: 3999, imageUrl: KB_IMG, categoryId: kbId, brand: "ASUS", rating: 4.7, reviewCount: 734, stock: 33, featured: false, newArrival: false,
        description: "Tenkeyless kompakt tasarım, per-key RGB, detachable USB-C kablo. Switch değiştirilebilir (hot-swap), RGB yan logo aydınlatması.",
        specs: { layout: "TKL (87 tuş)", switch: "Cherry MX Red (Hot-swap)", connection: "USB-C Detachable", rgb: "Per-key + Yan Logo RGB" } },

      { name: "Nuphy Field75 Wireless Gasket HE", slug: "nuphy-field75-wireless-he", price: 3799, originalPrice: 4599, imageUrl: KB_IMG, categoryId: kbId, brand: "NuPhy", rating: 4.8, reviewCount: 456, stock: 24, featured: false, newArrival: true,
        description: "Hall Effect manyetik anahtarlar — sürüklenme yok, ömür boyu. Ayarlanabilir analog aktüasyon noktası, 75% kompakt, RGB.",
        specs: { layout: "75%", switch: "Gateron Hall Effect Manyetik", connection: "BT 5.1 + 2.4GHz + USB", actuation: "Ayarlanabilir 0.1-4.0mm", battery: "6000mAh" } },

      // ── Headset Expansions ──────────────────────────────────────────────────────
      { name: "Razer BlackShark V2 Pro 2023 Wireless", slug: "razer-blackshark-v2-pro-2023", price: 4499, originalPrice: 5299, imageUrl: HS_IMG, categoryId: headId, brand: "Razer", rating: 4.9, reviewCount: 2134, stock: 31, featured: true, newArrival: false,
        description: "Esports-grade wireless kulaklık. Yeni THX Spatial Audio, HyperClear SuperWide mikrofon. 70 saat batarya, 2.4GHz HyperSpeed.",
        specs: { driver: "50mm TriForce Titanium", battery: "70 saat", wireless: "HyperSpeed 2.4GHz", mic: "HyperClear SuperWide", surround: "THX Spatial Audio" } },

      { name: "SteelSeries Arctis Nova Pro Wireless X", slug: "steelseries-arctis-nova-pro-wireless-x", price: 5999, originalPrice: 6999, imageUrl: HS_IMG, categoryId: headId, brand: "SteelSeries", rating: 4.9, reviewCount: 1456, stock: 14, featured: true, newArrival: false,
        description: "Multi-system: Xbox + PC. GameDAC Gen2 ile 32bit ANC ses işleme. Çift pil sistemi — sonsuz oyun. Active Noise Cancellation.",
        specs: { driver: "40mm Hi-Res", anc: "Active Noise Cancellation", wireless: "2.4GHz + BT 5.0", dac: "GameDAC Gen2 32bit", platform: "PC / Xbox / Mobile", battery: "Çift Pil Sistemi" } },

      { name: "HyperX Cloud III Wireless", slug: "hyperx-cloud-iii-wireless", price: 2999, originalPrice: 3599, imageUrl: HS_IMG, categoryId: headId, brand: "HyperX", rating: 4.8, reviewCount: 3456, stock: 58, featured: false, newArrival: false,
        description: "DTS Headphone:X Spatial Audio 7.1 surround. USB-C 2.4GHz kablosuz, 120 saat pil ömrü. Bellek köpüklü kulak yastığı.",
        specs: { driver: "53mm", battery: "120 saat", wireless: "USB-C 2.4GHz", surround: "DTS 7.1 Spatial Audio", platform: "PC / PS4 / PS5 / Switch" } },

      { name: "ASUS ROG Delta S Animate", slug: "asus-rog-delta-s-animate", price: 3999, originalPrice: 4799, imageUrl: HS_IMG, categoryId: headId, brand: "ASUS", rating: 4.7, reviewCount: 567, stock: 18, featured: false, newArrival: true,
        description: "AniMe Matrix LED kapak ile tamamen özelleştirilebilir animasyonlu görünüm. USB-C bağlantı, ESS 9281 DAC, mikrofon gürültü önleme.",
        specs: { driver: "50mm", connection: "USB-C", dac: "ESS 9281 Quad DAC", display: "AniMe Matrix LED Kapak", mic: "AI Noise Cancelling" } },

      // ── Cooling Expansions ─────────────────────────────────────────────────────
      { name: "Noctua NH-D15 G2 CPU Cooler", slug: "noctua-nhd15-g2-cpu", price: 3999, originalPrice: 4799, imageUrl: CPU_IMG, categoryId: coolerCat, brand: "Noctua", rating: 5.0, reviewCount: 2341, stock: 22, featured: true, newArrival: true,
        description: "Dünyanın en iyi hava soğutucusu yeni nesil. Çift 150mm kule, 295W TDP. LGA1851 ve AM5 desteği. 6 yıl garanti.",
        specs: { type: "Dual-Tower Hava", fans: "2x 150mm NF-A15 G2", tdp: "295W", socket: "LGA1851/1700/AM5/AM4", height: "160mm", warranty: "6 Yıl" } },

      { name: "be quiet! Dark Rock Elite", slug: "bequiet-dark-rock-elite", price: 2999, originalPrice: 3599, imageUrl: CPU_IMG, categoryId: coolerCat, brand: "be quiet!", rating: 4.9, reviewCount: 891, stock: 31, featured: false, newArrival: false,
        description: "Sessizliğin zirvesi: 23dB(A) maksimum ses. Dual-tower tasarım, 250W TDP. LGA1851 / AM5 tam uyumluluk.",
        specs: { type: "Dual-Tower Hava", fans: "3x Silent Wings Pro (120/135mm)", tdp: "250W", noise: "Max 23 dB(A)", height: "162.8mm" } },

      { name: "Corsair iCUE LINK H150i Elite LCD XT", slug: "corsair-icue-h150i-elite-lcd-xt", price: 7999, originalPrice: 9499, imageUrl: CPU_IMG, categoryId: coolerCat, brand: "Corsair", rating: 4.8, reviewCount: 1234, stock: 17, featured: false, newArrival: true,
        description: "360mm AIO, yeni iCUE LINK daisy-chain kablolama. 2.1\" IPS LCD ekran pompa kafasında. 3x CORSAIR QX120 RGB fan.",
        specs: { radiator: "360mm", fans: "3x 120mm QX120 RGB", display: "2.1\" IPS LCD Pump Head", socket: "LGA1851/AM5", control: "iCUE LINK" } },

      // ── Gaming Chair Expansions ─────────────────────────────────────────────────
      { name: "Secretlab TITAN Evo 2024 XL", slug: "secretlab-titan-evo-2024-xl", price: 14999, originalPrice: 17999, imageUrl: CHAIR_IMG, categoryId: chairId, brand: "Secretlab", rating: 4.9, reviewCount: 2341, stock: 8, featured: false, newArrival: true,
        description: "2024 XL model, 100kg+ kullanıcılar için özel tasarım. NEO Hybrid Leatherette, 4-way lumbar support, magnetic head pillow. 5 yıl garanti.",
        specs: { material: "NEO Hybrid Leatherette", lumbar: "4-yönlü ayarlanabilir", weight: "Max 130kg", armrest: "4D Armrests", warranty: "5 Yıl", recliner: "165° yatabilir" } },

      { name: "Herman Miller x Logitech G Embody", slug: "herman-miller-logitech-g-embody", price: 34999, originalPrice: 39999, imageUrl: CHAIR_IMG, categoryId: chairId, brand: "Herman Miller", rating: 5.0, reviewCount: 567, stock: 4, featured: true, newArrival: false,
        description: "Gaming dünyasının en prestijli ergonomik sandalyesi. 12 yıl garanti, PostureFit SL sırt desteği. Logitech G ortak tasarımı, sirkülasyon artırıcı pixel matrix.",
        specs: { material: "Pixel Matrix Kumaş", support: "PostureFit SL", warranty: "12 Yıl", armrest: "Tam Ayarlanabilir 4D", weight: "Max 136kg" } },

      { name: "Noblechairs HERO Two Tone Black/Red", slug: "noblechairs-hero-two-tone-red", price: 9999, originalPrice: 11999, imageUrl: CHAIR_IMG, categoryId: chairId, brand: "Noblechairs", rating: 4.7, reviewCount: 789, stock: 15, featured: false, newArrival: false,
        description: "Gerçek suni deri PU, 60kg çelik çerçeve. 135° kilit, yüksek yoğunluklu köpük, 4D kolçak. Alman mühendisliği.",
        specs: { material: "Premium PU Deri", recliner: "135° Kilit", frame: "60kg Çelik", armrest: "4D Kolçak", weight: "Max 150kg" } },

      // ── Monitor Expansions ─────────────────────────────────────────────────────
      { name: "MSI MAG 341CQP QD-OLED 34\" 175Hz", slug: "msi-mag-341cqp-qd-oled", price: 16999, originalPrice: 19999, imageUrl: MON_IMG, categoryId: monCat?.id ?? 1, brand: "MSI", rating: 4.9, reviewCount: 234, stock: 9, featured: false, newArrival: true,
        description: "34\" 21:9 QD-OLED ultra geniş. 3440x1440 175Hz, 0.03ms yanıt, sonsuz kontrast. DisplayHDR True Black 400, FreeSync Premium Pro.",
        specs: { panel: "QD-OLED", resolution: "3440x1440", refreshRate: "175Hz", responseTime: "0.03ms", ratio: "21:9", hdr: "DisplayHDR True Black 400" } },

      { name: "Samsung Odyssey G9 49\" DQHD 240Hz Mini LED", slug: "samsung-odyssey-g9-49-dqhd-240hz", price: 32999, originalPrice: 37999, imageUrl: MON_IMG, categoryId: monCat?.id ?? 1, brand: "Samsung", rating: 4.8, reviewCount: 312, stock: 5, featured: true, newArrival: false,
        description: "49\" süper ultra geniş 32:9 DQHD. Mini LED, 2000+ nit, 2392 zone local dimming. 240Hz yenileme, G-Sync Ultimate, Quantum Mini LED.",
        specs: { panel: "Mini LED QLED", resolution: "5120x1440 DQHD", refreshRate: "240Hz", ratio: "32:9 Super Ultrawide", hdr: "HDR2000 (2392 zone)", size: "49 inç" } },

      { name: "AOC Q27G3XMN 27\" 4K 180Hz IPS Black", slug: "aoc-q27g3xmn-4k-180hz", price: 8999, originalPrice: 10999, imageUrl: MON_IMG, categoryId: monCat?.id ?? 1, brand: "AOC", rating: 4.7, reviewCount: 567, stock: 27, featured: false, newArrival: true,
        description: "IPS Black teknolojisi ile 3000:1 kontrast oranı. 4K 180Hz, 1ms GTG, DisplayHDR 400. Kompakt masaüstü ergonomik taban.",
        specs: { panel: "IPS Black", resolution: "3840x2160", refreshRate: "180Hz", contrast: "3000:1", responseTime: "1ms GTG", hdr: "DisplayHDR 400" } },

      // ── Streaming & Content Creation ────────────────────────────────────────────
      { name: "Elgato 4K X Capture Card", slug: "elgato-4k-x-capture-card", price: 4999, originalPrice: 5999, imageUrl: CAM_IMG, categoryId: camId, brand: "Elgato", rating: 4.9, reviewCount: 891, stock: 24, featured: false, newArrival: true,
        description: "4K 144Hz, 8K30 kayıt desteği. Ultra-Low Latency Technology, HDMI 2.1, USB 3.0. OBS/Streamlabs tam entegrasyon.",
        specs: { passthrough: "4K 144Hz / 8K30", record: "4K 144Hz", connection: "USB 3.0", hdmi: "HDMI 2.1 In/Out", software: "4K Capture Utility" } },

      { name: "Logitech Brio 4K Pro Webcam", slug: "logitech-brio-4k-pro-webcam", price: 3999, originalPrice: 4799, imageUrl: CAM_IMG, categoryId: camId, brand: "Logitech", rating: 4.8, reviewCount: 2341, stock: 38, featured: false, newArrival: false,
        description: "Ultra HD 4K 30fps / 1080p 60fps. HDR desteği, ayarlanabilir FOV 65°/78°/90°. Windows Hello yüz tanıma, Teams & Zoom sertifikalı.",
        specs: { resolution: "4K 30fps / 1080p 60fps", hdr: "Dahili HDR", fov: "65°/78°/90° Ayarlanabilir", autofocus: "Kızılötesi Otomatik", face: "Windows Hello" } },

      { name: "Rode NT-USB+ Professional USB Microphone", slug: "rode-nt-usb-plus-professional", price: 3799, originalPrice: 4499, imageUrl: CAM_IMG, categoryId: camId, brand: "Rode", rating: 4.9, reviewCount: 1234, stock: 29, featured: false, newArrival: true,
        description: "Yayıncı ve podcast yapımcısı için studio kalitesinde USB kondenser. 192kHz/24bit, 32-bit float kayıt, dahili DSP işleme.",
        specs: { type: "Kondenser (Kardioid)", sample: "192kHz/24bit", float: "32-bit Float", connection: "USB-C", preamp: "Ultra-low Noise Preamp" } },

      // ── Gaming Accessories ──────────────────────────────────────────────────────
      { name: "Elgato Stream Deck + Döner Kontroller", slug: "elgato-stream-deck-plus", price: 4999, originalPrice: 5999, imageUrl: CAM_IMG, categoryId: camId, brand: "Elgato", rating: 4.8, reviewCount: 678, stock: 19, featured: false, newArrival: false,
        description: "8 LCD tuş + 4 döner kadran. Ses, ışık, sahne, uygulama anında kontrol. Ses kartı ile entegre, USB-C.",
        specs: { buttons: "8 LCD Tuş + 4 Döner Kadran", connection: "USB-C", software: "Stream Deck 6.0+", audio: "Ses Kartı Entegreli" } },

      { name: "Corsair MM350 Pro XL Gaming Mousepad", slug: "corsair-mm350-pro-xl", price: 899, originalPrice: 1099, imageUrl: PAD_IMG, categoryId: padId, brand: "Corsair", rating: 4.7, reviewCount: 3456, stock: 112, featured: false, newArrival: false,
        description: "XL (930x400mm) yüzeyli özel kumaş mousepad. Su geçirmez kaplama, kayma yapmayan doğal kauçuk taban, 4mm kalınlık.",
        specs: { size: "930x400mm (XL)", thickness: "4mm", material: "Sızdırmaz Yüzey", base: "Doğal Kauçuk" } },

      { name: "Glorious GMMK Pro 75% Barebones", slug: "glorious-gmmk-pro-75-barebones", price: 3799, originalPrice: 4599, imageUrl: KB_IMG, categoryId: kbId, brand: "Glorious", rating: 4.8, reviewCount: 1234, stock: 21, featured: false, newArrival: true,
        description: "Gasket-mounted 75% hot-swap klavye gövdesi (switch hariç). 7kg alüminyum çerçeve, tam özelleştirilebilir via QMK, ses söndürme foam.",
        specs: { layout: "75%", mount: "Gasket", material: "Alüminyum CNC", switch: "Hot-swap 5-pin", qmk: "QMK/VIA Destekli" } },

      { name: "Razer Kraken V3 HyperSense Haptic Headset", slug: "razer-kraken-v3-hypersense", price: 2799, originalPrice: 3299, imageUrl: HS_IMG, categoryId: headId, brand: "Razer", rating: 4.7, reviewCount: 892, stock: 44, featured: false, newArrival: false,
        description: "Titreşim haptic teknoloji: düşük frekanslı sesler fiziksel hissedilir. 50mm Triforce Titanium driver, USB bağlantı, THX Spatial Audio.",
        specs: { driver: "50mm Triforce Titanium", haptic: "HyperSense Titreşim", surround: "THX Spatial Audio", connection: "USB", mic: "HyperClear Cardioid" } },

      { name: "ASUS TUF Gaming VG289Q1A 4K IPS 60Hz", slug: "asus-tuf-vg289q1a-4k-ips", price: 5499, originalPrice: 6499, imageUrl: MON_IMG, categoryId: monCat?.id ?? 1, brand: "ASUS", rating: 4.7, reviewCount: 1234, stock: 34, featured: false, newArrival: false,
        description: "Uygun fiyatlı 4K 28\" IPS monitör. FreeSync Premium, HDR 10, 3ms GTG. HDMI 2.0 + DisplayPort 1.2, USB hub.",
        specs: { panel: "IPS", resolution: "3840x2160", refreshRate: "60Hz", responseTime: "3ms GTG", hdr: "HDR10", size: "28 inç" } },

    ]).onConflictDoNothing();

    console.log("✅ Extended seed completed");
  } catch (err) {
    console.error("❌ Extended seed error:", err);
  }
}
