import imageWidths from "virtual:image-widths";
import { publicAsset } from "~/shared/routing/urls";

/**
 * `src`, `srcSet` and `sizes` of a picture. `sizes` describes how wide it is drawn, in CSS terms.
 * Pictures from other sites, and every picture during development, have no lighter copies.
 */
export function responsiveImage(path: string, sizes: string) {
  const srcSet = imageSrcSet(path);
  return srcSet ? { src: publicAsset(path), srcSet, sizes } : { src: publicAsset(path) };
}

/** The lighter copies made by `scripts/image-variants.mjs`, or undefined when there are none. */
export function imageSrcSet(path: string): string | undefined {
  return imageWidths[path]
    ?.map((width) => `${publicAsset(`img/${path}-${width}.webp`)} ${width}w`)
    .join(", ");
}
