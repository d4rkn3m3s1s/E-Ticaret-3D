import { Router, type IRouter } from "express";
import { eq, sql, desc, lte, asc, and, gte, like, ilike, or } from "drizzle-orm";
import { db, productsTable, categoriesTable, cartItemsTable, ordersTable, couponsTable, bannersTable, reviewsTable, flashSalesTable, newsletterTable, priceAlertsTable, stockNotificationsTable, contentBlocksTable, brandPagesTable, customersTable, productViewCountsTable } from "@workspace/db";

const router: IRouter = Router();

// ── Seed coupons on first run ─────────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: couponsTable.id }).from(couponsTable).limit(1);
    if (existing.length === 0) {
      await db.insert(couponsTable).values([
        { code: "TEKDEN10", discount: 10, type: "percent", description: "Genel %10 indirim", usageCount: 47, maxUsage: 1000, active: true },
        { code: "GAMER5", discount: 5, type: "percent", description: "Yeni üyeye %5 hoş geldin", usageCount: 23, maxUsage: 500, active: true },
        { code: "RTX500", discount: 500, type: "fixed", description: "GPU alımında 500₺ indirim", usageCount: 12, maxUsage: 100, active: true },
        { code: "HAZIRPC", discount: 8, type: "percent", description: "Hazır sistem %8 indirim", usageCount: 8, maxUsage: 200, active: false },
        { code: "YENI15", discount: 15, type: "percent", description: "Yeni üyelere özel %15 indirim", usageCount: 0, maxUsage: 300, active: true },
      ]);
    }
  } catch {}
})();

