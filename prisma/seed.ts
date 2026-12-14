// Seed: 12 roles (as users), 12 categories, brands, sizes, colours,
// WELCOME10, and a 51-product starter catalogue with per-variant SKU/stock.
// Run: npx prisma db seed  (uses `tsx prisma/seed.ts` via package.json)
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();

const CATEGORIES: [string, string, string][] = [
  ["men", "បុរស", "Men"], ["women", "ស្ត្រី", "Women"], ["kids", "កុមារ", "Kids"],
  ["sneakers", "ស្បែកជើងកីឡា", "Sneakers"], ["sports-shoes", "ស្បែកជើងកីឡា", "Sports Shoes"],
  ["casual-shoes", "ស្បែកជើងធម្មតា", "Casual Shoes"], ["formal-shoes", "ស្បែកជើងផ្លូវការ", "Formal Shoes"],
  ["sandals", "ស្បែកជើងប៉ាតា", "Sandals"], ["boots", "ប៊ូត", "Boots"],
  ["bags", "កាបូប", "Bags & Backpacks"], ["watches", "នាឡិកា", "Watches"],
  ["accessories", "គ្រឿងបន្លាស់", "Accessories"],
];
// [slug, nameEn, nameKm, category, priceCents, compareAtCents|null, footwear?]
const PRODUCTS: [string, string, string, string, number, number | null, boolean][] = [
  ["essential-cotton-tee", "Essential Cotton Tee", "អាវកប្បាស", "men", 1900, null, false],
  ["pique-polo-shirt", "Piqué Polo Shirt", "អាវប៉ូឡូ", "men", 2900, 3900, false],
  ["graphic-print-tee", "Graphic Print Tee", "អាវបោះពុម្ព", "men", 2200, null, false],
  ["slim-fit-denim-jeans", "Slim-Fit Denim Jeans", "ខោជើងវែង", "men", 4900, 6500, false],
  ["slim-chino-trousers", "Slim Chino Trousers", "ខោឈីណូ", "men", 4200, null, false],
  ["denim-jacket", "Denim Jacket", "អាវជើងវែង", "men", 6900, 8900, false],
  ["midnight-hoodie", "Midnight Hoodie", "អាវហូឌី", "men", 3400, null, false],
  ["zip-up-track-jacket", "Zip-Up Track Jacket", "អាវកីឡា", "men", 4500, null, false],
  ["sahara-midi-dress", "Sahara Midi Dress", "រ៉ូបសាហារ៉ា", "women", 4500, null, false],
  ["floral-wrap-dress", "Floral Wrap Dress", "រ៉ូបផ្កា", "women", 5200, 6800, false],
  ["tailored-blazer", "Tailored Blazer", "អាវប្លេហ្ស៊ើរ", "women", 7900, null, false],
  ["ribbed-knit-top", "Ribbed Knit Top", "អាវប៉ាក់", "women", 2800, null, false],
  ["high-waist-wide-leg-trousers", "High-Waist Wide-Leg Trousers", "ខោជើងធំ", "women", 4600, null, false],
  ["pleated-midi-skirt", "Pleated Midi Skirt", "សំពត់", "women", 3600, null, false],
  ["block-heel-pumps", "Block Heel Pumps", "ស្បែកជើងកែង", "women", 5900, null, true],
  ["strappy-heeled-sandals", "Strappy Heeled Sandals", "ស្បែកជើងប៉ាតា", "women", 4400, null, true],
  ["kids-graphic-tee", "Kids Graphic Tee", "អាវកុមារ", "kids", 1500, null, false],
  ["kids-denim-jacket", "Kids Denim Jacket", "អាវជើងវែងកុមារ", "kids", 3900, null, false],
  ["kids-velcro-sneakers", "Kids Velcro Sneakers", "ស្បែកជើងកុមារ", "kids", 3200, null, true],
  ["kids-hoodie", "Kids Hoodie", "អាវហូឌីកុមារ", "kids", 2600, null, false],
  ["kids-joggers", "Kids Joggers", "ខោហាត់កុមារ", "kids", 2200, null, false],
  ["court-classic-sneakers", "Court Classic Sneakers", "ស្បែកជើងកីឡា", "sneakers", 4900, null, true],
  ["airflex-runner", "AirFlex Runner", "ស្បែកជើងរត់", "sneakers", 8900, 10900, true],
  ["trail-runner-pro", "Trail Runner Pro", "ស្បែកជើងរត់ភ្នំ", "sports-shoes", 9900, null, true],
  ["marathon-performance-shoe", "Marathon Performance Shoe", "ស្បែកជើងម៉ារ៉ាតុង", "sports-shoes", 11900, 13900, true],
  ["street-court-low", "Street Court Low", "ស្បែកជើងកីឡា", "sports-shoes", 6900, null, true],
  ["canvas-slip-on", "Canvas Slip-On", "ស្បែកជើងកំបោរ", "casual-shoes", 3900, null, true],
  ["suede-loafers", "Suede Loafers", "ស្បែកជើងឡូហ្វ័រ", "casual-shoes", 5900, null, true],
  ["leather-brogues", "Leather Brogues", "ស្បែកជើងស្បែក", "formal-shoes", 8900, null, true],
  ["oxford-dress-shoes", "Oxford Dress Shoes", "ស្បែកជើងអុកហ្វដ", "formal-shoes", 9900, 11900, true],
  ["leather-chelsea-boots", "Leather Chelsea Boots", "ប៊ូតស្បែក", "boots", 10900, null, true],
  ["hiking-boots", "Hiking Boots", "ប៊ូតឡើងភ្នំ", "boots", 12900, null, true],
  ["work-boots", "Work Boots", "ប៊ូតធ្វើការ", "boots", 8900, null, true],
  ["leather-sandals", "Leather Sandals", "ស្បែកជើងប៉ាតាស្បែក", "sandals", 3900, null, true],
  ["sport-slide-sandals", "Sport Slide Sandals", "ស្បែកជើងប៉ាតាកីឡា", "sandals", 2900, null, true],
  ["leather-tote-bag", "Leather Tote Bag", "កាបូបស្បែក", "bags", 7900, null, false],
  ["urban-day-backpack", "Urban Day Backpack", "កាបូបស្ពាយ", "bags", 5900, 7500, false],
  ["crossbody-bag", "Crossbody Bag", "កាបូបឆ្លង", "bags", 4900, null, false],
  ["travel-duffel-bag", "Travel Duffel Bag", "កាបូបធ្វើដំណើរ", "bags", 6900, null, false],
  ["mini-shoulder-bag", "Mini Shoulder Bag", "កាបូបស្មា", "bags", 4500, null, false],
  ["chrono-steel-watch", "Chrono Steel Watch", "នាឡិកាដែក", "watches", 9900, 12900, false],
  ["minimal-leather-watch", "Minimal Leather Watch", "នាឡិកាស្បែក", "watches", 6900, null, false],
  ["sport-digital-watch", "Sport Digital Watch", "នាឡិកាឌីជីថល", "watches", 4900, null, false],
  ["classic-cap", "Classic Cap", "មួក", "accessories", 1900, null, false],
  ["aviator-sunglasses", "Aviator Sunglasses", "វ៉ែនតា", "accessories", 3900, 4900, false],
  ["leather-wallet", "Leather Wallet", "កាបូបលុយស្បែក", "accessories", 2900, null, false],
  ["knit-beanie", "Knit Beanie", "មួកប៉ាក់", "accessories", 1600, null, false],
  ["canvas-belt", "Canvas Belt", "ខ្សែក្រវាត់", "accessories", 1800, null, false],
  ["linen-shirt", "Linen Shirt", "អាវលីនេន", "men", 3800, null, false],
  ["oversized-tee", "Oversized Tee", "អាវធំ", "women", 2400, null, false],
  ["gym-training-shoes", "Gym Training Shoes", "ស្បែកជើងហាត់ប្រាណ", "sports-shoes", 7900, null, true],
];

