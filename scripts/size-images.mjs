// Writes the small versions of every jersey photo that lib/image-loader.ts serves.
// Run it after adding or replacing a photo: node scripts/size-images.mjs
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { products } from "../lib/catalog.ts";

const publicDir = path.resolve(import.meta.dirname, "../public");
const photos = new Set(products.flatMap((product) => [product.image, product.playerImage]).filter(Boolean));

for (const photo of photos) {
  const source = path.join(publicDir, photo);
  for (const width of [320, 640]) {
    const target = path.join(publicDir, "sized", String(width), photo);
    const [from, to] = await Promise.all([stat(source), stat(target).catch(() => null)]);
    if (to && to.mtimeMs > from.mtimeMs) continue;
    await mkdir(path.dirname(target), { recursive: true });
    await sharp(source).resize({ width, withoutEnlargement: true }).webp({ quality: 74 }).toFile(target);
  }
}
console.log(`${photos.size} photos ready`);
