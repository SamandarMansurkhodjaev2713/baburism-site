/**
 * Turns the React Router prerender output into a folder GitHub Pages can serve:
 *
 * - React Router writes the HTML below the base path (`build/client/<repository>/…`)
 *   while assets sit in `build/client/`; the HTML is moved up so that one folder is the site root.
 * - `404.html` is the SPA fallback, so unknown addresses get a 404 status and the app's own 404 page.
 * - `.nojekyll` stops GitHub from processing the files with Jekyll.
 * - `sitemap.xml` lists every public page with its language alternates.
 * - Lighter copies of the pictures are written to `img/` (see image-variants.mjs).
 * - The editor's own code is copied from the npm package, so it comes from this site and not from a CDN.
 * - Every page gets a Content Security Policy. GitHub Pages cannot send headers, so it is a `<meta>` tag;
 *   the inline scripts React Router writes are allowed by their hashes.
 */
import { createHash } from "node:crypto";
import { cpSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { siteConfig } from "../site.config.mjs";
import {
  listFiles,
  LOCALES,
  OUTPUT_DIR,
  prerenderedRoutes,
  splitRoute,
  UNLISTED_ROUTES,
} from "./build-output.mjs";
import { writeImageVariants } from "./image-variants.mjs";

function hoistHtmlFromBasePath() {
  const folder = siteConfig.basePath.replace(/^\/|\/$/g, "");
  if (!folder) return;
  const source = join(OUTPUT_DIR, folder);
  if (!existsSync(source)) throw new Error(`Expected prerendered pages in ${source}.`);
  cpSync(source, OUTPUT_DIR, { recursive: true });
  rmSync(source, { recursive: true });
}

function installFallback() {
  const fallback = join(OUTPUT_DIR, "__spa-fallback.html");
  if (!existsSync(fallback)) throw new Error("React Router did not write __spa-fallback.html.");
  renameSync(fallback, join(OUTPUT_DIR, "404.html"));
}

function escapeXml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function sitemap(routes) {
  const pages = routes
    .map((route) => ({ route, parts: splitRoute(route) }))
    .filter(({ parts }) => parts && !UNLISTED_ROUTES.has(parts.page));
  const urlOf = (route) => `${siteConfig.origin}${siteConfig.basePath}${route}${route ? "/" : ""}`;
  const entries = pages.map(({ route, parts }) => {
    const alternates = LOCALES.map(
      (language) =>
        `    <xhtml:link rel="alternate" hreflang="${language}" href="${escapeXml(urlOf([language, parts.page].filter(Boolean).join("/")))}"/>`,
    ).join("\n");
    return `  <url>\n    <loc>${escapeXml(urlOf(route))}</loc>\n${alternates}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`;
}

/** The editor handles sign-in, so its code must not depend on another server. Source maps stay behind. */
function installEditor() {
  const source = fileURLToPath(new URL("../node_modules/@sveltia/cms/dist/", import.meta.url));
  const target = join(OUTPUT_DIR, "admin/cms");
  cpSync(join(source, "sveltia-cms.js"), join(target, "sveltia-cms.js"));
  cpSync(join(source, "chunks"), join(target, "chunks"), {
    recursive: true,
    filter: (file) => !file.endsWith(".map"),
  });
}

function contentSecurityPolicy(html) {
  const inlineScripts = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)];
  const hashes = new Set(
    inlineScripts.map(([, code]) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`),
  );
  return [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    // Content may use pictures from any https address (see `imagePath` in the content schema).
    "img-src 'self' data: https:",
    "frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://www.openstreetmap.org",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
}

function addContentSecurityPolicy() {
  const pages = listFiles(OUTPUT_DIR).filter(
    (file) =>
      ["index.html", "404.html"].includes(basename(file)) && !file.startsWith(join(OUTPUT_DIR, "admin")),
  );
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    const policy = `<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy(html)}"/>`;
    if (!html.includes("<head>")) throw new Error(`No <head> in ${file}.`);
    writeFileSync(file, html.replace("<head>", `<head>${policy}`));
  }
}

hoistHtmlFromBasePath();
installFallback();
installEditor();
const variants = await writeImageVariants(OUTPUT_DIR);
addContentSecurityPolicy();
writeFileSync(join(OUTPUT_DIR, ".nojekyll"), "");

if (siteConfig.origin) {
  writeFileSync(join(OUTPUT_DIR, "sitemap.xml"), sitemap(prerenderedRoutes()));
  writeFileSync(
    join(OUTPUT_DIR, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${siteConfig.origin}${siteConfig.basePath}sitemap.xml\n`,
  );
} else {
  console.warn("SITE_ORIGIN is not set: sitemap.xml and robots.txt were not generated.");
}

console.log(`Site ready in ${OUTPUT_DIR} (${variants} lighter pictures)`);