// Real product photos downloaded locally (Unsplash, freely licensed) into public/images/<slug>.jpg.
// Local files work offline; placeholder.svg is the fallback in ProductCard.
const PRODUCT_IMAGES: Record<string, string> = {
  "essential-cotton-tee": "/images/essential-cotton-tee.jpg",
  "pique-polo-shirt": "/images/pique-polo-shirt.jpg",
  "graphic-print-tee": "/images/graphic-print-tee.jpg",
  "slim-fit-denim-jeans": "/images/slim-fit-denim-jeans.jpg",
  "slim-chino-trousers": "/images/slim-chino-trousers.jpg",
  "denim-jacket": "/images/denim-jacket.jpg",
  "midnight-hoodie": "/images/midnight-hoodie.jpg",
  "zip-up-track-jacket": "/images/zip-up-track-jacket.jpg",
  "sahara-midi-dress": "/images/sahara-midi-dress.jpg",
  "floral-wrap-dress": "/images/floral-wrap-dress.jpg",
  "tailored-blazer": "/images/tailored-blazer.jpg",
  "ribbed-knit-top": "/images/ribbed-knit-top.jpg",
  "high-waist-wide-leg-trousers": "/images/high-waist-wide-leg-trousers.jpg",
  "pleated-midi-skirt": "/images/pleated-midi-skirt.jpg",
  "block-heel-pumps": "/images/block-heel-pumps.jpg",
  "strappy-heeled-sandals": "/images/strappy-heeled-sandals.jpg",
  "kids-graphic-tee": "/images/kids-graphic-tee.jpg",
  "kids-denim-jacket": "/images/kids-denim-jacket.jpg",
  "kids-velcro-sneakers": "/images/kids-velcro-sneakers.jpg",
  "kids-hoodie": "/images/kids-hoodie.jpg",
  "kids-joggers": "/images/kids-joggers.jpg",
  "court-classic-sneakers": "/images/court-classic-sneakers.jpg",
  "airflex-runner": "/images/airflex-runner.jpg",
  "trail-runner-pro": "/images/trail-runner-pro.jpg",
  "marathon-performance-shoe": "/images/marathon-performance-shoe.jpg",
  "street-court-low": "/images/street-court-low.jpg",
  "canvas-slip-on": "/images/canvas-slip-on.jpg",
  "suede-loafers": "/images/suede-loafers.jpg",
  "leather-brogues": "/images/leather-brogues.jpg",
  "oxford-dress-shoes": "/images/oxford-dress-shoes.jpg",
  "leather-chelsea-boots": "/images/leather-chelsea-boots.jpg",
  "hiking-boots": "/images/hiking-boots.jpg",
  "work-boots": "/images/work-boots.jpg",
  "leather-sandals": "/images/leather-sandals.jpg",
  "sport-slide-sandals": "/images/sport-slide-sandals.jpg",
  "leather-tote-bag": "/images/leather-tote-bag.jpg",
  "urban-day-backpack": "/images/urban-day-backpack.jpg",
  "crossbody-bag": "/images/crossbody-bag.jpg",
  "travel-duffel-bag": "/images/travel-duffel-bag.jpg",
  "mini-shoulder-bag": "/images/mini-shoulder-bag.jpg",
  "chrono-steel-watch": "/images/chrono-steel-watch.jpg",
  "minimal-leather-watch": "/images/minimal-leather-watch.jpg",
  "sport-digital-watch": "/images/sport-digital-watch.jpg",
  "classic-cap": "/images/classic-cap.jpg",
  "aviator-sunglasses": "/images/aviator-sunglasses.jpg",
  "leather-wallet": "/images/leather-wallet.jpg",
  "knit-beanie": "/images/knit-beanie.jpg",
  "canvas-belt": "/images/canvas-belt.jpg",
  "linen-shirt": "/images/linen-shirt.jpg",
  "oversized-tee": "/images/oversized-tee.jpg",
  "gym-training-shoes": "/images/gym-training-shoes.jpg",
};

