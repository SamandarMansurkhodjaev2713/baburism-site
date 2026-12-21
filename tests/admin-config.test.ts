import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { ARTWORK_SLUGS } from "~/shared/content/artworks";
import {
  ARTICLE_TOPICS,
  articleSchema,
  categorySchema,
  CURRENCIES,
  productSchema,
  settingsSchema,
  STOCK_STATES,
} from "~/shared/content/schema";

type Field = { name: string; fields?: Field[]; options?: Array<string | { value: string }> };
type Collection = { name: string; fields?: Field[]; files?: Array<{ name: string; fields: Field[] }> };

const config = parse(readFileSync("public/admin/config.yml", "utf8")) as { collections: Collection[] };

function fieldsOf(collection: string, file?: string): Field[] {
  const entry = config.collections.find((item) => item.name === collection);
  return (file ? entry?.files?.find((item) => item.name === file)?.fields : entry?.fields) ?? [];
}

const names = (fields: Field[]) => fields.map((field) => field.name).sort();
const values = (fields: Field[], name: string) =>
  fields.find((field) => field.name === name)?.options?.map((o) => (typeof o === "string" ? o : o.value));

describe("editor config", () => {
  const products = fieldsOf("products");
  const articles = fieldsOf("articles");
  const settings = fieldsOf("site", "settings");
  const category = fieldsOf("site", "categories")[0]?.fields ?? [];

  it("offers exactly the fields the content schema accepts", () => {
    expect(names(products)).toEqual(Object.keys(productSchema.shape).sort());
    expect(names(articles)).toEqual(Object.keys(articleSchema.shape).sort());
    expect(names(settings)).toEqual(Object.keys(settingsSchema.shape).sort());
    expect(names(category)).toEqual(Object.keys(categorySchema.shape).sort());
  });

  it("offers only values the schema knows", () => {
    expect(values(products, "stock")).toEqual([...STOCK_STATES]);
    expect(values(products, "currency")).toEqual([...CURRENCIES]);
    expect(values(articles, "topic")).toEqual([...ARTICLE_TOPICS]);
    expect(values(products, "sourceArtwork")?.sort()).toEqual([...ARTWORK_SLUGS].sort());
    expect(values(settings, "curatedArtworks")?.sort()).toEqual([...ARTWORK_SLUGS].sort());
  });
});
