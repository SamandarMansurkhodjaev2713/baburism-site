import { fileURLToPath } from "node:url";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig, type Plugin } from "vite";
import { imageWidths } from "./scripts/image-variants.mjs";
import { siteConfig } from "./site.config.mjs";

/** Tells components which lighter copies of a picture exist. They are written after the build, so none in development. */
function imageWidthsPlugin(): Plugin {
  const id = "virtual:image-widths";
  let building = false;
  return {
    name: "image-widths",
    configResolved: (config) => {
      building = config.command === "build";
    },
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load: async (source) =>
      source === `\0${id}`
        ? `export default ${JSON.stringify(building ? await imageWidths() : {})}`
        : undefined,
  };
}

export default defineConfig({
  base: siteConfig.basePath,
  define: {
    __SITE_ORIGIN__: JSON.stringify(siteConfig.origin),
    __BUILD_YEAR__: JSON.stringify(siteConfig.buildYear),
  },
  resolve: {
    alias: {
      "~": fileURLToPath(new URL("./app", import.meta.url)),
      "@content": fileURLToPath(new URL("./content", import.meta.url)),
    },
  },
  plugins: [imageWidthsPlugin(), reactRouter()],
});