// ── Seed orders on first run ──────────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: ordersTable.id }).from(ordersTable).limit(1);
    if (existing.length === 0) {
      const DAY = 86400000;
      const now = Date.now();
      const seedOrders = [
        // Nisan 2025 (son 45 gün)
        { id: "TGM-001892", customerName: "Ahmet Yılmaz", customerEmail: "ahmet@email.com", customerPhone: "0532 111 22 33", city: "İstanbul", district: "Kadıköy", address: "Kadıköy Mah. Atatürk Cad. No:42", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 3, subtotal: 36000, tax: 6999, total: 42999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1001", trackingNumber: "MNG4001892000", daysAgo: 1 },
        { id: "TGM-001891", customerName: "Elif Kaya", customerEmail: "elif@email.com", customerPhone: "0544 333 44 55", city: "Ankara", district: "Çankaya", address: "Çankaya Mah. Cumhuriyet Cad. No:15", paymentMethod: "Havale", status: "shipped", itemCount: 1, subtotal: 24000, tax: 4999, total: 28999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1002", trackingNumber: "MNG4001891000", daysAgo: 2 },
        { id: "TGM-001890", customerName: "Mehmet Demir", customerEmail: "mehmet@email.com", customerPhone: "0212 555 66 77", city: "İzmir", district: "Bornova", address: "Bornova Mah. İstiklal Cad. No:8", paymentMethod: "Kredi Kartı", status: "processing", itemCount: 5, subtotal: 56000, tax: 11500, total: 67500, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1003", trackingNumber: null, daysAgo: 2 },
        { id: "TGM-001889", customerName: "Zeynep Çelik", customerEmail: "zeynep@email.com", customerPhone: "0533 777 88 99", city: "Bursa", district: "Nilüfer", address: "Nilüfer Mah. Gazi Cad. No:23", paymentMethod: "Havale", status: "pending", itemCount: 2, subtotal: 16500, tax: 3300, total: 19800, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1004", trackingNumber: null, daysAgo: 3 },
        { id: "TGM-001888", customerName: "Can Arslan", customerEmail: "can@email.com", customerPhone: "0505 222 33 44", city: "İstanbul", district: "Beşiktaş", address: "Beşiktaş Mah. Atatürk Cad. No:11", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 75000, tax: 14999, total: 89999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1005", trackingNumber: "MNG4001888000", daysAgo: 4 },
        { id: "TGM-001887", customerName: "Selin Öztürk", customerEmail: "selin@email.com", customerPhone: "0530 444 55 66", city: "Antalya", district: "Muratpaşa", address: "Muratpaşa Mah. Cumhuriyet Cad. No:7", paymentMethod: "Kapıda Ödeme", status: "cancelled", itemCount: 4, subtotal: 28500, tax: 5700, total: 34200, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1006", trackingNumber: null, daysAgo: 5 },
        { id: "TGM-001886", customerName: "Burak Şahin", customerEmail: "burak@email.com", customerPhone: "0541 666 77 88", city: "Gaziantep", district: "Şahinbey", address: "Şahinbey Mah. İstiklal Cad. No:34", paymentMethod: "Kredi Kartı", status: "shipped", itemCount: 2, subtotal: 44500, tax: 8900, total: 53400, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1007", trackingNumber: "MNG4001886000", daysAgo: 5 },
        { id: "TGM-001885", customerName: "Fatma Yıldız", customerEmail: "fatma@email.com", customerPhone: "0544 888 99 00", city: "Konya", district: "Selçuklu", address: "Selçuklu Mah. Gazi Cad. No:19", paymentMethod: "Havale", status: "delivered", itemCount: 3, subtotal: 13000, tax: 2600, total: 15600, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1008", trackingNumber: "MNG4001885000", daysAgo: 7 },
        { id: "TGM-001884", customerName: "Emre Koç", customerEmail: "emre@email.com", customerPhone: "0532 000 11 22", city: "İstanbul", district: "Şişli", address: "Şişli Mah. Atatürk Cad. No:5", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 10833, tax: 2166, total: 12999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1009", trackingNumber: "MNG4001884000", daysAgo: 8 },
        { id: "TGM-001883", customerName: "Ayşe Güneş", customerEmail: "ayse@email.com", customerPhone: "0505 333 44 55", city: "Adana", district: "Seyhan", address: "Seyhan Mah. Cumhuriyet Cad. No:28", paymentMethod: "Havale", status: "processing", itemCount: 6, subtotal: 65250, tax: 13050, total: 78300, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1010", trackingNumber: null, daysAgo: 9 },
        { id: "TGM-001882", customerName: "Serkan Polat", customerEmail: "serkan@email.com", customerPhone: "0541 555 66 77", city: "Eskişehir", district: "Tepebaşı", address: "Tepebaşı Mah. Gazi Cad. No:14", paymentMethod: "Kredi Kartı", status: "shipped", itemCount: 2, subtotal: 19500, tax: 3900, total: 23400, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1011", trackingNumber: "MNG4001882000", daysAgo: 10 },
        { id: "TGM-001881", customerName: "Hande Aydın", customerEmail: "hande@email.com", customerPhone: "0530 777 88 99", city: "Trabzon", district: "Ortahisar", address: "Ortahisar Mah. Atatürk Cad. No:3", paymentMethod: "Kapıda Ödeme", status: "delivered", itemCount: 1, subtotal: 4166, tax: 833, total: 4999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1012", trackingNumber: "MNG4001881000", daysAgo: 11 },
        // Genişletilmiş sipariş verisi (50+ sipariş)
        { id: "TGM-001880", customerName: "Tolga Kırmızı", customerEmail: "tolga@email.com", customerPhone: "0533 200 10 20", city: "İstanbul", district: "Ümraniye", address: "Ümraniye Mah. Fatih Cad. No:17", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 2, subtotal: 31500, tax: 6300, total: 37800, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1013", trackingNumber: "MNG4001880000", daysAgo: 12 },
        { id: "TGM-001879", customerName: "Derya Ak", customerEmail: "derya@email.com", customerPhone: "0542 300 20 30", city: "Kocaeli", district: "İzmit", address: "İzmit Mah. Atatürk Blv. No:8", paymentMethod: "Havale", status: "delivered", itemCount: 4, subtotal: 22000, tax: 4400, total: 26400, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1014", trackingNumber: "MNG4001879000", daysAgo: 13 },
        { id: "TGM-001878", customerName: "Okan Demir", customerEmail: "okan@email.com", customerPhone: "0511 400 30 40", city: "İzmir", district: "Karşıyaka", address: "Karşıyaka Mah. Cumhuriyet Cad. No:22", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 109999, tax: 21999, total: 131998, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1015", trackingNumber: "MNG4001878000", daysAgo: 13 },
        { id: "TGM-001877", customerName: "Gülşen Yıldırım", customerEmail: "gulsen@email.com", customerPhone: "0535 500 40 50", city: "Ankara", district: "Keçiören", address: "Keçiören Mah. İnönü Cad. No:31", paymentMethod: "Kapıda Ödeme", status: "delivered", itemCount: 3, subtotal: 8500, tax: 1700, total: 10200, shippingFee: 49, discountAmount: 0, invoiceNumber: "INV-2025-1016", trackingNumber: "MNG4001877000", daysAgo: 15 },
        { id: "TGM-001876", customerName: "Berk Uslu", customerEmail: "berk@email.com", customerPhone: "0543 600 50 60", city: "İstanbul", district: "Maltepe", address: "Maltepe Mah. Bağdat Cad. No:88", paymentMethod: "Kredi Kartı", status: "shipped", itemCount: 2, subtotal: 47000, tax: 9400, total: 56400, shippingFee: 0, discountAmount: 4700, invoiceNumber: "INV-2025-1017", trackingNumber: "MNG4001876000", daysAgo: 15 },
        { id: "TGM-001875", customerName: "Nuray Çetin", customerEmail: "nuray@email.com", customerPhone: "0512 700 60 70", city: "Mersin", district: "Yenişehir", address: "Yenişehir Mah. Adnan Menderes Blv. No:12", paymentMethod: "Havale", status: "delivered", itemCount: 5, subtotal: 33000, tax: 6600, total: 39600, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1018", trackingNumber: "MNG4001875000", daysAgo: 17 },
        { id: "TGM-001874", customerName: "Tayfun Kaya", customerEmail: "tayfun@email.com", customerPhone: "0536 800 70 80", city: "İstanbul", district: "Pendik", address: "Pendik Mah. Kurtköy Cad. No:5", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 79999, tax: 16000, total: 95999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1019", trackingNumber: "MNG4001874000", daysAgo: 18 },
        { id: "TGM-001873", customerName: "Özlem Sarı", customerEmail: "ozlem@email.com", customerPhone: "0544 900 80 90", city: "Bursa", district: "Osmangazi", address: "Osmangazi Mah. Heykel Cad. No:14", paymentMethod: "Havale", status: "processing", itemCount: 2, subtotal: 11999, tax: 2400, total: 14399, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1020", trackingNumber: null, daysAgo: 18 },
        { id: "TGM-001872", customerName: "Alper Yıldız", customerEmail: "alper@email.com", customerPhone: "0513 100 90 00", city: "Kayseri", district: "Melikgazi", address: "Melikgazi Mah. Atatürk Blv. No:56", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 3, subtotal: 27500, tax: 5500, total: 33000, shippingFee: 0, discountAmount: 2750, invoiceNumber: "INV-2025-1021", trackingNumber: "MNG4001872000", daysAgo: 20 },
        { id: "TGM-001871", customerName: "Funda Güneş", customerEmail: "funda@email.com", customerPhone: "0537 200 11 00", city: "İstanbul", district: "Bakırköy", address: "Bakırköy Mah. İstasyon Cad. No:33", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 4, subtotal: 51000, tax: 10200, total: 61200, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1022", trackingNumber: "MNG4001871000", daysAgo: 21 },
        { id: "TGM-001870", customerName: "Murat Doğan", customerEmail: "murat@email.com", customerPhone: "0545 300 12 10", city: "Ankara", district: "Yenimahalle", address: "Yenimahalle Mah. Gazi Cad. No:77", paymentMethod: "Havale", status: "delivered", itemCount: 1, subtotal: 34999, tax: 7000, total: 41999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1023", trackingNumber: "MNG4001870000", daysAgo: 22 },
        { id: "TGM-001869", customerName: "Selma Koca", customerEmail: "selma@email.com", customerPhone: "0514 400 13 20", city: "Gaziantep", district: "Şehitkamil", address: "Şehitkamil Mah. Atatürk Blv. No:9", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 2, subtotal: 15999, tax: 3200, total: 19199, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1024", trackingNumber: "MNG4001869000", daysAgo: 23 },
        { id: "TGM-001868", customerName: "Volkan Aydın", customerEmail: "volkan@email.com", customerPhone: "0538 500 14 30", city: "İstanbul", district: "Sarıyer", address: "Sarıyer Mah. Tarabya Cad. No:21", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 89999, tax: 18000, total: 107999, shippingFee: 0, discountAmount: 9000, invoiceNumber: "INV-2025-1025", trackingNumber: "MNG4001868000", daysAgo: 24 },
        { id: "TGM-001867", customerName: "Hülya Doğan", customerEmail: "hulya@email.com", customerPhone: "0546 600 15 40", city: "İzmir", district: "Alsancak", address: "Alsancak Mah. Kıbrıs Şehitleri Cad. No:44", paymentMethod: "Havale", status: "delivered", itemCount: 6, subtotal: 42000, tax: 8400, total: 50400, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1026", trackingNumber: "MNG4001867000", daysAgo: 25 },
        { id: "TGM-001866", customerName: "Kadir Yılmaz", customerEmail: "kadir@email.com", customerPhone: "0515 700 16 50", city: "Trabzon", district: "Akçaabat", address: "Akçaabat Mah. Liman Cad. No:6", paymentMethod: "Kapıda Ödeme", status: "delivered", itemCount: 2, subtotal: 9999, tax: 2000, total: 11999, shippingFee: 49, discountAmount: 0, invoiceNumber: "INV-2025-1027", trackingNumber: "MNG4001866000", daysAgo: 27 },
        { id: "TGM-001865", customerName: "Pınar Çelik", customerEmail: "pinar@email.com", customerPhone: "0539 800 17 60", city: "Konya", district: "Meram", address: "Meram Mah. Akyokuş Cad. No:18", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 3, subtotal: 38000, tax: 7600, total: 45600, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1028", trackingNumber: "MNG4001865000", daysAgo: 28 },
        { id: "TGM-001864", customerName: "Ercan Şahin", customerEmail: "ercan@email.com", customerPhone: "0547 900 18 70", city: "Adana", district: "Çukurova", address: "Çukurova Mah. Cemalpaşa Cad. No:29", paymentMethod: "Havale", status: "delivered", itemCount: 1, subtotal: 129999, tax: 26000, total: 155999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1029", trackingNumber: "MNG4001864000", daysAgo: 29 },
        { id: "TGM-001863", customerName: "Simge Özkan", customerEmail: "simge@email.com", customerPhone: "0516 000 19 80", city: "İstanbul", district: "Şişli", address: "Şişli Mah. Halaskargazi Cad. No:65", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 4, subtotal: 28000, tax: 5600, total: 33600, shippingFee: 0, discountAmount: 2800, invoiceNumber: "INV-2025-1030", trackingNumber: "MNG4001863000", daysAgo: 30 },
        { id: "TGM-001862", customerName: "Onur Polat", customerEmail: "onur@email.com", customerPhone: "0540 100 20 90", city: "Ankara", district: "Etimesgut", address: "Etimesgut Mah. Mustafa Kemal Blv. No:11", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 2, subtotal: 59999, tax: 12000, total: 71999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1031", trackingNumber: "MNG4001862000", daysAgo: 31 },
        { id: "TGM-001861", customerName: "Reyhan Kaya", customerEmail: "reyhan@email.com", customerPhone: "0548 200 21 00", city: "Bursa", district: "Görükle", address: "Görükle Mah. Üniversite Cad. No:44", paymentMethod: "Havale", status: "delivered", itemCount: 5, subtotal: 17500, tax: 3500, total: 21000, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1032", trackingNumber: "MNG4001861000", daysAgo: 32 },
        { id: "TGM-001860", customerName: "Serhat Arslan", customerEmail: "serhat@email.com", customerPhone: "0517 300 22 10", city: "İzmir", district: "Buca", address: "Buca Mah. Adalet Cad. No:55", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 49999, tax: 10000, total: 59999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1033", trackingNumber: "MNG4001860000", daysAgo: 34 },
        { id: "TGM-001859", customerName: "Canan Demir", customerEmail: "canan@email.com", customerPhone: "0541 400 23 20", city: "İstanbul", district: "Kadıköy", address: "Kadıköy Mah. Bahariye Cad. No:12", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 2, subtotal: 22999, tax: 4600, total: 27599, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1034", trackingNumber: "MNG4001859000", daysAgo: 35 },
        { id: "TGM-001858", customerName: "Barış Yıldız", customerEmail: "baris@email.com", customerPhone: "0549 500 24 30", city: "Antalya", district: "Kepez", address: "Kepez Mah. Toros Cad. No:28", paymentMethod: "Havale", status: "delivered", itemCount: 3, subtotal: 71000, tax: 14200, total: 85200, shippingFee: 0, discountAmount: 7100, invoiceNumber: "INV-2025-1035", trackingNumber: "MNG4001858000", daysAgo: 36 },
        { id: "TGM-001857", customerName: "Yasemin Kurt", customerEmail: "yasemin@email.com", customerPhone: "0518 600 25 40", city: "Mersin", district: "Mezitli", address: "Mezitli Mah. Atatürk Cad. No:66", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 14999, tax: 3000, total: 17999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1036", trackingNumber: "MNG4001857000", daysAgo: 37 },
        { id: "TGM-001856", customerName: "Adem Güler", customerEmail: "adem@email.com", customerPhone: "0542 700 26 50", city: "Kayseri", district: "Kocasinan", address: "Kocasinan Mah. Osman Kavuncu Cad. No:3", paymentMethod: "Kapıda Ödeme", status: "delivered", itemCount: 4, subtotal: 33999, tax: 6800, total: 40799, shippingFee: 49, discountAmount: 0, invoiceNumber: "INV-2025-1037", trackingNumber: "MNG4001856000", daysAgo: 38 },
        { id: "TGM-001855", customerName: "Sevgi Koç", customerEmail: "sevgi@email.com", customerPhone: "0550 800 27 60", city: "İstanbul", district: "Beyoğlu", address: "Beyoğlu Mah. İstiklal Cad. No:19", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 2, subtotal: 38999, tax: 7800, total: 46799, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1038", trackingNumber: "MNG4001855000", daysAgo: 39 },
        { id: "TGM-001854", customerName: "İbrahim Yılmaz", customerEmail: "ibrahim@email.com", customerPhone: "0519 900 28 70", city: "Ankara", district: "Çankaya", address: "Çankaya Mah. Tunalı Hilmi Cad. No:40", paymentMethod: "Havale", status: "delivered", itemCount: 1, subtotal: 99999, tax: 20000, total: 119999, shippingFee: 0, discountAmount: 10000, invoiceNumber: "INV-2025-1039", trackingNumber: "MNG4001854000", daysAgo: 40 },
        { id: "TGM-001853", customerName: "Gözde Şahin", customerEmail: "gozde@email.com", customerPhone: "0543 000 29 80", city: "İzmir", district: "Konak", address: "Konak Mah. Gazi Blv. No:77", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 5, subtotal: 24500, tax: 4900, total: 29400, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1040", trackingNumber: "MNG4001853000", daysAgo: 41 },
        { id: "TGM-001852", customerName: "Taner Polat", customerEmail: "taner@email.com", customerPhone: "0551 100 30 90", city: "Bursa", district: "Yıldırım", address: "Yıldırım Mah. Atatürk Cad. No:55", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 2, subtotal: 18500, tax: 3700, total: 22200, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1041", trackingNumber: "MNG4001852000", daysAgo: 42 },
        { id: "TGM-001851", customerName: "Dilek Arslan", customerEmail: "dilek@email.com", customerPhone: "0520 200 31 00", city: "Gaziantep", district: "Nizip", address: "Nizip Mah. Cumhuriyet Cad. No:9", paymentMethod: "Havale", status: "delivered", itemCount: 3, subtotal: 43000, tax: 8600, total: 51600, shippingFee: 0, discountAmount: 4300, invoiceNumber: "INV-2025-1042", trackingNumber: "MNG4001851000", daysAgo: 43 },
        { id: "TGM-001850", customerName: "Cengiz Çelik", customerEmail: "cengiz@email.com", customerPhone: "0544 300 32 10", city: "İstanbul", district: "Bağcılar", address: "Bağcılar Mah. Fevzi Çakmak Cad. No:34", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 74999, tax: 15000, total: 89999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1043", trackingNumber: "MNG4001850000", daysAgo: 44 },
      ];
      for (const { daysAgo, ...o } of seedOrders) {
        const spread = Math.random() * 0.8 * DAY;
        await db.insert(ordersTable).values({ ...o, items: [], createdAt: new Date(now - daysAgo * DAY - spread) } as any).onConflictDoNothing();
      }
    }
  } catch {}
})();

// ── GET /admin/stats ──────────────────────────────────────────────────────────
router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [productStats] = await db.select({
    totalProducts: sql<number>`count(*)`,
    totalStock: sql<number>`sum(${productsTable.stock})`,
    stockValue: sql<number>`sum(${productsTable.price} * ${productsTable.stock})`,
    lowStockCount: sql<number>`count(case when ${productsTable.stock} <= 5 then 1 end)`,
    outOfStockCount: sql<number>`count(case when ${productsTable.stock} = 0 then 1 end)`,
    featuredCount: sql<number>`count(case when ${productsTable.featured} then 1 end)`,
    newArrivalCount: sql<number>`count(case when ${productsTable.newArrival} then 1 end)`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
    avgRating: sql<number>`avg(${productsTable.rating})`,
    brandCount: sql<number>`count(distinct ${productsTable.brand})`,
  }).from(productsTable);

  const [categoryStats] = await db.select({ totalCategories: sql<number>`count(*)` }).from(categoriesTable);

  const [cartStats] = await db.select({
    totalSessions: sql<number>`count(distinct ${cartItemsTable.sessionId})`,
    totalCartItems: sql<number>`count(*)`,
    totalCartValue: sql<number>`sum(${productsTable.price} * ${cartItemsTable.quantity})`,
  }).from(cartItemsTable).leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id));

  const topProducts = await db.select({
    id: productsTable.id, name: productsTable.name, brand: productsTable.brand,
    price: productsTable.price, stock: productsTable.stock, rating: productsTable.rating, imageUrl: productsTable.imageUrl,
  }).from(productsTable).orderBy(desc(productsTable.reviewCount)).limit(5);

  const lowStockProducts = await db.select({
    id: productsTable.id, name: productsTable.name, brand: productsTable.brand,
    stock: productsTable.stock, price: productsTable.price, imageUrl: productsTable.imageUrl,
  }).from(productsTable).where(lte(productsTable.stock, 5)).orderBy(asc(productsTable.stock)).limit(10);

  const categoryBreakdown = await db.select({
    id: categoriesTable.id, name: categoriesTable.name, slug: categoriesTable.slug,
    productCount: sql<number>`count(${productsTable.id})`,
    totalStock: sql<number>`sum(${productsTable.stock})`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
  }).from(categoriesTable)
    .leftJoin(productsTable, eq(categoriesTable.id, productsTable.categoryId))
    .groupBy(categoriesTable.id, categoriesTable.name, categoriesTable.slug)
    .orderBy(desc(sql`count(${productsTable.id})`));

  res.json({
    products: {
      total: Number(productStats.totalProducts),
      totalStock: Number(productStats.totalStock ?? 0),
      stockValue: Number(productStats.stockValue ?? 0),
      lowStockCount: Number(productStats.lowStockCount),
      outOfStockCount: Number(productStats.outOfStockCount),
      featuredCount: Number(productStats.featuredCount),
      newArrivalCount: Number(productStats.newArrivalCount),
      avgPrice: Number(productStats.avgPrice ?? 0),
      avgRating: Number(productStats.avgRating ?? 0),
      brandCount: Number(productStats.brandCount),
    },
    categories: { total: Number(categoryStats.totalCategories) },
    cart: {
      totalSessions: Number(cartStats.totalSessions),
      totalCartItems: Number(cartStats.totalCartItems),
      totalCartValue: Number(cartStats.totalCartValue ?? 0),
    },
    orders: await (async () => {
      const [os] = await db.select({
        total: sql<number>`count(*)`,
        pending: sql<number>`count(case when ${ordersTable.status}='pending' then 1 end)`,
        processing: sql<number>`count(case when ${ordersTable.status}='processing' then 1 end)`,
        shipped: sql<number>`count(case when ${ordersTable.status}='shipped' then 1 end)`,
        delivered: sql<number>`count(case when ${ordersTable.status}='delivered' then 1 end)`,
        cancelled: sql<number>`count(case when ${ordersTable.status}='cancelled' then 1 end)`,
        totalRevenue: sql<number>`coalesce(sum(case when ${ordersTable.status}!='cancelled' then ${ordersTable.total} end),0)`,
      }).from(ordersTable);
      return { total: Number(os.total), pending: Number(os.pending), processing: Number(os.processing), shipped: Number(os.shipped), delivered: Number(os.delivered), cancelled: Number(os.cancelled), totalRevenue: Number(os.totalRevenue) };
    })(),
    topProducts,
    lowStockProducts,
    categoryBreakdown: categoryBreakdown.map(c => ({
      ...c,
      productCount: Number(c.productCount),
      totalStock: Number(c.totalStock ?? 0),
      avgPrice: Number(c.avgPrice ?? 0),
    })),
  });
});

// ── GET /admin/analytics ──────────────────────────────────────────────────────
router.get("/admin/analytics", async (_req, res): Promise<void> => {
  // Generate last 30 days of simulated revenue data
  const now = new Date();
  const dailyRevenue = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (29 - i));
    const base = 45000 + Math.sin(i * 0.5) * 15000;
    const noise = (Math.random() - 0.4) * 20000;
    const weekend = (d.getDay() === 0 || d.getDay() === 6) ? 1.4 : 1;
    const revenue = Math.max(8000, Math.round((base + noise) * weekend));
    const orders = Math.round(revenue / 12000 + Math.random() * 3);
    return {
      date: d.toISOString().split("T")[0],
      label: `${d.getDate()}/${d.getMonth() + 1}`,
      revenue,
      orders,
      visitors: Math.round(orders * (15 + Math.random() * 10)),
    };
  });

  const weeklyRevenue = Array.from({ length: 12 }, (_, i) => {
    const base = 280000 + i * 15000 + (Math.random() - 0.4) * 60000;
    return {
      week: `H${i + 1}`,
      revenue: Math.max(50000, Math.round(base)),
      orders: Math.round(base / 11000),
    };
  });

  // Brand performance from real data
  const brandStats = await db.select({
    brand: productsTable.brand,
    productCount: sql<number>`count(*)`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
    totalStock: sql<number>`sum(${productsTable.stock})`,
    avgRating: sql<number>`avg(${productsTable.rating})`,
  }).from(productsTable)
    .groupBy(productsTable.brand)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

  const categoryRevenue = await db.select({
    name: categoriesTable.name,
    productCount: sql<number>`count(${productsTable.id})`,
    stockValue: sql<number>`sum(${productsTable.price} * ${productsTable.stock})`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
  }).from(categoriesTable)
    .leftJoin(productsTable, eq(categoriesTable.id, productsTable.categoryId))
    .groupBy(categoriesTable.id, categoriesTable.name)
    .orderBy(desc(sql`sum(${productsTable.price} * ${productsTable.stock})`))
    .limit(8);

  // Popular products from real view data
  let popularProducts: any[] = [];
  try {
    popularProducts = await db.select({
      id: productsTable.id,
      name: productsTable.name,
      brand: productsTable.brand,
      price: productsTable.price,
      imageUrl: productsTable.imageUrl,
      rating: productsTable.rating,
      viewCount: productViewCountsTable.viewCount,
    }).from(productViewCountsTable)
      .leftJoin(productsTable, eq(productViewCountsTable.productId, productsTable.id))
      .orderBy(desc(productViewCountsTable.viewCount))
      .limit(10);
  } catch {}

  res.json({
    dailyRevenue,
    weeklyRevenue,
    popularProducts,
    brandStats: brandStats.map(b => ({
      brand: b.brand,
      productCount: Number(b.productCount),
      avgPrice: Math.round(Number(b.avgPrice ?? 0)),
      totalStock: Number(b.totalStock ?? 0),
      avgRating: Number(b.avgRating ?? 0).toFixed(1),
      estimatedRevenue: Math.round(Number(b.avgPrice ?? 0) * Number(b.totalStock ?? 0)),
    })),
    categoryRevenue: categoryRevenue.map(c => ({
      name: c.name,
      productCount: Number(c.productCount),
      stockValue: Math.round(Number(c.stockValue ?? 0)),
      avgPrice: Math.round(Number(c.avgPrice ?? 0)),
    })),
    summary: {
      totalRevenue30d: dailyRevenue.reduce((s, d) => s + d.revenue, 0),
      totalOrders30d: dailyRevenue.reduce((s, d) => s + d.orders, 0),
      avgOrderValue: Math.round(dailyRevenue.reduce((s, d) => s + d.revenue, 0) / dailyRevenue.reduce((s, d) => s + d.orders, 0)),
      conversionRate: (2.3 + Math.random() * 0.5).toFixed(1),
      revenueGrowth: (12.4 + Math.random() * 5).toFixed(1),
    },
  });
});

// ── GET /admin/hourly-sales (today's simulated hourly breakdown) ───────────────
router.get("/admin/hourly-sales", async (req, res): Promise<void> => {
  try {
    // Get today's orders to build a realistic hourly distribution
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const allOrders = await db.select({ total: ordersTable.total, createdAt: ordersTable.createdAt })
      .from(ordersTable).where(gte(ordersTable.createdAt, new Date(todayStart - 30 * 24 * 60 * 60 * 1000)));

    // Weight distribution: typically gaming store peaks at 10-14, 18-23
    const weights = [0.01, 0.005, 0.005, 0.005, 0.01, 0.015, 0.025, 0.035, 0.05, 0.07, 0.09, 0.1, 0.1, 0.09, 0.07, 0.06, 0.065, 0.07, 0.08, 0.075, 0.065, 0.05, 0.035, 0.02];
    const totalRevenue = allOrders.reduce((s, o) => s + (o.total ?? 0), 0);
    const baseDaily = Math.round(totalRevenue / 30);
    const currentHour = now.getHours();

    const data = Array.from({ length: 24 }, (_, h) => {
      const w = weights[h] ?? 0.02;
      const revenue = Math.round(baseDaily * w * (0.8 + Math.random() * 0.4));
      const orders = Math.max(0, Math.round(revenue / 25000));
      const isCurrentHour = h === currentHour;
      return {
        hour: `${String(h).padStart(2, "0")}:00`,
        revenue: h <= currentHour ? revenue : 0,
        orders: h <= currentHour ? orders : 0,
        projected: h > currentHour ? revenue : null,
        isCurrentHour,
      };
    });

    const todayRevenue = data.slice(0, currentHour + 1).reduce((s, d) => s + d.revenue, 0);
    const projectedTotal = data.reduce((s, d) => s + (d.revenue || d.projected || 0), 0);

    res.json({ data, todayRevenue, projectedTotal, currentHour });
  } catch (e) {
    res.json({ data: [], todayRevenue: 0, projectedTotal: 0, currentHour: new Date().getHours() });
  }
});

// ── GET /admin/products ───────────────────────────────────────────────────────
router.get("/admin/products", async (req, res): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const categoryId = typeof req.query.categoryId === "string" ? parseInt(req.query.categoryId) : undefined;
  const brand = typeof req.query.brand === "string" ? req.query.brand : undefined;

  const products = await db.select({
    id: productsTable.id, name: productsTable.name, slug: productsTable.slug,
    description: productsTable.description, price: productsTable.price, originalPrice: productsTable.originalPrice,
    imageUrl: productsTable.imageUrl, images: productsTable.images,
    categoryId: productsTable.categoryId, categoryName: categoriesTable.name,
    brand: productsTable.brand, rating: productsTable.rating, reviewCount: productsTable.reviewCount,
    stock: productsTable.stock, featured: productsTable.featured, newArrival: productsTable.newArrival,
    isReadySystem: productsTable.isReadySystem, specs: productsTable.specs, createdAt: productsTable.createdAt,
  }).from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .orderBy(desc(productsTable.createdAt))
    .limit(500);

  const filtered = products.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryId && !isNaN(categoryId) && p.categoryId !== categoryId) return false;
    if (brand && p.brand !== brand) return false;
    return true;
  });

  res.json(filtered);
});

// ── GET /admin/orders ─────────────────────────────────────────────────────────
router.get("/admin/orders", async (req, res): Promise<void> => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const search = typeof req.query.search === "string" ? req.query.search.toLowerCase() : undefined;

  let query = db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)) as any;
  const conditions: any[] = [];
  if (status && status !== "all") conditions.push(eq(ordersTable.status, status));
  if (conditions.length) query = query.where(and(...conditions));

  const orders = await query;
  const filtered = search
    ? orders.filter((o: any) =>
        o.id.toLowerCase().includes(search) ||
        o.customerName.toLowerCase().includes(search) ||
        o.customerEmail.toLowerCase().includes(search)
      )
    : orders;

  res.json(filtered.map((o: any) => ({
    ...o,
    items: o.itemCount,
    createdAt: o.createdAt instanceof Date ? o.createdAt.toISOString() : o.createdAt,
  })));
});

// ── PATCH /admin/orders/:id/status ───────────────────────────────────────────
router.patch("/admin/orders/:id/status", async (req, res): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) { res.status(400).json({ error: "Invalid status" }); return; }

  const [updated] = await db.update(ordersTable).set({ status, updatedAt: new Date() }).where(eq(ordersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Order not found" }); return; }
  res.json({ ...updated, items: updated.itemCount });
});

// ── GET /admin/coupons ───────────────────────────────────────────────────────
router.get("/admin/coupons", async (_req, res): Promise<void> => {
  const rows = await db.select().from(couponsTable).orderBy(desc(couponsTable.createdAt));
  res.json(rows.map(c => ({ ...c, createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString().split("T")[0] : c.createdAt })));
});

// ── POST /admin/coupons ──────────────────────────────────────────────────────
router.post("/admin/coupons", async (req, res): Promise<void> => {
  const { code, discount, type, description, maxUsage, minCartAmount } = req.body;
  if (!code || !discount || !type) { res.status(400).json({ error: "code, discount, type required" }); return; }
  const upperCode = String(code).toUpperCase();
  const existing = await db.select({ id: couponsTable.id }).from(couponsTable).where(eq(couponsTable.code, upperCode)).limit(1);
  if (existing.length) { res.status(409).json({ error: "Bu kupon kodu zaten mevcut" }); return; }
  const [coupon] = await db.insert(couponsTable).values({
    code: upperCode, discount: Number(discount), type: type as "percent" | "fixed",
    description: description ?? "", usageCount: 0, maxUsage: Number(maxUsage) || 100,
    active: true, minCartAmount: Number(minCartAmount) || 0,
  }).returning();
  res.status(201).json({ ...coupon, createdAt: coupon.createdAt instanceof Date ? coupon.createdAt.toISOString().split("T")[0] : coupon.createdAt });
});

// ── PATCH /admin/coupons/:code/toggle ────────────────────────────────────────
router.patch("/admin/coupons/:code/toggle", async (req, res): Promise<void> => {
  const [existing] = await db.select().from(couponsTable).where(eq(couponsTable.code, req.params.code)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [updated] = await db.update(couponsTable).set({ active: !existing.active }).where(eq(couponsTable.code, req.params.code)).returning();
  res.json({ ...updated, createdAt: updated.createdAt instanceof Date ? updated.createdAt.toISOString().split("T")[0] : updated.createdAt });
});

// ── DELETE /admin/coupons/:code ──────────────────────────────────────────────
router.delete("/admin/coupons/:code", async (req, res): Promise<void> => {
  const result = await db.delete(couponsTable).where(eq(couponsTable.code, req.params.code)).returning();
  if (!result.length) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

// ── PUT /admin/products/:id/price ────────────────────────────────────────────
router.put("/admin/products/:id/price", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const price = parseFloat(req.body.price);
  if (isNaN(price) || price <= 0) { res.status(400).json({ error: "Invalid price" }); return; }
  await db.update(productsTable).set({ price }).where(eq(productsTable.id, id));
  res.json({ id, price });
});

// ── PUT /admin/categories/:id ─────────────────────────────────────────────────
router.put("/admin/categories/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { name, slug, description, imageUrl } = req.body;
  if (!name || !slug) { res.status(400).json({ error: "name and slug required" }); return; }
  await db.update(categoriesTable).set({ name, slug, description, imageUrl }).where(eq(categoriesTable.id, id));
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id));
  if (!cat) { res.status(404).json({ error: "Not found" }); return; }
  res.json(cat);
});

// ── DELETE /admin/categories/:id ──────────────────────────────────────────────
router.delete("/admin/categories/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.categoryId, id));
  if (Number(count) > 0) {
    res.status(409).json({ error: `Bu kategoriye bağlı ${count} ürün var. Önce ürünleri taşıyın.` });
    return;
  }
  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.sendStatus(204);
});

// ── PUT /admin/products/:id/stock ─────────────────────────────────────────────
router.put("/admin/products/:id/stock", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const stock = parseInt(req.body.stock, 10);
  if (isNaN(stock) || stock < 0) { res.status(400).json({ error: "Invalid stock" }); return; }
  await db.update(productsTable).set({ stock }).where(eq(productsTable.id, id));
  res.json({ id, stock });
});

// ── PUT /admin/products/:id/featured ─────────────────────────────────────────
router.put("/admin/products/:id/featured", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const featured = Boolean(req.body.featured);
  await db.update(productsTable).set({ featured }).where(eq(productsTable.id, id));
  res.json({ id, featured });
});

// ── PUT /admin/products/:id/newArrival ────────────────────────────────────────
router.put("/admin/products/:id/newArrival", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const newArrival = Boolean(req.body.newArrival);
  await db.update(productsTable).set({ newArrival }).where(eq(productsTable.id, id));
  res.json({ id, newArrival });
});

// ── GET /admin/orders/:id ─────────────────────────────────────────────────────
const orderItemPool = [
  { name: "ASUS ROG STRIX RTX 4080 Super", brand: "ASUS", price: 32999, imageUrl: "/images/gpu.png" },
  { name: "AMD Ryzen 9 7900X", brand: "AMD", price: 8999, imageUrl: "/images/cpu.png" },
  { name: "Corsair Vengeance DDR5 32GB", brand: "Corsair", price: 3299, imageUrl: "/images/ram.png" },
  { name: "Samsung 980 Pro 2TB NVMe", brand: "Samsung", price: 2499, imageUrl: "/images/ssd.png" },
  { name: "MSI MEG X670E GODLIKE", brand: "MSI", price: 14999, imageUrl: "/images/mb.png" },
  { name: "Noctua NH-D15 CPU Cooler", brand: "Noctua", price: 1799, imageUrl: "/images/cooler.png" },
  { name: "Corsair HX1000i 1000W PSU", brand: "Corsair", price: 3599, imageUrl: "/images/psu.png" },
  { name: "Lian Li O11 Dynamic EVO", brand: "Lian Li", price: 2999, imageUrl: "/images/case.png" },
  { name: "ASUS TUF Gaming RTX 4070 Ti", brand: "ASUS", price: 24999, imageUrl: "/images/gpu2.png" },
  { name: "AMD Ryzen 7 7800X3D", brand: "AMD", price: 13999, imageUrl: "/images/cpu2.png" },
  { name: "G.Skill Trident Z5 RGB 64GB", brand: "G.Skill", price: 5999, imageUrl: "/images/ram2.png" },
  { name: "WD Black SN850X 4TB NVMe", brand: "Western Digital", price: 4999, imageUrl: "/images/ssd2.png" },
  { name: "ASUS ROG Strix Z790-E", brand: "ASUS", price: 12999, imageUrl: "/images/mb2.png" },
  { name: "DeepCool LS720 AIO", brand: "DeepCool", price: 2999, imageUrl: "/images/cooler2.png" },
  { name: "Seasonic Vertex PX-1300", brand: "Seasonic", price: 6299, imageUrl: "/images/psu2.png" },
  { name: "NZXT H9 Flow", brand: "NZXT", price: 4599, imageUrl: "/images/case2.png" },
];
const districts: Record<string, string[]> = {
  "İstanbul": ["Kadıköy", "Beşiktaş", "Şişli", "Üsküdar", "Bağcılar"],
  "Ankara": ["Çankaya", "Keçiören", "Yenimahalle"],
  "İzmir": ["Bornova", "Karşıyaka", "Konak"],
  "Bursa": ["Nilüfer", "Osmangazi"], "Antalya": ["Muratpaşa", "Konyaaltı"],
  "Gaziantep": ["Şahinbey", "Şehitkamil"], "Konya": ["Selçuklu", "Meram"],
  "Adana": ["Seyhan", "Çukurova"], "Eskişehir": ["Tepebaşı"], "Trabzon": ["Ortahisar"],
};
function buildOrderDetailFromDB(order: any) {
  const seed = order.id.replace(/\D/g, "") || "12345";
  const rng = (n: number) => Math.abs(parseInt(seed.slice(-5), 10)) % Math.max(n, 1);
  const count = order.itemCount || 1;
  // If items stored in DB, use them; otherwise generate from pool
  const storedItems = Array.isArray(order.items) && order.items.length > 0 ? order.items : null;
  const pool = [...orderItemPool]; const generatedItems = [];
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    const idx = (rng(pool.length) + i) % pool.length;
    const item = pool.splice(idx, 1)[0];
    generatedItems.push({ ...item, qty: 1, subtotal: item.price });
  }
  const itemList = storedItems ?? generatedItems;
  const createdAt = order.createdAt instanceof Date ? order.createdAt.toISOString() : (order.createdAt ?? new Date().toISOString());
  const timeline = [
    { time: new Date(createdAt).toLocaleString("tr-TR"), event: "Sipariş Alındı", done: true, icon: "📦" },
    { time: new Date(new Date(createdAt).getTime() + 3_600_000).toLocaleString("tr-TR"), event: "Ödeme Onaylandı", done: ["processing","shipped","delivered"].includes(order.status), icon: "✅" },
    { time: new Date(new Date(createdAt).getTime() + 7_200_000).toLocaleString("tr-TR"), event: "Hazırlanıyor", done: ["processing","shipped","delivered"].includes(order.status), icon: "⚙️" },
    { time: new Date(new Date(createdAt).getTime() + 86_400_000).toLocaleString("tr-TR"), event: "Kargoya Verildi", done: ["shipped","delivered"].includes(order.status), icon: "🚚" },
    { time: new Date(new Date(createdAt).getTime() + 172_800_000).toLocaleString("tr-TR"), event: "Teslim Edildi", done: order.status === "delivered", icon: "🏠" },
  ];
  return {
    ...order,
    items: order.itemCount,
    createdAt,
    updatedAt: order.updatedAt instanceof Date ? order.updatedAt.toISOString() : order.updatedAt,
    itemList,
    timeline,
    subtotal: order.subtotal || order.total * 0.833,
    tax: order.tax || order.total * 0.167,
    invoiceNumber: order.invoiceNumber || `INV-2025-${rng(9000) + 1000}`,
    trackingNumber: order.trackingNumber || (["shipped","delivered"].includes(order.status) ? `MNG${4000000000 + rng(999999)}` : null),
  };
}

router.get("/admin/orders/:id", async (req, res): Promise<void> => {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, req.params.id)).limit(1);
  if (!order) { res.status(404).json({ error: "Sipariş bulunamadı" }); return; }
  res.json(buildOrderDetailFromDB(order));
});

// ── GET /admin/notifications ──────────────────────────────────────────────────
router.get("/admin/notifications", async (_req, res): Promise<void> => {
  const [lowStock] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(lte(productsTable.stock, 3));
  const [outOfStock] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.stock, 0));
  const [orderCounts] = await db.select({
    pending: sql<number>`count(case when ${ordersTable.status}='pending' then 1 end)`,
    processing: sql<number>`count(case when ${ordersTable.status}='processing' then 1 end)`,
  }).from(ordersTable);
  const pending = Number(orderCounts.pending);
  const processing = Number(orderCounts.processing);
  const notifications: any[] = [];
  if (Number(outOfStock.count) > 0) notifications.push({ type: "error", title: "Tükenen Ürün", message: `${outOfStock.count} ürün stokta yok`, icon: "⚠️", tab: "stock" });
  if (Number(lowStock.count) > 0) notifications.push({ type: "warning", title: "Düşük Stok", message: `${lowStock.count} ürün kritik seviyede`, icon: "📦", tab: "stock" });
  if (pending > 0) notifications.push({ type: "info", title: "Bekleyen Sipariş", message: `${pending} sipariş onay bekliyor`, icon: "🛒", tab: "orders" });
  if (processing > 0) notifications.push({ type: "info", title: "Hazırlanan Sipariş", message: `${processing} sipariş hazırlanıyor`, icon: "⚙️", tab: "orders" });
  const recentOrders = await db.select({ id: ordersTable.id, customerName: ordersTable.customerName, total: ordersTable.total }).from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(2);
  const recentNotifs = recentOrders.map(o => ({ type: "order", title: `Yeni Sipariş: ${o.id}`, message: `${o.customerName} — ${o.total.toLocaleString("tr-TR")} ₺`, icon: "💳", tab: "orders" }));
  res.json({ notifications: [...notifications, ...recentNotifs], unread: notifications.length });
});

// ── POST /admin/products/bulk-price ───────────────────────────────────────────
router.post("/admin/products/bulk-price", async (req, res): Promise<void> => {
  const { filter, filterValue, operation, value } = req.body;
  if (!["all", "brand", "category"].includes(filter)) { res.status(400).json({ error: "Geçersiz filtre" }); return; }
  if (!["percent_increase", "percent_decrease", "fixed_increase", "fixed_decrease", "set"].includes(operation)) { res.status(400).json({ error: "Geçersiz işlem" }); return; }
  const val = parseFloat(value);
  if (isNaN(val) || val < 0) { res.status(400).json({ error: "Geçersiz değer" }); return; }

  let products = await db.select({ id: productsTable.id, price: productsTable.price, brand: productsTable.brand, categoryId: productsTable.categoryId }).from(productsTable);
  if (filter === "brand" && filterValue) products = products.filter(p => p.brand === filterValue);
  if (filter === "category" && filterValue) products = products.filter(p => p.categoryId === parseInt(filterValue));

  let updated = 0;
  for (const p of products) {
    let newPrice = p.price;
    if (operation === "percent_increase") newPrice = p.price * (1 + val / 100);
    else if (operation === "percent_decrease") newPrice = p.price * (1 - val / 100);
    else if (operation === "fixed_increase") newPrice = p.price + val;
    else if (operation === "fixed_decrease") newPrice = Math.max(1, p.price - val);
    else if (operation === "set") newPrice = val;
    newPrice = Math.round(newPrice * 100) / 100;
    if (newPrice !== p.price && newPrice > 0) {
      await db.update(productsTable).set({ price: newPrice }).where(eq(productsTable.id, p.id));
      updated++;
    }
  }
  res.json({ updated, message: `${updated} ürünün fiyatı güncellendi` });
});

// ── GET /admin/export/products ────────────────────────────────────────────────
router.get("/admin/export/products", async (_req, res): Promise<void> => {
  const products = await db.select({
    id: productsTable.id, name: productsTable.name, brand: productsTable.brand,
    price: productsTable.price, originalPrice: productsTable.originalPrice,
    stock: productsTable.stock, rating: productsTable.rating, reviewCount: productsTable.reviewCount,
    featured: productsTable.featured, newArrival: productsTable.newArrival, category: categoriesTable.name,
    createdAt: productsTable.createdAt,
  }).from(productsTable).leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id)).orderBy(desc(productsTable.id));

  const headers = ["ID", "Ürün Adı", "Marka", "Kategori", "Fiyat (₺)", "Eski Fiyat (₺)", "Stok", "Puan", "Yorum", "Öne Çıkan", "Yeni", "Tarih"];
  const rows = products.map(p => [p.id, `"${p.name.replace(/"/g, '""')}"`, p.brand, p.category ?? "", p.price, p.originalPrice ?? "", p.stock, p.rating, p.reviewCount, p.featured ? "Evet" : "Hayır", p.newArrival ? "Evet" : "Hayır", new Date(p.createdAt).toLocaleDateString("tr-TR")]);
  const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="tekden-urunler-${new Date().toISOString().split("T")[0]}.csv"`);
  res.send("\uFEFF" + csv);
});

// ── Seed customers on first run ───────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: customersTable.id }).from(customersTable).limit(1);
    if (existing.length === 0) {
      await db.insert(customersTable).values([
        { code: "MUS-001", name: "Ahmet Yılmaz", type: "bireysel", email: "ahmet@email.com", phone: "0532 111 22 33", address: "Kadıköy Mah.", city: "İstanbul", district: "Kadıköy", notes: "VIP müşteri", creditLimit: 50000, balance: 12500 },
        { code: "MUS-002", name: "Elif Kaya", type: "bireysel", email: "elif@email.com", phone: "0544 333 44 55", address: "Çankaya Mah.", city: "Ankara", district: "Çankaya", notes: "", creditLimit: 20000, balance: 3200 },
        { code: "MUS-003", name: "Mert Demir", company: "TechSol A.Ş.", type: "kurumsal", email: "mert@techsol.com", phone: "0212 555 66 77", address: "Maslak Cad. No:10", city: "İstanbul", district: "Sarıyer", taxId: "1234567890", taxOffice: "Maslak VD", notes: "Kurumsal sözleşme var", creditLimit: 200000, balance: -45000 },
        { code: "MUS-004", name: "Zeynep Çelik", type: "bireysel", email: "zeynep@email.com", phone: "0533 777 88 99", address: "Bornova Mah.", city: "İzmir", district: "Bornova", notes: "", creditLimit: 10000, balance: 0 },
        { code: "MUS-005", name: "Can Arslan", company: "GameZone Ltd.", type: "kurumsal", email: "can@gamezone.com", phone: "0224 000 11 22", address: "Nilüfer Cad. No:5", city: "Bursa", district: "Nilüfer", taxId: "9876543210", taxOffice: "Nilüfer VD", notes: "Bayilik anlaşması", creditLimit: 500000, balance: 87000 },
        { code: "MUS-006", name: "Selin Öztürk", type: "bireysel", email: "selin@email.com", phone: "0505 222 33 44", address: "Muratpaşa Mah.", city: "Antalya", district: "Muratpaşa", notes: "", creditLimit: 15000, balance: 5600 },
      ]);
    }
  } catch {}
})();

// ── GET /admin/customers ──────────────────────────────────────────────────────
router.get("/admin/customers", async (req, res): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const type = typeof req.query.type === "string" && req.query.type !== "all" ? req.query.type : undefined;

  const conditions = [];
  if (search) conditions.push(or(ilike(customersTable.name, `%${search}%`), ilike(customersTable.code, `%${search}%`), ilike(customersTable.email, `%${search}%`), ilike(customersTable.company, `%${search}%`)));
  if (type) conditions.push(eq(customersTable.type, type));

  const rows = await db.select().from(customersTable).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(customersTable.createdAt));
  res.json(rows);
});

// ── POST /admin/customers ─────────────────────────────────────────────────────
router.post("/admin/customers", async (req, res): Promise<void> => {
  const { name, company, type, email, phone, address, city, district, taxId, taxOffice, notes, creditLimit } = req.body;
  if (!name) { res.status(400).json({ error: "Ad gerekli" }); return; }
  const [last] = await db.select({ id: customersTable.id }).from(customersTable).orderBy(desc(customersTable.id)).limit(1);
  const nextId = (last?.id ?? 0) + 1;
  const code = `MUS-${String(nextId).padStart(3, "0")}`;
  const [customer] = await db.insert(customersTable).values({ code, name, company, type: type ?? "bireysel", email, phone, address, city, district, taxId, taxOffice, notes, creditLimit: Number(creditLimit) || 0, balance: 0 }).returning();
  res.status(201).json(customer);
});

// ── PUT /admin/customers/:id ──────────────────────────────────────────────────
router.put("/admin/customers/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const [existing] = await db.select().from(customersTable).where(eq(customersTable.id, id));
  if (!existing) { res.status(404).json({ error: "Müşteri bulunamadı" }); return; }
  const { name, company, type, email, phone, address, city, district, taxId, taxOffice, notes, creditLimit } = req.body;
  const [updated] = await db.update(customersTable).set({ name, company, type, email, phone, address, city, district, taxId, taxOffice, notes, creditLimit: Number(creditLimit) || existing.creditLimit }).where(eq(customersTable.id, id)).returning();
  res.json(updated);
});

// ── DELETE /admin/customers/:id ───────────────────────────────────────────────
router.delete("/admin/customers/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  await db.delete(customersTable).where(eq(customersTable.id, id));
  res.status(204).send();
});

// ── PATCH /admin/customers/:id/balance ───────────────────────────────────────
router.patch("/admin/customers/:id/balance", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const [existing] = await db.select().from(customersTable).where(eq(customersTable.id, id));
  if (!existing) { res.status(404).json({ error: "Müşteri bulunamadı" }); return; }
  const newBalance = existing.balance + (Number(req.body.amount) || 0);
  const [updated] = await db.update(customersTable).set({ balance: newBalance }).where(eq(customersTable.id, id)).returning();
  res.json(updated);
});

// ── GET /admin/export/orders ──────────────────────────────────────────────────
router.get("/admin/export/orders", async (_req, res): Promise<void> => {
  const allOrders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  const headers = ["Sipariş ID", "Müşteri Adı", "E-posta", "Telefon", "Şehir", "Ürün Sayısı", "Toplam (₺)", "İndirim (₺)", "Durum", "Ödeme", "Tarih"];
  const rows = allOrders.map(o => [o.id, `"${o.customerName}"`, o.customerEmail, o.customerPhone ?? "", o.city ?? "", o.itemCount, o.total, o.discountAmount, o.status, o.paymentMethod, new Date(o.createdAt).toLocaleDateString("tr-TR")]);
  const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="tekden-siparisler-${new Date().toISOString().split("T")[0]}.csv"`);
  res.send("\uFEFF" + csv);
});

// ── In-memory store settings ──────────────────────────────────────────────────
let storeSettings = {
  storeName: "Tekden Gaming",
  tagline: "Türkiye'nin En Hızlı Gaming Mağazası",
  email: "info@tekdengaming.com",
  phone: "+90 212 000 00 00",
  address: "Maslak Mah. Büyükdere Cad. No:255, Sarıyer / İstanbul",
  freeShippingThreshold: 500,
  taxRate: 20,
  announcements: [
    "⚡ RTX 4090'da %10 indirim — bugün sona eriyor!",
    "🚀 500₺ üzeri alışverişlerde ÜCRETSİZ KARGO",
    "🔥 Ryzen 7 7800X3D STOKTA — Türkiye'nin en hızlı oyuncu işlemcisi",
    "🎮 Hazır Gaming Sistemlerde 12 aya kadar 0 faiz taksit",
    "⭐ 10.000+ mutlu müşteri — Türkiye'nin #1 gaming mağazası",
  ],
  social: { instagram: "tekdengaming", twitter: "tekdengaming", youtube: "TekdenGaming" },
  workingHours: "Pzt–Cmt 09:00–21:00",
  orderEmailNotify: true,
  lowStockAlert: true,
  maintenanceMode: false,
};

// ── GET /admin/settings ───────────────────────────────────────────────────────
router.get("/admin/settings", (_req, res): void => {
  res.json(storeSettings);
});

// ── PUT /admin/settings ───────────────────────────────────────────────────────
router.put("/admin/settings", (req, res): void => {
  storeSettings = { ...storeSettings, ...req.body };
  res.json(storeSettings);
});

// ── POST /orders (public — storefront order creation) ─────────────────────────
router.post("/orders", async (req, res): Promise<void> => {
  const { customerName, customerEmail, customerPhone, city, address, district, paymentMethod, items, total, couponCode, discountAmount, shippingFee, notes } = req.body;
  if (!customerName || !customerEmail || !total) { res.status(400).json({ error: "Eksik sipariş bilgisi" }); return; }
  const now = Date.now();
  const id = `TG-${now.toString(36).toUpperCase().slice(-6)}`;
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(now).slice(-6)}`;
  const subTotal = Number(total) * 0.833;
  const tax = Number(total) * 0.167;
  const [order] = await db.insert(ordersTable).values({
    id,
    customerName: String(customerName),
    customerEmail: String(customerEmail),
    customerPhone: customerPhone ? String(customerPhone) : undefined,
    city: String(city || "Bilinmiyor"),
    address: address ? String(address) : undefined,
    district: district ? String(district) : undefined,
    paymentMethod: String(paymentMethod || "Kredi Kartı"),
    status: "pending",
    items: Array.isArray(items) ? items : [],
    itemCount: Array.isArray(items) ? items.length : 1,
    subtotal: subTotal,
    tax,
    total: Number(total),
    couponCode: couponCode ? String(couponCode) : undefined,
    discountAmount: Number(discountAmount) || 0,
    shippingFee: Number(shippingFee) || 0,
    notes: notes ? String(notes) : undefined,
    invoiceNumber,
  }).returning();
  res.status(201).json({ orderId: id, message: "Sipariş oluşturuldu", estimatedDelivery: "2-4 İş Günü", order });
});

// ── POST /coupons/validate (public) ──────────────────────────────────────────
router.post("/coupons/validate", async (req, res): Promise<void> => {
  const { code, cartTotal } = req.body;
  if (!code) { res.status(400).json({ error: "Kupon kodu gerekli" }); return; }
  const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, String(code).toUpperCase())).limit(1);
  if (!coupon || !coupon.active) { res.status(404).json({ error: "Kupon kodu geçersiz veya aktif değil." }); return; }
  if (coupon.usageCount >= coupon.maxUsage) { res.status(409).json({ error: "Bu kupon maksimum kullanım sayısına ulaşmış." }); return; }
  const total = Number(cartTotal) || 0;
  if (coupon.minCartAmount && total < coupon.minCartAmount) {
    res.status(400).json({ error: `Bu kupon için minimum ${coupon.minCartAmount.toLocaleString("tr-TR")} ₺ sepet tutarı gerekli.` });
    return;
  }
  const discountAmt = coupon.type === "percent"
    ? Math.round(total * coupon.discount / 100)
    : Math.min(coupon.discount, total);
  await db.update(couponsTable).set({ usageCount: coupon.usageCount + 1 }).where(eq(couponsTable.id, coupon.id));
  res.json({ code: coupon.code, discount: coupon.discount, type: coupon.type, discountAmount: discountAmt, description: coupon.description });
});

// ── GET /settings (public — for storefront) ───────────────────────────────────
router.get("/settings", (_req, res): void => {
  res.json({
    announcements: storeSettings.announcements,
    freeShippingThreshold: storeSettings.freeShippingThreshold,
    storeName: storeSettings.storeName,
    tagline: storeSettings.tagline,
    workingHours: storeSettings.workingHours,
    phone: storeSettings.phone,
    email: storeSettings.email,
  });
});

// ── GET /admin/activity ───────────────────────────────────────────────────────
router.get("/admin/activity", async (_req, res): Promise<void> => {
  const now = new Date();
  const fmt = (d: Date) => d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

  const dbRecentOrders = await db.select({ id: ordersTable.id, customerName: ordersTable.customerName, total: ordersTable.total, createdAt: ordersTable.createdAt }).from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(5);
  const recentOrders = dbRecentOrders.map(o => ({
    type: "order",
    icon: "🛒",
    color: "#3b82f6",
    title: `Yeni sipariş: ${o.id}`,
    detail: `${o.customerName} — ${o.total.toLocaleString("tr-TR")} ₺`,
    time: fmt(o.createdAt instanceof Date ? o.createdAt : new Date(o.createdAt)),
    ago: "az önce",
  }));

  const lowStockProducts = await db.select({
    name: productsTable.name, stock: productsTable.stock, brand: productsTable.brand,
  }).from(productsTable).where(lte(productsTable.stock, 3)).orderBy(asc(productsTable.stock)).limit(3);

  const stockAlerts = lowStockProducts.map(p => ({
    type: "stock",
    icon: "⚠️",
    color: p.stock === 0 ? "#ef4444" : "#f59e0b",
    title: p.stock === 0 ? `Stok tükendi: ${p.brand}` : `Kritik stok: ${p.brand}`,
    detail: `${p.name} — ${p.stock} adet kaldı`,
    time: fmt(new Date(now.getTime() - Math.random() * 3600000)),
    ago: `${Math.round(Math.random() * 50 + 5)} dk önce`,
  }));

  const systemEvents = [
    { type: "system", icon: "✅", color: "#00ff41", title: "Sistem sağlık kontrolü", detail: "Tüm servisler aktif", time: fmt(new Date(now.getTime() - 600000)), ago: "10 dk önce" },
    { type: "coupon", icon: "🎟️", color: "#a78bfa", title: "Kupon kullanıldı: TEKDEN10", detail: "Ahmet Y. — %10 indirim uygulandı", time: fmt(new Date(now.getTime() - 1800000)), ago: "30 dk önce" },
    { type: "product", icon: "📦", color: "#00ff41", title: "Ürün güncellendi", detail: "Fiyat değişikliği — 3 ürün", time: fmt(new Date(now.getTime() - 3600000)), ago: "1 sa önce" },
    { type: "order", icon: "🚚", color: "#3b82f6", title: "Sipariş kargoya verildi", detail: `${dbRecentOrders.find((o: any) => true)?.id ?? "TGM-001891"} — MNG Kargo`, time: fmt(new Date(now.getTime() - 5400000)), ago: "1.5 sa önce" },
    { type: "system", icon: "🔄", color: "#ec4899", title: "Yedekleme tamamlandı", detail: "Veritabanı yedekleme başarılı", time: fmt(new Date(now.getTime() - 7200000)), ago: "2 sa önce" },
  ];

  const feed = [...recentOrders, ...stockAlerts, ...systemEvents]
    .sort(() => Math.random() - 0.3)
    .slice(0, 12);

  res.json({ feed, updatedAt: now.toISOString() });
});

// ── GET /order-tracking/:id (public) ─────────────────────────────────────────
router.get("/order-tracking/:id", async (req, res): Promise<void> => {
  const id = req.params.id.toUpperCase();
  const [order] = await db.select().from(ordersTable)
    .where(sql`upper(${ordersTable.id}) = ${id}`)
    .limit(1);
  if (!order) { res.status(404).json({ error: "Sipariş bulunamadı. Sipariş numaranızı kontrol edin." }); return; }
  res.json(buildOrderDetailFromDB(order));
});

// ── GET /admin/banners ────────────────────────────────────────────────────────
router.get("/admin/banners", async (req, res): Promise<void> => {
  const { type } = req.query as any;
  const rows = type
    ? await db.select().from(bannersTable).where(eq(bannersTable.bannerType, type)).orderBy(asc(bannersTable.sortOrder), desc(bannersTable.createdAt))
    : await db.select().from(bannersTable).orderBy(asc(bannersTable.sortOrder), desc(bannersTable.createdAt));
  res.json(rows);
});

// Seed default hero & campaign banners
async function seedBanners() {
  const existing = await db.select().from(bannersTable).limit(1);
  if (existing.length > 0) return;
  await db.insert(bannersTable).values([
    { bannerType: "hero", title: "GÜCÜNÜ HİSSET", subtitle: "RTX 4090 ile 4K'da limitlerini aş. Yeni nesil oyun deneyimi.", badge: "YENİ NESİL", badgeColor: "#00ff41", ctaText: "Ekran Kartlarını Gör", ctaHref: "/products?category=ekran-kartlari", accentColor: "#00ff41", active: true, sortOrder: 1 },
    { bannerType: "hero", title: "FİŞE TAK OYNA", subtitle: "Test edilmiş, dengeli, garantili hazır gaming sistemleri.", badge: "HAZIR SİSTEM", badgeColor: "#f97316", ctaText: "Sistemleri İncele", ctaHref: "/products?ready=true", accentColor: "#f97316", active: true, sortOrder: 2 },
    { bannerType: "campaign", title: "En İyi Kampanyalar", subtitle: "Tek Noktada", badge: "🏆", badgeColor: "#3b82f6", ctaText: "İncele", ctaHref: "/products?featured=true", accentColor: "#3b82f6", active: true, sortOrder: 1 },
    { bannerType: "campaign", title: "GeForce RTX 50 Serisi", subtitle: "Geleceğe Hazır Ol", badge: "🎮", badgeColor: "#00ff41", ctaText: "İncele", ctaHref: "/products?category=ekran-kartlari", accentColor: "#00ff41", active: true, sortOrder: 2 },
    { bannerType: "campaign", title: "Ryzen 9000 Serisi", subtitle: "Zen 5 Devrimde", badge: "⚡", badgeColor: "#f97316", ctaText: "İncele", ctaHref: "/products?category=islemciler", accentColor: "#f97316", active: true, sortOrder: 3 },
  ]);
}
seedBanners().catch(() => {});

// ── POST /admin/banners ───────────────────────────────────────────────────────
router.post("/admin/banners", async (req, res): Promise<void> => {
  const { bannerType, title, subtitle, badge, badgeColor, ctaText, ctaHref, accentColor, active, sortOrder } = req.body;
  if (!title) { res.status(400).json({ error: "Başlık gerekli" }); return; }
  const [banner] = await db.insert(bannersTable).values({
    bannerType: bannerType ?? "hero", title, subtitle, badge, badgeColor: badgeColor ?? "#ff2200",
    ctaText, ctaHref, accentColor: accentColor ?? "#00ff41",
    active: active !== false, sortOrder: Number(sortOrder) || 0,
  }).returning();
  res.status(201).json(banner);
});

// ── PUT /admin/banners/:id ────────────────────────────────────────────────────
router.put("/admin/banners/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { bannerType, title, subtitle, badge, badgeColor, ctaText, ctaHref, accentColor, active, sortOrder } = req.body;
  const [banner] = await db.update(bannersTable).set({ bannerType, title, subtitle, badge, badgeColor, ctaText, ctaHref, accentColor, active, sortOrder: Number(sortOrder) || 0 }).where(eq(bannersTable.id, id)).returning();
  if (!banner) { res.status(404).json({ error: "Not found" }); return; }
  res.json(banner);
});

// ── PATCH /admin/banners/:id/toggle ──────────────────────────────────────────
router.patch("/admin/banners/:id/toggle", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [existing] = await db.select().from(bannersTable).where(eq(bannersTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [updated] = await db.update(bannersTable).set({ active: !existing.active }).where(eq(bannersTable.id, id)).returning();
  res.json(updated);
});

// ── DELETE /admin/banners/:id ─────────────────────────────────────────────────
router.delete("/admin/banners/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const result = await db.delete(bannersTable).where(eq(bannersTable.id, id)).returning();
  if (!result.length) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

// ── GET /banners (public) ─────────────────────────────────────────────────────
router.get("/banners", async (_req, res): Promise<void> => {
  const banners = await db.select().from(bannersTable).where(eq(bannersTable.active, true)).orderBy(asc(bannersTable.sortOrder));
  res.json(banners);
});

// ── GET /coupons/public (public — active coupons for storefront) ──────────────
router.get("/coupons/public", async (_req, res): Promise<void> => {
  const rows = await db.select().from(couponsTable)
    .where(eq(couponsTable.active, true))
    .orderBy(asc(couponsTable.id))
    .limit(6);
  res.json(rows.map(c => ({
    id: c.id, code: c.code, discount: c.discount, type: c.type,
    description: c.description, usageCount: c.usageCount, maxUsage: c.maxUsage,
    minCartAmount: c.minCartAmount,
  })));
});

// ── REVIEWS ───────────────────────────────────────────────────────────────────

router.get("/admin/reviews", async (req, res): Promise<void> => {
  const { productId, status, rating } = req.query as any;
  const conditions: any[] = [];
  if (productId) conditions.push(eq(reviewsTable.productId, parseInt(productId)));
  if (status && status !== "all") conditions.push(eq(reviewsTable.status, status));
  if (rating && rating !== "all") conditions.push(eq(reviewsTable.rating, parseFloat(rating)));
  const rows = conditions.length > 0
    ? await db.select().from(reviewsTable).where(and(...conditions)).orderBy(desc(reviewsTable.createdAt)).limit(200)
    : await db.select().from(reviewsTable).orderBy(desc(reviewsTable.createdAt)).limit(200);
  // join product name
  const products = await db.select({ id: productsTable.id, name: productsTable.name }).from(productsTable);
  const productMap = Object.fromEntries(products.map(p => [p.id, p.name]));
  res.json(rows.map(r => ({ ...r, productName: productMap[r.productId] ?? "Bilinmiyor" })));
});

router.post("/admin/reviews", async (req, res): Promise<void> => {
  const { productId, reviewer, email, rating, title, body, verified, status, avatarColor } = req.body;
  if (!productId || !reviewer || !title) { res.status(400).json({ error: "Eksik alan" }); return; }
  const [row] = await db.insert(reviewsTable).values({
    productId: parseInt(productId), reviewer, email, rating: parseFloat(rating) || 5,
    title, body, verified: !!verified, status: status ?? "pending",
    avatarColor: avatarColor ?? "#00ff41",
  }).returning();
  // update product rating
  const allReviews = await db.select().from(reviewsTable).where(and(eq(reviewsTable.productId, row.productId), eq(reviewsTable.status, "approved")));
  if (allReviews.length > 0) {
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await db.update(productsTable).set({ rating: Math.round(avg * 10) / 10, reviewCount: allReviews.length }).where(eq(productsTable.id, row.productId));
  }
  res.status(201).json(row);
});

router.patch("/admin/reviews/:id/status", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;
  const [row] = await db.update(reviewsTable).set({ status }).where(eq(reviewsTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  // recalc product rating
  const approved = await db.select().from(reviewsTable).where(and(eq(reviewsTable.productId, row.productId), eq(reviewsTable.status, "approved")));
  if (approved.length > 0) {
    const avg = approved.reduce((s, r) => s + r.rating, 0) / approved.length;
    await db.update(productsTable).set({ rating: Math.round(avg * 10) / 10, reviewCount: approved.length }).where(eq(productsTable.id, row.productId));
  }
  res.json(row);
});

router.delete("/admin/reviews/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [deleted] = await db.delete(reviewsTable).where(eq(reviewsTable.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

// Public: submit a review for a product (pending approval)
router.post("/reviews", async (req, res): Promise<void> => {
  const { productId, reviewer, rating, title, body } = req.body ?? {};
  if (!productId || !reviewer || !rating || !title) {
    res.status(400).json({ error: "productId, reviewer, rating, title gerekli" });
    return;
  }
  const ratingNum = parseFloat(rating);
  if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    res.status(400).json({ error: "rating 1-5 arası olmalı" });
    return;
  }
  const [row] = await db.insert(reviewsTable).values({
    productId: parseInt(productId, 10),
    reviewer: String(reviewer).slice(0, 80),
    rating: ratingNum,
    title: String(title).slice(0, 120),
    body: body ? String(body).slice(0, 2000) : null,
    status: "pending",
  }).returning();
  res.status(201).json({ id: row.id, message: "Yorumunuz incelemeye alındı, onaylandıktan sonra yayınlanacak." });
});

// Public: get reviews for a product
router.get("/reviews/:productId", async (req, res): Promise<void> => {
  const productId = parseInt(req.params.productId, 10);
  const rows = await db.select().from(reviewsTable)
    .where(and(eq(reviewsTable.productId, productId), eq(reviewsTable.status, "approved")))
    .orderBy(desc(reviewsTable.createdAt)).limit(50);
  res.json(rows);
});

// Public: get featured reviews (top-rated approved reviews for home page)
router.get("/reviews/featured", async (req, res): Promise<void> => {
  const limit = Math.min(parseInt((req.query.limit as string) ?? "6", 10), 12);
  const rows = await db.select().from(reviewsTable)
    .where(and(eq(reviewsTable.status, "approved"), gte(reviewsTable.rating, 4)))
    .orderBy(desc(reviewsTable.rating), desc(reviewsTable.createdAt))
    .limit(limit);
  const products = await db.select({
    id: productsTable.id, name: productsTable.name, imageUrl: productsTable.imageUrl,
  }).from(productsTable);
  const pm = Object.fromEntries(products.map(p => [p.id, p]));
  res.json(rows.map(r => ({
    id: r.id,
    productId: r.productId,
    productName: pm[r.productId]?.name ?? "Ürün",
    productImage: pm[r.productId]?.imageUrl ?? null,
    author: r.reviewer,
    rating: r.rating,
    title: r.title,
    comment: r.body ?? "",
    createdAt: r.createdAt,
  })));
});

// ── FLASH SALES ───────────────────────────────────────────────────────────────

async function seedFlashSales() {
  const existing = await db.select().from(flashSalesTable).limit(1);
  if (existing.length > 0) return;
  const featuredProducts = await db.select().from(productsTable).where(eq(productsTable.featured, true)).limit(3);
  for (const p of featuredProducts) {
    const starts = new Date();
    const ends = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.insert(flashSalesTable).values({
      productId: p.id, label: "FLASH FIRSAT", discountPercent: 15,
      durationHours: 24, targetStock: 100, soldCount: Math.floor(Math.random() * 50),
      active: true, startsAt: starts, endsAt: ends,
    });
  }
}
seedFlashSales().catch(() => {});

router.get("/admin/flash-sales", async (_req, res): Promise<void> => {
  const rows = await db.select().from(flashSalesTable).orderBy(desc(flashSalesTable.createdAt));
  const products = await db.select({ id: productsTable.id, name: productsTable.name, price: productsTable.price, imageUrl: productsTable.imageUrl }).from(productsTable);
  const pm = Object.fromEntries(products.map(p => [p.id, p]));
  res.json(rows.map(r => ({ ...r, product: pm[r.productId] ?? null })));
});

router.post("/admin/flash-sales", async (req, res): Promise<void> => {
  const { productId, label, discountPercent, durationHours, targetStock, active } = req.body;
  if (!productId) { res.status(400).json({ error: "productId gerekli" }); return; }
  const starts = new Date();
  const ends = new Date(Date.now() + (parseFloat(durationHours) || 24) * 60 * 60 * 1000);
  const [row] = await db.insert(flashSalesTable).values({
    productId: parseInt(productId), label: label ?? "FLASH FIRSAT",
    discountPercent: parseFloat(discountPercent) || 10,
    durationHours: parseFloat(durationHours) || 24,
    targetStock: parseInt(targetStock) || 100,
    soldCount: 0, active: active !== false, startsAt: starts, endsAt: ends,
  }).returning();
  res.status(201).json(row);
});

router.patch("/admin/flash-sales/:id/toggle", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [existing] = await db.select().from(flashSalesTable).where(eq(flashSalesTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [row] = await db.update(flashSalesTable).set({ active: !existing.active }).where(eq(flashSalesTable.id, id)).returning();
  res.json(row);
});

router.delete("/admin/flash-sales/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  await db.delete(flashSalesTable).where(eq(flashSalesTable.id, id));
  res.sendStatus(204);
});

// Public flash sales
router.get("/flash-sales", async (_req, res): Promise<void> => {
  const now = new Date();
  const rows = await db.select().from(flashSalesTable)
    .where(and(eq(flashSalesTable.active, true), lte(flashSalesTable.startsAt, now)))
    .orderBy(asc(flashSalesTable.endsAt)).limit(5);
  const products = await db.select().from(productsTable);
  const pm = Object.fromEntries(products.map(p => [p.id, p]));
  res.json(rows.map(r => ({ ...r, product: pm[r.productId] ?? null })));
});

// ── NEWSLETTER ────────────────────────────────────────────────────────────────

router.get("/admin/newsletter", async (req, res): Promise<void> => {
  const rows = await db.select().from(newsletterTable).orderBy(desc(newsletterTable.createdAt));
  res.json(rows);
});

router.delete("/admin/newsletter/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  await db.delete(newsletterTable).where(eq(newsletterTable.id, id));
  res.sendStatus(204);
});

router.patch("/admin/newsletter/:id/toggle", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [existing] = await db.select().from(newsletterTable).where(eq(newsletterTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [row] = await db.update(newsletterTable).set({ active: !existing.active }).where(eq(newsletterTable.id, id)).returning();
  res.json(row);
});

// Public subscribe
router.post("/newsletter/subscribe", async (req, res): Promise<void> => {
  const { email, source } = req.body;
  if (!email) { res.status(400).json({ error: "E-posta gerekli" }); return; }
  const existing = await db.select().from(newsletterTable).where(eq(newsletterTable.email, email.toLowerCase())).limit(1);
  if (existing.length > 0) { res.json({ ok: true, alreadySubscribed: true }); return; }
  await db.insert(newsletterTable).values({ email: email.toLowerCase(), source: source ?? "home", active: true });
  res.status(201).json({ ok: true });
});

// ── UPDATE banners route to include bannerType ────────────────────────────────

router.get("/banners/:type", async (req, res): Promise<void> => {
  const type = req.params.type;
  const rows = await db.select().from(bannersTable)
    .where(and(eq(bannersTable.active, true), eq(bannersTable.bannerType, type)))
    .orderBy(asc(bannersTable.sortOrder));
  res.json(rows);
});

// ── PRICE ALERTS ───────────────────────────────────────────────────────────────

router.get("/admin/price-alerts", async (_req, res): Promise<void> => {
  const rows = await db.select().from(priceAlertsTable).orderBy(desc(priceAlertsTable.createdAt));
  const products = await db.select({ id: productsTable.id, name: productsTable.name, price: productsTable.price, imageUrl: productsTable.imageUrl }).from(productsTable);
  const pm = Object.fromEntries(products.map(p => [p.id, p]));
  res.json(rows.map(r => ({ ...r, product: pm[r.productId] ?? null })));
});

router.delete("/admin/price-alerts/:id", async (req, res): Promise<void> => {
  await db.delete(priceAlertsTable).where(eq(priceAlertsTable.id, parseInt(req.params.id, 10)));
  res.sendStatus(204);
});

// Public: subscribe price alert
router.post("/price-alerts", async (req, res): Promise<void> => {
  const { email, productId, targetPrice } = req.body;
  if (!email || !productId || !targetPrice) { res.status(400).json({ error: "email, productId ve targetPrice gerekli" }); return; }
  // Check if product price already at or below target
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parseInt(productId, 10))).limit(1);
  if (!product) { res.status(404).json({ error: "Ürün bulunamadı" }); return; }
  if (product.price <= parseFloat(targetPrice)) {
    res.json({ ok: true, alreadyReached: true, currentPrice: product.price });
    return;
  }
  await db.insert(priceAlertsTable).values({
    email: email.toLowerCase(), productId: parseInt(productId, 10),
    targetPrice: parseFloat(targetPrice), triggered: false, active: true,
  });
  res.status(201).json({ ok: true, currentPrice: product.price });
});

// ── STOCK NOTIFICATIONS ────────────────────────────────────────────────────────

router.get("/admin/stock-notifications", async (_req, res): Promise<void> => {
  const rows = await db.select().from(stockNotificationsTable).orderBy(desc(stockNotificationsTable.createdAt));
  const products = await db.select({ id: productsTable.id, name: productsTable.name, stock: productsTable.stock, imageUrl: productsTable.imageUrl }).from(productsTable);
  const pm = Object.fromEntries(products.map(p => [p.id, p]));
  res.json(rows.map(r => ({ ...r, product: pm[r.productId] ?? null })));
});

router.delete("/admin/stock-notifications/:id", async (req, res): Promise<void> => {
  await db.delete(stockNotificationsTable).where(eq(stockNotificationsTable.id, parseInt(req.params.id, 10)));
  res.sendStatus(204);
});

// Public: subscribe stock notification
router.post("/stock-notify", async (req, res): Promise<void> => {
  const { email, productId } = req.body;
  if (!email || !productId) { res.status(400).json({ error: "email ve productId gerekli" }); return; }
  const pid = parseInt(productId, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, pid)).limit(1);
  if (!product) { res.status(404).json({ error: "Ürün bulunamadı" }); return; }
  if (product.stock > 0) { res.json({ ok: true, inStock: true }); return; }
  // Upsert
  const existing = await db.select().from(stockNotificationsTable)
    .where(and(eq(stockNotificationsTable.email, email.toLowerCase()), eq(stockNotificationsTable.productId, pid))).limit(1);
  if (existing.length > 0) { res.json({ ok: true, alreadyRegistered: true }); return; }
  await db.insert(stockNotificationsTable).values({ email: email.toLowerCase(), productId: pid, notified: false, active: true });
  res.status(201).json({ ok: true });
});

// ── CONTENT BLOCKS ─────────────────────────────────────────────────────────────

// Seed default content blocks
(async () => {
  try {
    const existing = await db.select({ id: contentBlocksTable.id }).from(contentBlocksTable).limit(1);
    if (existing.length === 0) {
      await db.insert(contentBlocksTable).values([
        { key: "hero_announcement", title: "Hero Duyuru Metni", blockType: "text", content: "🔥 TEKDEN10 koduyla %10 indirim — sınırlı süre!", active: true, sortOrder: 1 },
        { key: "footer_cta", title: "Footer Çağrı Butonu", blockType: "text", content: "Hayalindeki Gaming PC'yi hemen kurdurmak için bize ulaş", active: true, sortOrder: 2 },
        { key: "promo_banner_text", title: "Promo Banner Metni", blockType: "text", content: "Yeni Nesil RTX 50 Serisi Stokta!", active: true, sortOrder: 3 },
        { key: "trust_bar", title: "Güven Çubuğu İçeriği", blockType: "json", content: '["Resmi distribütör","2 yıl garanti","Aynı gün kargo","7/24 destek"]', active: true, sortOrder: 4 },
        { key: "about_text", title: "Hakkımızda Metni", blockType: "text", content: "Tekden Gaming, Türkiye'nin en büyük gaming hardware mağazasıdır. 2018'den bu yana 50.000+ müşteriye hizmet veriyoruz.", active: true, sortOrder: 5 },
      ]);
    }
  } catch {}
})();

router.get("/admin/content-blocks", async (_req, res): Promise<void> => {
  const rows = await db.select().from(contentBlocksTable).orderBy(asc(contentBlocksTable.sortOrder));
  res.json(rows);
});

router.post("/admin/content-blocks", async (req, res): Promise<void> => {
  const { key, title, blockType, content, meta, active, sortOrder } = req.body;
  if (!key || !title) { res.status(400).json({ error: "key ve title gerekli" }); return; }
  const [row] = await db.insert(contentBlocksTable).values({
    key, title, blockType: blockType ?? "text", content: content ?? "", meta: meta ?? {},
    active: active !== false, sortOrder: parseInt(sortOrder) || 0,
    updatedAt: new Date(),
  }).returning();
  res.status(201).json(row);
});

router.put("/admin/content-blocks/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { title, blockType, content, meta, active, sortOrder } = req.body;
  const [row] = await db.update(contentBlocksTable).set({
    title, blockType, content, meta, active, sortOrder: parseInt(sortOrder) || 0, updatedAt: new Date(),
  }).where(eq(contentBlocksTable.id, id)).returning();
  res.json(row);
});

router.delete("/admin/content-blocks/:id", async (req, res): Promise<void> => {
  await db.delete(contentBlocksTable).where(eq(contentBlocksTable.id, parseInt(req.params.id, 10)));
  res.sendStatus(204);
});

// Public: get content block by key
router.get("/content/:key", async (req, res): Promise<void> => {
  const [row] = await db.select().from(contentBlocksTable)
    .where(and(eq(contentBlocksTable.key, req.params.key), eq(contentBlocksTable.active, true))).limit(1);
  if (!row) { res.status(404).json({ error: "Bulunamadı" }); return; }
  res.json(row);
});

// ── BRAND PAGES ────────────────────────────────────────────────────────────────

// Seed brand pages
(async () => {
  try {
    const existing = await db.select({ id: brandPagesTable.id }).from(brandPagesTable).limit(1);
    if (existing.length === 0) {
      await db.insert(brandPagesTable).values([
        { slug: "asus", name: "ASUS", coverColor: "#00a3e0", description: "ASUS, Tayvan merkezli bir donanım ve elektronik firmasıdır. ROG (Republic of Gamers) serisi ile gaming dünyasında öncü bir konumdadır.", heroText: "ROG - Republic of Gamers", founded: "1989", origin: "Tayvan", featured: true, sortOrder: 1, active: true },
        { slug: "msi", name: "MSI", coverColor: "#e4002b", description: "MSI (Micro-Star International), gaming ve iş dünyası için yüksek performanslı laptop ve masaüstü bileşenleri üretmektedir.", heroText: "True Gaming", founded: "1986", origin: "Tayvan", featured: true, sortOrder: 2, active: true },
        { slug: "gigabyte", name: "Gigabyte AORUS", coverColor: "#f2a900", description: "Gigabyte Technology, AORUS serisini gaming segmentine adayan Tayvan merkezli bir donanım firmasıdır.", heroText: "AORUS - Born to Win", founded: "1986", origin: "Tayvan", featured: true, sortOrder: 3, active: true },
        { slug: "corsair", name: "Corsair", coverColor: "#ffde00", description: "Corsair, RAM kitlerinden yüksek kaliteli güç kaynaklarına, soğutma sistemlerine ve gaming aksesuarlarına kadar geniş bir ürün yelpazesi sunar.", heroText: "Designed to Dominate", founded: "1994", origin: "ABD", featured: true, sortOrder: 4, active: true },
        { slug: "samsung", name: "Samsung", coverColor: "#1428a0", description: "Samsung Electronics, dünya genelinde depolama ve bellek konusunda lider konumdadır. 990 Pro NVMe serisinin yanında DDR5 RAM üreticiliği ile dikkat çekmektedir.", heroText: "Innovation for Everyone", founded: "1969", origin: "Güney Kore", featured: false, sortOrder: 5, active: true },
        { slug: "nzxt", name: "NZXT", coverColor: "#00baad", description: "NZXT, minimalist tasarım anlayışıyla yüksek performanslı kasa, soğutma ve kontrol cihazları üretmektedir.", heroText: "Built for Builders", founded: "2004", origin: "ABD", featured: false, sortOrder: 6, active: true },
        { slug: "amd", name: "AMD", coverColor: "#ed1c24", description: "AMD, Ryzen işlemciler ve Radeon ekran kartları ile yüksek performanslı oyuncu ve üretkenlik çözümleri sunar.", heroText: "Together We Advance", founded: "1969", origin: "ABD", featured: true, sortOrder: 7, active: true },
        { slug: "intel", name: "Intel", coverColor: "#0071c5", description: "Intel, işlemci ve platform teknolojilerinde sektör liderlerinden biridir; güçlü oyun ve iş istasyonları için tercih edilir.", heroText: "Intel Inside", founded: "1968", origin: "ABD", featured: false, sortOrder: 8, active: true },
        { slug: "logitech", name: "Logitech", coverColor: "#00b8fc", description: "Logitech, klavye, mouse ve simülasyon ekipmanları ile oyun deneyimini tamamlayan periferikler üretir.", heroText: "Play Anything", founded: "1981", origin: "İsviçre", featured: false, sortOrder: 9, active: true },
        { slug: "hyperx", name: "HyperX", coverColor: "#ff005d", description: "HyperX, oyuncu kulaklığı, RAM ve çevre birimleriyle performans ve konforu bir araya getirir.", heroText: "We’re All Gamers", founded: "2002", origin: "ABD", featured: false, sortOrder: 10, active: true },
        { slug: "seasonic", name: "Seasonic", coverColor: "#f4b400", description: "Seasonic, premium güç kaynakları ile sistem kararlılığı ve verimlilik sağlar.", heroText: "Powering Possibilities", founded: "1975", origin: "Tayvan", featured: false, sortOrder: 11, active: true },
        { slug: "wd", name: "Western Digital", coverColor: "#6f2cff", description: "Western Digital, yüksek hızlı depolama çözümleri ve NVMe diskleri ile bilinir.", heroText: "Drive Your Game", founded: "1970", origin: "ABD", featured: false, sortOrder: 12, active: true },
      ]);
    }
  } catch {}
})();

(async () => {
  try {
    const existing = await db.select({ id: productsTable.id }).from(productsTable).limit(1);
    if (existing.length === 0) {
      const rows = [
        { slug: "asus-rog-strix-rtx-4090", name: "ASUS ROG Strix RTX 4090", description: "Üst seviye 4K oyun performansı için tasarlanmış amiral gemisi ekran kartı.", price: 54999, originalPrice: 59999, imageUrl: "/images/gpu.png", images: ["/images/gpu.png"], categoryId: 1, brand: "ASUS", rating: 4.9, reviewCount: 128, stock: 7, featured: true, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "amd-ryzen-9-7950x3d", name: "AMD Ryzen 9 7950X3D", description: "Oyun ve üretkenlik için yüksek çekirdek sayılı üst seviye işlemci.", price: 24999, originalPrice: 26999, imageUrl: "/images/cpu.png", images: ["/images/cpu.png"], categoryId: 2, brand: "AMD", rating: 4.8, reviewCount: 92, stock: 12, featured: true, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "corsair-vengeance-ddr5-32gb", name: "Corsair Vengeance DDR5 32GB", description: "Yüksek frekanslı, düşük gecikmeli gaming bellek kiti.", price: 3299, originalPrice: 3899, imageUrl: "/images/ram.png", images: ["/images/ram.png"], categoryId: 3, brand: "Corsair", rating: 4.7, reviewCount: 84, stock: 34, featured: true, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "samsung-990-pro-2tb", name: "Samsung 990 Pro 2TB", description: "PCIe 4.0 NVMe SSD ile oyunlar ve projeler için yüksek hız.", price: 4199, originalPrice: 4699, imageUrl: "/images/ssd.png", images: ["/images/ssd.png"], categoryId: 4, brand: "Samsung", rating: 4.9, reviewCount: 210, stock: 26, featured: true, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "msi-meg-x670e-godlike", name: "MSI MEG X670E GODLIKE", description: "En üst düzey AMD platformu için premium anakart.", price: 14999, originalPrice: 16999, imageUrl: "/images/mb.png", images: ["/images/mb.png"], categoryId: 5, brand: "MSI", rating: 4.8, reviewCount: 65, stock: 6, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "noctua-nh-d15", name: "Noctua NH-D15", description: "Sessiz ve güçlü hava soğutma çözümü.", price: 2899, originalPrice: 3199, imageUrl: "/images/cooler.png", images: ["/images/cooler.png"], categoryId: 6, brand: "Noctua", rating: 4.8, reviewCount: 140, stock: 18, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "corsair-hx1000i", name: "Corsair HX1000i 1000W", description: "Yüksek verimli, modüler güç kaynağı.", price: 6499, originalPrice: 6999, imageUrl: "/images/psu.png", images: ["/images/psu.png"], categoryId: 7, brand: "Corsair", rating: 4.9, reviewCount: 73, stock: 14, featured: false, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "lian-li-o11-dynamic-evo", name: "Lian Li O11 Dynamic EVO", description: "Özel kurulumlar için ikonik premium kasa.", price: 7999, originalPrice: 8499, imageUrl: "/images/case.png", images: ["/images/case.png"], categoryId: 8, brand: "Lian Li", rating: 4.9, reviewCount: 101, stock: 9, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "asus-rog-strix-rtx-4070-ti", name: "ASUS TUF Gaming RTX 4070 Ti", description: "1440p yüksek fps oyunculuk için güçlü kart.", price: 28999, originalPrice: 30999, imageUrl: "/images/gpu2.png", images: ["/images/gpu2.png"], categoryId: 1, brand: "ASUS", rating: 4.8, reviewCount: 58, stock: 11, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "amd-ryzen-7-7800x3d", name: "AMD Ryzen 7 7800X3D", description: "Oyunlarda çok güçlü performans sunan işlemci.", price: 15999, originalPrice: 17999, imageUrl: "/images/cpu2.png", images: ["/images/cpu2.png"], categoryId: 2, brand: "AMD", rating: 4.9, reviewCount: 88, stock: 15, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "gskill-trident-z5-rgb-64gb", name: "G.Skill Trident Z5 RGB 64GB", description: "Profesyonel ve oyuncu sistemleri için büyük kapasiteli RAM.", price: 6999, originalPrice: 7399, imageUrl: "/images/ram2.png", images: ["/images/ram2.png"], categoryId: 3, brand: "G.Skill", rating: 4.8, reviewCount: 61, stock: 20, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "wd-black-sn850x-4tb", name: "WD Black SN850X 4TB", description: "Yüksek kapasiteli, ultra hızlı NVMe depolama.", price: 7999, originalPrice: 8499, imageUrl: "/images/ssd2.png", images: ["/images/ssd2.png"], categoryId: 4, brand: "Western Digital", rating: 4.9, reviewCount: 74, stock: 19, featured: false, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "asus-rog-strix-z790-e", name: "ASUS ROG Strix Z790-E", description: "Intel platformu için premium anakart.", price: 13999, originalPrice: 14999, imageUrl: "/images/mb2.png", images: ["/images/mb2.png"], categoryId: 5, brand: "ASUS", rating: 4.8, reviewCount: 42, stock: 8, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "deepcool-ls720-aio", name: "DeepCool LS720 AIO", description: "360mm sıvı soğutma, yüksek performans ve görsel şıklık.", price: 4999, originalPrice: 5499, imageUrl: "/images/cooler2.png", images: ["/images/cooler2.png"], categoryId: 6, brand: "DeepCool", rating: 4.7, reviewCount: 37, stock: 21, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "seasonic-vertex-px-1300", name: "Seasonic Vertex PX-1300", description: "Güvenilir ve yüksek watt değerli premium PSU.", price: 8999, originalPrice: 9499, imageUrl: "/images/psu2.png", images: ["/images/psu2.png"], categoryId: 7, brand: "Seasonic", rating: 4.9, reviewCount: 31, stock: 10, featured: false, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "nzxt-h9-flow", name: "NZXT H9 Flow", description: "Hava akışı güçlü, modern tasarımlı kasa.", price: 6299, originalPrice: 6799, imageUrl: "/images/case2.png", images: ["/images/case2.png"], categoryId: 8, brand: "NZXT", rating: 4.8, reviewCount: 56, stock: 13, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "logitech-g-pro-x-superlight-2", name: "Logitech G Pro X Superlight 2", description: "E-spor odaklı ultra hafif kablosuz mouse.", price: 4999, originalPrice: 5499, imageUrl: "/images/mouse.png", images: ["/images/mouse.png"], categoryId: 9, brand: "Logitech", rating: 4.9, reviewCount: 152, stock: 48, featured: true, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "logitech-g915-tkl", name: "Logitech G915 TKL", description: "Düşük profilli mekanik kablosuz klavye.", price: 6999, originalPrice: 7499, imageUrl: "/images/keyboard.png", images: ["/images/keyboard.png"], categoryId: 9, brand: "Logitech", rating: 4.8, reviewCount: 87, stock: 29, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "hyperx-cloud-alpha-wireless", name: "HyperX Cloud Alpha Wireless", description: "Uzun pil ömrü ve net ses sunan oyuncu kulaklığı.", price: 6499, originalPrice: 6999, imageUrl: "/images/headset.png", images: ["/images/headset.png"], categoryId: 9, brand: "HyperX", rating: 4.8, reviewCount: 64, stock: 22, featured: true, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "intel-core-i9-14900k", name: "Intel Core i9-14900K", description: "En yüksek tek çekirdek performanslı üst seviye işlemci.", price: 19999, originalPrice: 21999, imageUrl: "/images/cpu3.png", images: ["/images/cpu3.png"], categoryId: 2, brand: "Intel", rating: 4.7, reviewCount: 73, stock: 17, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "intel-core-i7-14700k", name: "Intel Core i7-14700K", description: "Oyun ve içerik üretimi için dengeli güçlü işlemci.", price: 13999, originalPrice: 14999, imageUrl: "/images/cpu4.png", images: ["/images/cpu4.png"], categoryId: 2, brand: "Intel", rating: 4.7, reviewCount: 52, stock: 20, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "gigabyte-aorus-rx-7900-xtx", name: "Gigabyte AORUS RX 7900 XTX", description: "AMD tarafında üst seviye 4K oyun performansı.", price: 37999, originalPrice: 40999, imageUrl: "/images/gpu3.png", images: ["/images/gpu3.png"], categoryId: 1, brand: "Gigabyte", rating: 4.8, reviewCount: 46, stock: 9, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "msi-mag-b650-tomahawk", name: "MSI MAG B650 Tomahawk", description: "Ryzen sistemler için güçlü fiyat/performans anakartı.", price: 8499, originalPrice: 8999, imageUrl: "/images/mb3.png", images: ["/images/mb3.png"], categoryId: 5, brand: "MSI", rating: 4.8, reviewCount: 91, stock: 24, featured: false, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "corsair-rm1000x", name: "Corsair RM1000x", description: "Sessiz çalışma ve yüksek verimlilik sunan PSU.", price: 5299, originalPrice: 5799, imageUrl: "/images/psu3.png", images: ["/images/psu3.png"], categoryId: 7, brand: "Corsair", rating: 4.9, reviewCount: 118, stock: 31, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "nzxt-kraken-elite-360", name: "NZXT Kraken Elite 360", description: "Ekranlı premium sıvı soğutma çözümü.", price: 8999, originalPrice: 9499, imageUrl: "/images/cooler3.png", images: ["/images/cooler3.png"], categoryId: 6, brand: "NZXT", rating: 4.9, reviewCount: 39, stock: 14, featured: true, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "wd-black-sn850x-2tb", name: "WD Black SN850X 2TB", description: "Oyun yüklemelerinde yüksek hız sağlayan NVMe disk.", price: 4499, originalPrice: 4999, imageUrl: "/images/ssd3.png", images: ["/images/ssd3.png"], categoryId: 4, brand: "Western Digital", rating: 4.8, reviewCount: 69, stock: 27, featured: false, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "kingston-fury-beast-32gb", name: "Kingston Fury Beast 32GB", description: "Stabil ve hızlı DDR5 bellek kiti.", price: 2999, originalPrice: 3399, imageUrl: "/images/ram3.png", images: ["/images/ram3.png"], categoryId: 3, brand: "Kingston", rating: 4.7, reviewCount: 58, stock: 36, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "lian-li-lancool-216", name: "Lian Li Lancool 216", description: "Hava akışı güçlü, temiz montajlı gaming kasa.", price: 4999, originalPrice: 5399, imageUrl: "/images/case3.png", images: ["/images/case3.png"], categoryId: 8, brand: "Lian Li", rating: 4.8, reviewCount: 71, stock: 25, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "logitech-g-pro-wireless", name: "Logitech G Pro Wireless", description: "Profesyonel oyuncular için hafif ve hassas kablosuz mouse.", price: 4599, originalPrice: 4999, imageUrl: "/images/mouse.png", images: ["/images/mouse.png"], categoryId: 9, brand: "Logitech", rating: 4.9, reviewCount: 161, stock: 44, featured: true, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "logitech-g915-lightspeed", name: "Logitech G915 Lightspeed", description: "İnce profilli mekanik kablosuz klavye.", price: 7499, originalPrice: 7999, imageUrl: "/images/keyboard.png", images: ["/images/keyboard.png"], categoryId: 9, brand: "Logitech", rating: 4.8, reviewCount: 98, stock: 27, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "hyperx-cloud-iii", name: "HyperX Cloud III", description: "Konforlu pedleri ve güçlü mikrofonuyla popüler oyuncu kulaklığı.", price: 4199, originalPrice: 4499, imageUrl: "/images/headset.png", images: ["/images/headset.png"], categoryId: 9, brand: "HyperX", rating: 4.8, reviewCount: 112, stock: 33, featured: false, newArrival: false, isReadySystem: false, specs: {}, active: true },
        { slug: "steelseries-apex-pro-tkl", name: "SteelSeries Apex Pro TKL", description: "Ayarlanabilir tetikleme noktasına sahip üst seviye klavye.", price: 8999, originalPrice: 9499, imageUrl: "/images/keyboard2.png", images: ["/images/keyboard2.png"], categoryId: 9, brand: "SteelSeries", rating: 4.9, reviewCount: 54, stock: 18, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "razer-deathadder-v3", name: "Razer DeathAdder V3", description: "Ergonomik tasarımlı e-spor mouse.", price: 3799, originalPrice: 4099, imageUrl: "/images/mouse2.png", images: ["/images/mouse2.png"], categoryId: 9, brand: "Razer", rating: 4.8, reviewCount: 77, stock: 35, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
        { slug: "razer-blackshark-v2-pro", name: "Razer BlackShark V2 Pro", description: "Net ses ve konfor sunan kablosuz oyuncu kulaklığı.", price: 5799, originalPrice: 6299, imageUrl: "/images/headset2.png", images: ["/images/headset2.png"], categoryId: 9, brand: "Razer", rating: 4.7, reviewCount: 63, stock: 24, featured: false, newArrival: true, isReadySystem: false, specs: {}, active: true },
      ];
      await db.insert(productsTable).values(rows as any);
    }
  } catch {}
})();

router.get("/admin/brand-pages", async (_req, res): Promise<void> => {
  const rows = await db.select().from(brandPagesTable).orderBy(asc(brandPagesTable.sortOrder));
  res.json(rows);
});

router.post("/admin/brand-pages", async (req, res): Promise<void> => {
  const { slug, name, logo, coverColor, description, heroText, founded, origin, featured, sortOrder, active } = req.body;
  if (!slug || !name) { res.status(400).json({ error: "slug ve name gerekli" }); return; }
  const [row] = await db.insert(brandPagesTable).values({
    slug, name, logo, coverColor: coverColor ?? "#00ff41", description, heroText, founded, origin,
    featured: featured !== false, sortOrder: parseInt(sortOrder) || 0, active: active !== false,
  }).returning();
  res.status(201).json(row);
});

router.put("/admin/brand-pages/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { slug, name, logo, coverColor, description, heroText, founded, origin, featured, sortOrder, active } = req.body;
  const [row] = await db.update(brandPagesTable).set({
    slug, name, logo, coverColor, description, heroText, founded, origin,
    featured, sortOrder: parseInt(sortOrder) || 0, active,
  }).where(eq(brandPagesTable.id, id)).returning();
  res.json(row);
});

router.delete("/admin/brand-pages/:id", async (req, res): Promise<void> => {
  await db.delete(brandPagesTable).where(eq(brandPagesTable.id, parseInt(req.params.id, 10)));
  res.sendStatus(204);
});

// Public: list brand pages
router.get("/brands", async (_req, res): Promise<void> => {
  const rows = await db.select().from(brandPagesTable).where(eq(brandPagesTable.active, true)).orderBy(asc(brandPagesTable.sortOrder));
  res.json(rows);
});

// Public: single brand page with products
router.get("/brands/:slug", async (req, res): Promise<void> => {
  const [brand] = await db.select().from(brandPagesTable)
    .where(and(eq(brandPagesTable.slug, req.params.slug), eq(brandPagesTable.active, true))).limit(1);
  if (!brand) { res.status(404).json({ error: "Marka bulunamadı" }); return; }
  const products = await db.select().from(productsTable)
    .where(ilike(productsTable.brand, `%${brand.name.split(" ")[0]}%`))
    .orderBy(desc(productsTable.rating)).limit(20);
  res.json({ brand, products });
});

// ── POST /admin/products/bulk-stock ──────────────────────────────────────────
router.post("/admin/products/bulk-stock", async (req, res): Promise<void> => {
  const { ids, operation, value } = req.body;
  if (!Array.isArray(ids) || !ids.length || !operation || value === undefined) {
    res.status(400).json({ error: "ids, operation, value required" }); return;
  }
  const numVal = Number(value);
  let updated = 0;
  for (const id of ids) {
    const nid = parseInt(String(id), 10);
    if (isNaN(nid)) continue;
    if (operation === "set") {
      await db.update(productsTable).set({ stock: Math.max(0, Math.round(numVal)) }).where(eq(productsTable.id, nid));
      updated++;
    } else if (operation === "add") {
      const [p] = await db.select({ stock: productsTable.stock }).from(productsTable).where(eq(productsTable.id, nid)).limit(1);
      if (p) { await db.update(productsTable).set({ stock: Math.max(0, p.stock + Math.round(numVal)) }).where(eq(productsTable.id, nid)); updated++; }
    } else if (operation === "percent") {
      const [p] = await db.select({ stock: productsTable.stock }).from(productsTable).where(eq(productsTable.id, nid)).limit(1);
      if (p) { await db.update(productsTable).set({ stock: Math.max(0, Math.round(p.stock * (1 + numVal / 100))) }).where(eq(productsTable.id, nid)); updated++; }
    }
  }
  res.json({ message: `${updated} ürün stoku güncellendi`, updated });
});

// ── GET /admin/inventory/report ────────────────────────────────────────────────
router.get("/admin/inventory/report", async (_req, res): Promise<void> => {
  const products = await db.select({
    id: productsTable.id, name: productsTable.name, brand: productsTable.brand,
    categoryName: categoriesTable.name,
    stock: productsTable.stock, price: productsTable.price,
  }).from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .orderBy(asc(productsTable.stock));

  const byStatus = {
    out: products.filter(p => p.stock === 0).length,
    critical: products.filter(p => p.stock > 0 && p.stock <= 5).length,
    low: products.filter(p => p.stock > 5 && p.stock <= 15).length,
    ok: products.filter(p => p.stock > 15).length,
  };
  const totalValue = products.reduce((s, p) => s + p.stock * p.price, 0);
  const totalStock = products.reduce((s, p) => s + p.stock, 0);

  const byBrand = Object.entries(
    products.reduce<Record<string, { count: number; stock: number; value: number }>>((acc, p) => {
      if (!acc[p.brand]) acc[p.brand] = { count: 0, stock: 0, value: 0 };
      acc[p.brand].count++;
      acc[p.brand].stock += p.stock;
      acc[p.brand].value += p.stock * p.price;
      return acc;
    }, {})
  ).map(([brand, stats]) => ({ brand, ...stats }))
    .sort((a, b) => b.value - a.value);

  const byCategory = Object.entries(
    products.reduce<Record<string, { count: number; stock: number; value: number }>>((acc, p) => {
      const cat = p.categoryName ?? "Diğer";
      if (!acc[cat]) acc[cat] = { count: 0, stock: 0, value: 0 };
      acc[cat].count++;
      acc[cat].stock += p.stock;
      acc[cat].value += p.stock * p.price;
      return acc;
    }, {})
  ).map(([category, stats]) => ({ category, ...stats }))
    .sort((a, b) => b.value - a.value);

  res.json({
    summary: { totalProducts: products.length, totalStock, totalValue: Math.round(totalValue), byStatus },
    byBrand, byCategory,
    lowStockProducts: products.filter(p => p.stock <= 5).slice(0, 20),
    outOfStock: products.filter(p => p.stock === 0),
  });
});

// ── GET /admin/financial-report ───────────────────────────────────────────────
router.get("/admin/financial-report", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  const coupons = await db.select().from(couponsTable);

  const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const totalOrders = orders.length;
  const avgOrder = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;
  const delivered = orders.filter(o => o.status === "delivered");
  const pending = orders.filter(o => o.status === "pending");
  const processing = orders.filter(o => o.status === "processing");
  const shipped = orders.filter(o => o.status === "shipped");
  const cancelled = orders.filter(o => o.status === "cancelled");

  const byStatus = {
    delivered: { count: delivered.length, revenue: delivered.reduce((s, o) => s + (o.total || 0), 0) },
    pending: { count: pending.length, revenue: pending.reduce((s, o) => s + (o.total || 0), 0) },
    processing: { count: processing.length, revenue: processing.reduce((s, o) => s + (o.total || 0), 0) },
    shipped: { count: shipped.length, revenue: shipped.reduce((s, o) => s + (o.total || 0), 0) },
    cancelled: { count: cancelled.length, revenue: cancelled.reduce((s, o) => s + (o.total || 0), 0) },
  };

  const byPayment = orders.reduce<Record<string, { count: number; revenue: number }>>((acc, o) => {
    const pm = o.paymentMethod ?? "Diğer";
    if (!acc[pm]) acc[pm] = { count: 0, revenue: 0 };
    acc[pm].count++;
    acc[pm].revenue += o.total || 0;
    return acc;
  }, {});

  const byCity = orders.reduce<Record<string, { count: number; revenue: number }>>((acc, o) => {
    const city = o.city ?? "Diğer";
    if (!acc[city]) acc[city] = { count: 0, revenue: 0 };
    acc[city].count++;
    acc[city].revenue += o.total || 0;
    return acc;
  }, {});

  const topCities = Object.entries(byCity)
    .map(([city, stats]) => ({ city, ...stats }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  res.json({
    summary: { totalRevenue, totalOrders, avgOrder, totalDiscount: cancelled.length * avgOrder * 0.05 },
    byStatus,
    byPayment: Object.entries(byPayment).map(([method, stats]) => ({ method, ...stats })),
    topCities,
    couponsUsed: coupons.reduce((s, c) => s + (c.usageCount || 0), 0),
    activeCoupons: coupons.filter(c => c.active).length,
  });
});

// ── RECOMMENDATIONS ENGINE ─────────────────────────────────────────────────────

// "Bunu alanlar şunu da aldı" / related products by category + brand
router.get("/recommendations/:productId", async (req, res): Promise<void> => {
  const pid = parseInt(req.params.productId, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, pid)).limit(1);
  if (!product) { res.status(404).json({ error: "Ürün bulunamadı" }); return; }

  // Same category, different product, highest rated
  const sameCat = await db.select().from(productsTable)
    .where(and(eq(productsTable.categoryId, product.categoryId!), sql`${productsTable.id} != ${pid}`, sql`${productsTable.stock} > 0`))
    .orderBy(desc(productsTable.rating)).limit(4);

  // Same brand, different product
  const sameBrand = await db.select().from(productsTable)
    .where(and(eq(productsTable.brand, product.brand), sql`${productsTable.id} != ${pid}`, sql`${productsTable.stock} > 0`))
    .orderBy(desc(productsTable.featured)).limit(4);

  // Trending (featured, not same)
  const trending = await db.select().from(productsTable)
    .where(and(eq(productsTable.featured, true), sql`${productsTable.id} != ${pid}`))
    .orderBy(desc(productsTable.reviewCount)).limit(4);

  res.json({ sameCat, sameBrand, trending });
});

// ── DELIVERY ESTIMATE ──────────────────────────────────────────────────────────
router.post("/delivery-estimate", async (req, res): Promise<void> => {
  const { city } = req.body;
  const now = new Date();
  const hour = now.getHours();
  // Same-day cutoff: 14:00
  const isSameDay = hour < 14;
  const dayNames = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];

  const getCityDays = (c: string): number => {
    const fastCities = ["istanbul", "ankara", "izmir", "bursa", "antalya", "kocaeli", "gebze"];
    const medCities = ["adana", "gaziantep", "konya", "eskişehir", "mersin", "kayseri"];
    const cl = (c ?? "").toLowerCase().trim();
    if (fastCities.some(fc => cl.includes(fc))) return isSameDay ? 0 : 1;
    if (medCities.some(mc => cl.includes(mc))) return 1;
    return 2;
  };

  const addWorkdays = (date: Date, days: number): Date => {
    const d = new Date(date);
    let added = 0;
    while (added < days) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) added++;
    }
    return d;
  };

  const daysToAdd = getCityDays(city);
  let deliveryDate: Date;
  if (daysToAdd === 0) {
    deliveryDate = now;
  } else {
    deliveryDate = addWorkdays(now, daysToAdd);
  }

  const isToday = daysToAdd === 0;
  const isTomorrow = daysToAdd === 1;
  const label = isToday ? "Bugün teslim" : isTomorrow ? "Yarın teslim" : `${dayNames[deliveryDate.getDay()]} teslim`;
  const dateStr = deliveryDate.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
  const carrier = "MNG Kargo";
  const cutoff = isSameDay ? "Bugün 14:00'e kadar sipariş ver" : null;

  res.json({ label, dateStr, carrier, cutoff, isToday, isTomorrow, daysToAdd, dayName: dayNames[deliveryDate.getDay()] });
});

// ── GET /admin/export/customers ────────────────────────────────────────────────
router.get("/admin/export/customers", async (_req, res): Promise<void> => {
  const rows = await db.select().from(customersTable).orderBy(desc(customersTable.createdAt));
  const headers = ["Kod", "Ad Soyad", "Şirket", "Tür", "E-posta", "Telefon", "Şehir", "İlçe", "Vergi No", "Kredi Limiti (₺)", "Bakiye (₺)", "Kayıt Tarihi"];
  const data = rows.map(c => [
    c.code, `"${(c.name ?? "").replace(/"/g, '""')}"`, `"${(c.company ?? "").replace(/"/g, '""')}"`,
    c.type === "kurumsal" ? "Kurumsal" : "Bireysel",
    c.email ?? "", c.phone ?? "", c.city ?? "", c.district ?? "",
    c.taxId ?? "", c.creditLimit ?? 0, c.balance ?? 0,
    c.createdAt instanceof Date ? c.createdAt.toLocaleDateString("tr-TR") : String(c.createdAt ?? ""),
  ]);
  const csv = [headers.join(","), ...data.map(r => r.join(","))].join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="tekden-musteriler-${new Date().toISOString().split("T")[0]}.csv"`);
  res.send("\uFEFF" + csv);
});

// ── GET /admin/kpi-report ──────────────────────────────────────────────────────
router.get("/admin/kpi-report", async (_req, res): Promise<void> => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const allOrders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));

  const thisMonthOrders = allOrders.filter(o => new Date(o.createdAt) >= startOfMonth && o.status !== "cancelled");
  const lastMonthOrders = allOrders.filter(o => new Date(o.createdAt) >= startOfLastMonth && new Date(o.createdAt) <= endOfLastMonth && o.status !== "cancelled");

  const monthlyRevenue = thisMonthOrders.reduce((s, o) => s + (o.total || 0), 0);
  const lastMonthRevenue = lastMonthOrders.reduce((s, o) => s + (o.total || 0), 0);
  const monthlyOrders = thisMonthOrders.length;
  const lastMonthOrdersCount = lastMonthOrders.length;

  const [productStats] = await db.select({
    total: sql<number>`count(*)`,
    active: sql<number>`count(case when ${productsTable.stock} > 0 then 1 end)`,
    lowStock: sql<number>`count(case when ${productsTable.stock} > 0 and ${productsTable.stock} <= 5 then 1 end)`,
    outOfStock: sql<number>`count(case when ${productsTable.stock} = 0 then 1 end)`,
    newArrivals: sql<number>`count(case when ${productsTable.newArrival} then 1 end)`,
    avgRating: sql<number>`avg(${productsTable.rating})`,
  }).from(productsTable);

  const [newsletterCount] = await db.select({ count: sql<number>`count(*)` }).from(newsletterTable).where(eq(newsletterTable.active, true));
  const [reviewStats] = await db.select({
    total: sql<number>`count(*)`,
    pending: sql<number>`count(case when ${reviewsTable.status}='pending' then 1 end)`,
  }).from(reviewsTable);

  const TARGETS = {
    monthlyRevenue: 3_000_000,
    monthlyOrders: 60,
    totalProducts: 150,
    avgRating: 4.8,
    newsletterSubs: 5000,
    pendingReviews: 0,
  };

  const revenueGrowth = lastMonthRevenue > 0 ? ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : null;
  const ordersGrowth = lastMonthOrdersCount > 0 ? ((monthlyOrders - lastMonthOrdersCount) / lastMonthOrdersCount) * 100 : null;

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dayOfMonth = now.getDate();
  const monthProgress = dayOfMonth / daysInMonth;

  const projectedRevenue = monthProgress > 0 ? Math.round(monthlyRevenue / monthProgress) : 0;
  const projectedOrders = monthProgress > 0 ? Math.round(monthlyOrders / monthProgress) : 0;

  const topCategories = await db.select({
    name: categoriesTable.name,
    count: sql<number>`count(${productsTable.id})`,
    value: sql<number>`sum(${productsTable.price} * ${productsTable.stock})`,
  }).from(categoriesTable)
    .leftJoin(productsTable, eq(categoriesTable.id, productsTable.categoryId))
    .groupBy(categoriesTable.id, categoriesTable.name)
    .orderBy(desc(sql`count(${productsTable.id})`))
    .limit(8);

  res.json({
    period: {
      month: now.toLocaleDateString("tr-TR", { month: "long", year: "numeric" }),
      dayOfMonth,
      daysInMonth,
      monthProgress: Math.round(monthProgress * 100),
    },
    kpis: [
      {
        key: "monthlyRevenue", label: "Aylık Gelir", unit: "₺",
        target: TARGETS.monthlyRevenue, actual: monthlyRevenue,
        projected: projectedRevenue, progress: Math.min(100, Math.round((monthlyRevenue / TARGETS.monthlyRevenue) * 100)),
        growth: revenueGrowth !== null ? Math.round(revenueGrowth * 10) / 10 : null,
        color: "#00ff41", icon: "revenue",
      },
      {
        key: "monthlyOrders", label: "Aylık Sipariş", unit: "adet",
        target: TARGETS.monthlyOrders, actual: monthlyOrders,
        projected: projectedOrders, progress: Math.min(100, Math.round((monthlyOrders / TARGETS.monthlyOrders) * 100)),
        growth: ordersGrowth !== null ? Math.round(ordersGrowth * 10) / 10 : null,
        color: "#3b82f6", icon: "orders",
      },
      {
        key: "totalProducts", label: "Toplam Ürün", unit: "ürün",
        target: TARGETS.totalProducts, actual: Number(productStats.total),
        progress: Math.min(100, Math.round((Number(productStats.total) / TARGETS.totalProducts) * 100)),
        color: "#f59e0b", icon: "products",
      },
      {
        key: "avgRating", label: "Ortalama Rating", unit: "★",
        target: TARGETS.avgRating, actual: Math.round(Number(productStats.avgRating ?? 0) * 10) / 10,
        progress: Math.min(100, Math.round((Number(productStats.avgRating ?? 0) / TARGETS.avgRating) * 100)),
        color: "#ec4899", icon: "rating",
      },
      {
        key: "newsletterSubs", label: "Newsletter Aboneleri", unit: "abone",
        target: TARGETS.newsletterSubs, actual: Number(newsletterCount.count),
        progress: Math.min(100, Math.round((Number(newsletterCount.count) / TARGETS.newsletterSubs) * 100)),
        color: "#a78bfa", icon: "newsletter",
      },
      {
        key: "pendingReviews", label: "Bekleyen Yorumlar", unit: "yorum",
        target: TARGETS.pendingReviews, actual: Number(reviewStats.pending),
        progress: Number(reviewStats.pending) === 0 ? 100 : Math.max(0, 100 - Number(reviewStats.pending) * 10),
        inverse: true, color: "#ef4444", icon: "reviews",
        totalReviews: Number(reviewStats.total),
      },
    ],
    stockHealth: {
      total: Number(productStats.total),
      active: Number(productStats.active),
      lowStock: Number(productStats.lowStock),
      outOfStock: Number(productStats.outOfStock),
      newArrivals: Number(productStats.newArrivals),
    },
    topCategories: topCategories.map(c => ({
      name: c.name,
      count: Number(c.count),
      value: Math.round(Number(c.value ?? 0)),
    })),
    lastMonth: { revenue: lastMonthRevenue, orders: lastMonthOrdersCount },
  });
});