async function main() {
  const adminPw = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || "Admin@123", 10);
  const staffPw = await bcrypt.hash("Staff@123", 10);
  const custPw = await bcrypt.hash("Shop@123", 10);
  const users: [string, string, string, any, string][] = [
    ["Super Admin", "super@nikey.shop", "0962376398", "SUPER_ADMIN", adminPw],
    ["Admin", "admin@nikey.shop", "0962376399", "ADMIN", adminPw],
    ["Inventory Staff", "inventory@nikey.shop", null, "INVENTORY", staffPw],
    ["Sales Staff", "sales@nikey.shop", null, "SALES", staffPw],
    ["Delivery Staff", "delivery@nikey.shop", null, "DELIVERY", staffPw],
    ["Support Staff", "support@nikey.shop", null, "SUPPORT", staffPw],
    ["Marketing Manager", "marketing@nikey.shop", null, "MANAGER", staffPw],
    ["Finance Manager", "finance@nikey.shop", null, "FINANCE", staffPw],
    ["Warehouse Staff", "warehouse@nikey.shop", null, "WAREHOUSE", staffPw],
    ["Supplier Manager", "supplier@nikey.shop", null, "MANAGER", staffPw],
    ["Cashier", "cashier@nikey.shop", null, "CASHIER", staffPw],
    ["Content Staff", "content@nikey.shop", null, "CONTENT", staffPw],
    ["Demo Customer", "customer@nikey.shop", "012555999", "CUSTOMER", custPw],
  ];
  for (const [name, email, phone, role, hash] of users) {
    await db.user.upsert({ where: { email }, update: { passwordHash: hash, name, role: role as any, isActive: true }, create: { name, email, phone: phone ?? undefined, passwordHash: hash, role: role as any } });
  }
  const catIds: Record<string, string> = {};
  for (const [slug, km, en] of CATEGORIES) {
    const c = await db.category.upsert({ where: { slug }, update: {}, create: { slug, nameKm: km, nameEn: en } });
    catIds[slug] = c.id;
  }
  for (const b of ["Nikey", "SoleMate", "UrbanKh", "AirFlex"]) {
    await db.brand.upsert({ where: { slug: b.toLowerCase() }, update: {}, create: { slug: b.toLowerCase(), name: b } });
  }
  for (const s of ["XS", "S", "M", "L", "XL", "XXL"]) await db.size.upsert({ where: { code: s }, update: {}, create: { code: s, kind: "apparel" } });
  for (let n = 35; n <= 46; n++) await db.size.upsert({ where: { code: String(n) }, update: {}, create: { code: String(n), kind: "footwear" } });
  for (const [code, km, en] of [["black", "ខ្មៅ", "Black"], ["white", "ស", "White"], ["navy", "ខៀវចាស់", "Navy"], ["red", "ក្រហម", "Red"], ["blue", "ខៀវ", "Blue"], ["gray", "ប្រផេះ", "Gray"], ["brown", "ត្នោត", "Brown"]]) {
    await db.color.upsert({ where: { code }, update: {}, create: { code, nameKm: km, nameEn: en } });
  }
  await db.warehouse.upsert({ where: { id: "wh-phnom-penh" }, update: {}, create: { id: "wh-phnom-penh", name: "Phnom Penh Warehouse", location: "Phnom Penh" } });
  await db.promoCode.upsert({ where: { code: "WELCOME10" }, update: {}, create: { code: "WELCOME10", percentOff: 10, isActive: true } });
  await db.coupon.upsert({ where: { code: "WELCOME10" }, update: {}, create: { code: "WELCOME10", percentOff: 10, isActive: true } });
  await db.systemSetting.upsert({ where: { key: "standardDeliveryCents" }, update: {}, create: { key: "standardDeliveryCents", value: "250" } });
  await db.systemSetting.upsert({ where: { key: "freeDeliveryThresholdCents" }, update: {}, create: { key: "freeDeliveryThresholdCents", value: "7500" } });

  const sizesApparel = ["S", "M", "L", "XL"];
  const sizesFoot = ["40", "41", "42", "43", "44", "45", "46"];
  const colors = ["Black", "White", "Navy"];
  let created = 0;
  for (const [slug, nameEn, nameKm, cat, price, compareAt, footwear] of PRODUCTS) {
    const sizes = footwear ? sizesFoot : sizesApparel;
    const product = await db.product.upsert({
      where: { slug }, update: { imageUrl: PRODUCT_IMAGES[slug] },
      create: { slug, nameEn, nameKm, categoryId: catIds[cat], imageUrl: PRODUCT_IMAGES[slug], isFeatured: created < 8, descriptionEn: `${nameEn} — quality clothing & footwear from Nikey, Phnom Penh.`, descriptionKm: `${nameKm} — មានគុណភាពល្អពី Nikey ភ្នំពេញ។` },
    });
    for (const size of sizes) for (const color of colors.slice(0, 2)) {
      const sku = `${slug.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)}-${size}-${color.slice(0, 2).toUpperCase()}`;
      await db.productVariant.upsert({ where: { sku }, update: {}, create: { productId: product.id, sku, size, color, priceCents: price, compareAtCents: compareAt ?? undefined, stock: 8 + ((size.length + color.length) % 12) } });
    }
    created++;
  }
  console.log(`Seeded ${created} products, ${CATEGORIES.length} categories, ${users.length} users.`);
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
