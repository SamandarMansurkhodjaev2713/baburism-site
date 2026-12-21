import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseContent } from "~/shared/content/parse";

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, "utf8"));
const readFolder = (folder: string) =>
  Object.fromEntries(
    readdirSync(folder)
      .filter((file) => file.endsWith(".json"))
      .map((file) => [`/${folder}/${file}`, readJson(`${folder}/${file}`)]),
  );

/** The real content, as the editor saved it. A failure here keeps the previous version of the site online. */
describe("site content", () => {
  const raw = {
    settings: readJson("content/settings.json"),
    categories: readJson("content/categories.json"),
    products: readFolder("content/products"),
    articles: readFolder("content/articles"),
  };

  it("matches the schema", () => {
    expect(() => parseContent(raw)).not.toThrow();
  });

  it("refers only to pictures that exist", () => {
    const pictures = JSON.stringify(raw).match(/"\/?[\w\-./]+\.(?:jpe?g|png|webp|avif)"/gi) ?? [];
    const missing = pictures
      .map((picture) => picture.slice(1, -1).replace(/^\//, ""))
      .filter((path) => !existsSync(`public/${path}`));
    expect(missing).toEqual([]);
  });
});