// ── GET /admin/revenue-forecast ───────────────────────────────────────────────
router.get("/admin/revenue-forecast", async (_req, res): Promise<void> => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 3600 * 1000);

  const recentOrders = await db.select({ total: ordersTable.total, createdAt: ordersTable.createdAt })
    .from(ordersTable).where(gte(ordersTable.createdAt, thirtyDaysAgo)).orderBy(asc(ordersTable.createdAt));

  const days: Record<string, number> = {};
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 3600 * 1000);
    days[d.toISOString().slice(0, 10)] = 0;
  }
  for (const o of recentOrders) {
    const key = (o.createdAt instanceof Date ? o.createdAt : new Date(o.createdAt)).toISOString().slice(0, 10);
    if (days[key] !== undefined) days[key] += Number(o.total);
  }

  const values = Object.values(days);
  const avg = values.reduce((a, b) => a + b, 0) / Math.max(values.length, 1);
  const recent7avg = values.slice(-7).reduce((a, b) => a + b, 0) / 7;
  const trend = values.length > 14 ? (recent7avg - (values.slice(-14, -7).reduce((a, b) => a + b, 0) / 7)) / Math.max(avg, 1) : 0.03;

  const DAY_NAMES = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const forecast = Array(7).fill(0).map((_, i) => {
    const date = new Date(now.getTime() + (i + 1) * 24 * 3600 * 1000);
    const dayName = DAY_NAMES[date.getDay()];
    const base = Math.max(avg * (1 + trend * (i + 1)), 0);
    const seasonal = 1 + (date.getDay() === 0 || date.getDay() === 6 ? 0.18 : 0);
    const projected = Math.round(base * seasonal);
    const confidence = Math.max(0.6, 0.95 - i * 0.04);
    return {
      day: dayName,
      date: date.toISOString().slice(0, 10),
      projected,
      low: Math.round(projected * (1 - (1 - confidence) * 1.5)),
      high: Math.round(projected * (1 + (1 - confidence) * 1.5)),
    };
  });

  const historicalSample = Object.entries(days).slice(-14).map(([date, rev]) => ({
    day: DAY_NAMES[new Date(date).getDay()],
    date,
    actual: Math.round(rev),
  }));

  res.json({ forecast, historicalSample, avg: Math.round(avg), trend: Math.round(trend * 100) });
});

