// @ts-check
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  // Update when a custom domain is attached
  site: "https://fugue-ten.vercel.app",
  integrations: [mdx(), sitemap()],
});
