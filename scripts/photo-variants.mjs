// Smaller copies of every self-hosted photo, so thumbnails and cards don't download the 1600 px file.
// For public/photos/**/name.jpg it writes name-480w.jpg and name-960w.jpg next to it (skips ones that are up to date).
// Photo.astro picks them up through srcset when they exist. Run after adding or replacing a photo:
//   npm run photos:variants
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

export const WIDTHS = [480, 960];
const ROOT = 'public/photos';
const isVariant = (f) => /-\d+w\.jpe?g$/i.test(f);

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.jpe?g$/i.test(name) && !isVariant(name)) yield p;
  }
}

let made = 0;
let kept = 0;
for (const src of walk(ROOT)) {
  const srcTime = statSync(src).mtimeMs;
  const { width } = await sharp(src).metadata();
  for (const w of WIDTHS) {
    if (!width || width <= w) continue; // never upscale; srcset then falls back to the original
    const out = src.replace(/\.jpe?g$/i, `-${w}w.jpg`);
    if (existsSync(out) && statSync(out).mtimeMs >= srcTime) { kept++; continue; }
    await sharp(src).resize({ width: w }).jpeg({ quality: 78, progressive: true, mozjpeg: true }).toFile(out);
    made++;
  }
}
console.log(`photo variants: ${made} written, ${kept} up to date`);