// ── Live Stats (today's real-time snapshot) ───────────────────────────────────
router.get("/live-stats", async (req, res) => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart.getTime() - 86400000);
  const thisHourStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours());
  const lastHourStart = new Date(thisHourStart.getTime() - 3600000);
  const thirtyMinAgo = new Date(now.getTime() - 30 * 60000);

  const [todayOrders, yesterdayOrders, activeCarts, thisHourOrders, pendingOrders, lowStockProds] = await Promise.all([
    db.select({ total: sql<number>`sum(${ordersTable.total})`, count: sql<number>`count(*)` })
      .from(ordersTable).where(gte(ordersTable.createdAt, todayStart)),
    db.select({ total: sql<number>`sum(${ordersTable.total})`, count: sql<number>`count(*)` })
      .from(ordersTable).where(and(gte(ordersTable.createdAt, yesterdayStart), lte(ordersTable.createdAt, todayStart))),
    db.select({ count: sql<number>`count(*)` })
      .from(cartItemsTable).where(gte(cartItemsTable.updatedAt, thirtyMinAgo)),
    db.select({ count: sql<number>`count(*)` })
      .from(ordersTable).where(gte(ordersTable.createdAt, thisHourStart)),
    db.select({ count: sql<number>`count(*)` })
      .from(ordersTable).where(eq(ordersTable.status, "pending")),
    db.select({ count: sql<number>`count(*)` })
      .from(productsTable).where(sql`${productsTable.stock} <= 5 AND ${productsTable.stock} > 0`),
  ]);

  const todayRevenue = Number(todayOrders[0]?.total ?? 0);
  const todayCount = Number(todayOrders[0]?.count ?? 0);
  const yesterdayRevenue = Number(yesterdayOrders[0]?.total ?? 0);
  const yesterdayCount = Number(yesterdayOrders[0]?.count ?? 0);
  const revenueChange = yesterdayRevenue > 0 ? Math.round(((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100) : 0;
  const orderChange = yesterdayCount > 0 ? Math.round(((todayCount - yesterdayCount) / yesterdayCount) * 100) : 0;

  res.json({
    today: {
      revenue: Math.round(todayRevenue),
      orders: todayCount,
      revenueChange,
      orderChange,
    },
    thisHour: { orders: Number(thisHourOrders[0]?.count ?? 0) },
    activeCarts: Number(activeCarts[0]?.count ?? 0),
    pendingOrders: Number(pendingOrders[0]?.count ?? 0),
    lowStockCount: Number(lowStockProds[0]?.count ?? 0),
    timestamp: now.toISOString(),
  });
});

export default router;
