/**
 * Lighter copies of the pictures in `public/`. Browsers pick the copy that fits their screen (`srcset`),
 * so a phone does not download a 1400 px photograph for a 180 px card. The build creates the copies;
 * originals stay in the repository untouched and are still used where a picture is examined closely.
 */
import { mkdirSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { listFiles } from "./build-output.mjs";

const PUBLIC_DIR = fileURLToPath(new URL("../public/", import.meta.url));
const WIDTHS = [320, 480, 720, 1080, 1440];
const QUALITY = 82;

/** Widths of the copies of every picture, by its path in `public/`: `{ "art/fruit.jpg": [320, …, 1020] }`. */
export async function imageWidths() {
  const paths = listFiles(PUBLIC_DIR)
    .map((file) => relative(PUBLIC_DIR, file).split(sep).join("/"))
    .filter((path) => /\.(?:jpe?g|png|webp|avif)$/i.test(path))
    .sort();
  const entries = await Promise.all(
    paths.map(async (path) => {
      const { autoOrient } = await sharp(join(PUBLIC_DIR, path)).metadata();
      return [path, [...WIDTHS.filter((width) => width < autoOrient.width), autoOrient.width]];
    }),
  );
  return Object.fromEntries(entries);
}

/** Path of one copy; `app/shared/ui/responsive-image.ts` builds the same address. */
const variantPath = (path, width) => `img/${path}-${width}.webp`;

export async function writeImageVariants(outputDir) {
  const jobs = Object.entries(await imageWidths()).flatMap(([path, widths]) =>
    widths.map(async (width) => {
      const target = join(outputDir, variantPath(path, width));
      mkdirSync(dirname(target), { recursive: true });
      await sharp(join(PUBLIC_DIR, path))
        .autoOrient()
        .resize({ width })
        .webp({ quality: QUALITY })
        .toFile(target);
    }),
  );
  await Promise.all(jobs);
  return jobs.length;
}
