// One-off fix: give every product its real photo URL. Run: npx tsx prisma/fix-images.ts
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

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
  const products = await db.product.findMany({ select: { id: true, slug: true } });
  let updated = 0;
  for (const p of products) {
    const url = PRODUCT_IMAGES[p.slug] ?? `/images/placeholder.svg`;
    await db.product.update({ where: { id: p.id }, data: { imageUrl: url } });
    updated++;
  }
  console.log(`Updated ${updated} products with real photo URLs.`);
}
main().finally(() => db.$disconnect());
