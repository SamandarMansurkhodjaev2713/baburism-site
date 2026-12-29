import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { ARTWORK_SLUGS } from "~/shared/content/artworks";
import { telegramUsername } from "~/shared/content/telegram";
import { getVideoEmbedUrl } from "~/shared/content/video";
import {
  ARTICLE_TOPICS,
  articleSchema,
  categorySchema,
  CURRENCIES,
  productSchema,
  settingsSchema,
  STOCK_STATES,
} from "~/shared/content/schema";

type Field = {
  name: string;
  fields?: Field[];
  options?: Array<string | { value: string }>;
  pattern?: [string, string];
};
type Entry = {
  name: string;
  file?: string;
  fields: Field[];
  bulk_edit?: { fields: string[] };
  table_columns?: Array<string | { field: string }>;
};

const config = parse(readFileSync("public/admin/config.yml", "utf8")) as {
  site_url: string;
  backend: { repo: string; branch: string; auth_type: string; base_url: string };
  collections: Entry[];
  singletons: Entry[];
};

const entries = [...config.collections, ...config.singletons];
const fieldsOf = (name: string): Field[] => entries.find((item) => item.name === name)?.fields ?? [];

const names = (fields: Field[]) => fields.map((field) => field.name).sort();
const values = (fields: Field[], name: string) =>
  fields.find((field) => field.name === name)?.options?.map((o) => (typeof o === "string" ? o : o.value));

describe("editor config", () => {
  const products = fieldsOf("products");
  const articles = fieldsOf("articles");
  const settings = fieldsOf("settings");
  const category = fieldsOf("categories")[0]?.fields ?? [];

  it("offers exactly the fields the content schema accepts", () => {
    expect(names(products)).toEqual(Object.keys(productSchema.shape).sort());
    expect(names(articles)).toEqual(Object.keys(articleSchema.shape).sort());
    expect(names(settings)).toEqual(Object.keys(settingsSchema.shape).sort());
    expect(names(category)).toEqual(Object.keys(categorySchema.shape).sort());
  });

  it("refers only to fields that exist in lists and bulk editing", () => {
    for (const entry of config.collections) {
      const known = new Set(entry.fields.map((field) => field.name));
      const used = [...(entry.bulk_edit?.fields ?? []), ...(entry.table_columns ?? [])];
      for (const item of used) {
        const path = typeof item === "string" ? item : item.field;
        expect(known).toContain(path.split(".")[0]);
      }
    }
  });

  it("stops the values the build would reject before they are saved", () => {
    const accepts = (fields: Field[], name: string, value: string) =>
      new RegExp(fields.find((field) => field.name === name)?.pattern?.[0] ?? "$^").test(value);
    for (const value of ["@Madiyor_Suhochev", "Madiyor_Suhochev", "https://t.me/Madiyor_Suhochev"]) {
      expect(accepts(settings, "salesTelegram", value)).toBe(true);
      expect(telegramUsername(value)).not.toBeNull();
    }
    for (const value of ["@имя", "@ab", "t.me/name", "https://example.com/name"]) {
      expect(accepts(settings, "salesTelegram", value)).toBe(false);
    }
    for (const value of ["https://youtu.be/dQw4w9WgXcQ", "https://vimeo.com/76979871"]) {
      expect(accepts(articles, "videoUrl", value)).toBe(true);
      expect(getVideoEmbedUrl(value)).not.toBeNull();
    }
    for (const value of ["https://example.com/v", "https://www.youtube.com/@channel"]) {
      expect(accepts(articles, "videoUrl", value)).toBe(false);
    }
  });

  it("offers only values the schema knows", () => {
    expect(values(products, "stock")).toEqual([...STOCK_STATES]);
    expect(values(products, "currency")).toEqual([...CURRENCIES]);
    expect(values(articles, "topic")).toEqual([...ARTICLE_TOPICS]);
    expect(values(products, "sourceArtwork")?.sort()).toEqual([...ARTWORK_SLUGS].sort());
    expect(values(settings, "curatedArtworks")?.sort()).toEqual([...ARTWORK_SLUGS].sort());
  });
});

it("connects the production editor to Boburism and its login service", () => {
  expect(config.site_url).toBe("https://boburism.uz/");
  expect(config.backend).toMatchObject({
    repo: "SamandarMansurkhodjaev2713/baburism-site",
    branch: "main",
    auth_type: "additions",
    base_url: "https://boburism-login.sam4k27.workers.dev",
  });
});
