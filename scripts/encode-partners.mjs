// The owners' own photos (as received, in assets/partners) → AVIF + WebP in public/img/real.
// Run: node scripts/encode-partners.mjs
import sharp from "sharp";
import { statSync } from "node:fs";

const jobs = [
  ["assets/partners/four-partners.webp", "public/img/real/four-partners", 1200],
  ["assets/partners/beer-garden-ribbon-cutting.webp", "public/img/real/beer-garden-ribbon-cutting", 1000],
];
for (const [src, out, w] of jobs) {
  const img = () => sharp(src).rotate().resize({ width: w });
  await img().webp({ quality: 76 }).toFile(`${out}.webp`);
  await img().avif({ quality: 52 }).toFile(`${out}.avif`);
  const m = await sharp(`${out}.webp`).metadata();
  console.log(out, `${m.width}x${m.height}`, Math.round(statSync(`${out}.webp`).size / 1024) + "KB webp", Math.round(statSync(`${out}.avif`).size / 1024) + "KB avif");
}
