import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const vizSpec = z.object({
  name: z.string(),
  kind: z.enum(["svg", "canvas"]).default("svg"),
  viewBox: z.string().default("0 0 640 360"),
  io: z.boolean().default(false),
  ariaLabel: z.string(),
  caption: z.string(),
});

const refSpec = z.object({
  label: z.string(),
  title: z.string(),
  authors: z.string(),
  venue: z.string(),
  url: z.string().url(),
  note: z.string().optional(),
});

const chapters = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/chapters" }),
  schema: z.object({
    order: z.number().int().positive(),
    no: z.string(),
    title: z.string(),
    en: z.string(),
    thesis: z.string(),
    meta: z.string(),
    vizzes: z.array(vizSpec).min(1),
    refs: z.array(refSpec).min(1),
    plain: z.object({
      daily: z.string(),
      how: z.string(),
      why: z.string(),
    }),
    snippet: z.string(),
    codeCaption: z.string(),
  }),
});

export const collections = { chapters };
