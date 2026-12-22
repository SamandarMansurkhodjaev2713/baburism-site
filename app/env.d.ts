/** Replaced at build time by Vite's `define` (see vite.config.ts). */
declare const __SITE_ORIGIN__: string;
declare const __BUILD_YEAR__: number;

/** Widths of the lighter copies of every picture in `public/` (plugin in vite.config.ts). */
declare module "virtual:image-widths" {
  const widths: Partial<Record<string, number[]>>;
  export default widths;
}
