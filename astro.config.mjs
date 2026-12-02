import { defineConfig, envField } from "astro/config"
import tailwindcss from "@tailwindcss/vite"
import sitemap from "@astrojs/sitemap"
import vercel from "@astrojs/vercel"
import { SITE_URL } from "./src/lib/constants"

// https://astro.build/config
export default defineConfig({
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
  // Pages are prerendered; an endpoint opts out with `export const prerender = false`.
  output: "static",
  adapter: vercel(),
  site: SITE_URL,
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      CONTACT_TO_EMAIL: envField.string({ context: "server", access: "secret", optional: true }),
      NOTION_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
      SPOTIFY_CLIENT_ID: envField.string({ context: "server", access: "secret", optional: true }),
      SPOTIFY_CLIENT_SECRET: envField.string({ context: "server", access: "secret", optional: true }),
      SPOTIFY_REFRESH_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
    },
  },
  // Strips trailing slashes, so old /en/ URLs also reach the redirects below.
  trailingSlash: "never",
  // Astro 7 defaults to "jsx", which strips spaces between inline elements.
  compressHTML: true,
  redirects: {
    "/en": { status: 301, destination: "/" },
    "/en/projects": { status: 301, destination: "/projects" },
  },
})
