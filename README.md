# Rafa Canosa — Portfolio

| Light | Dark |
| --- | --- |
| ![Home page, light theme](docs/ui-redesign/home-light.jpg) | ![Home page, dark theme](docs/ui-redesign/home-dark.jpg) |

Hi! I'm Rafa Canosa, a software developer based in Spain. This is my personal
portfolio: a small, fast site that shows what I'm working on, the side projects
I've built over the years, and how to get in touch.

# Table of Contents

1. [Technologies](#technologies)
2. [Development](#development)
3. [Environment variables](#environment-variables)
4. [Contact form](#contact-form)
5. ["Currently" section (Notion)](#currently-section-notion)
6. ["Last played" (Spotify)](#last-played-spotify)
7. [Project structure](#project-structure)
8. [My Profile](#my-profile)
9. [Live](#live)

## Technologies

- **Astro 7:** Static site with the Vercel adapter, so pages are prerendered and only the API endpoints run on demand.
- **Tailwind CSS 4:** Styling through the `@tailwindcss/vite` plugin.
- **TypeScript:** Types and data for projects and site metadata.
- **Inter:** Self-hosted variable font via `@fontsource-variable/inter`.
- **Resend:** Sends the contact form messages.
- **Notion API:** Powers the "Currently" section (books, films, games).
- **Spotify Web API:** Shows the last track played.

## Development

```sh
pnpm install
pnpm dev      # start the dev server at http://localhost:4321
pnpm build    # production build
pnpm preview  # preview the production build
pnpm check    # Astro + TypeScript checks
pnpm test     # validation tests
```

## Environment variables

Copy `.env.example` to `.env` and fill in the values you need. Every variable is
optional: the site builds and runs without them, and the related section is
simply skipped.

| Variable | Used by |
| --- | --- |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL` | Contact form |
| `NOTION_TOKEN` | "Currently" section |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN` | "Last played" |

## Contact form

The form posts to `POST /api/contact`, which sends the message through [Resend](https://resend.com) from `contact@rafacanosa.dev` with `reply-to` set to the visitor.

1. In Resend, go to **Domains → Add domain**, add `rafacanosa.dev`, and create the DNS records it shows (SPF, DKIM, and optionally DMARC) at your DNS provider. Wait until the domain shows **Verified**.
2. Create an API key under **API Keys** (sending access is enough).
3. In Vercel, open **Project → Settings → Environment Variables** and set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (the inbox that receives messages) for Production and Preview, then redeploy.
4. For local development, copy `.env.example` to `.env` and fill in the same values.

## "Currently" section (Notion)

The About section fetches `GET /api/now` (cached at the CDN for 10 minutes), which queries three Notion databases in parallel: **Libros**, **Películas**, and **Videojuegos**.

1. Go to [Notion Integrations](https://www.notion.so/profile/integrations) and click **New integration**.
2. Create an **Internal** integration (read-only content capabilities are enough) and copy its **Internal Integration Secret** (`ntn_...` / `secret_...`).
3. In Notion, open each of the three databases (**Libros**, **Películas**, and **Videojuegos** — plus the **Autores** database if you want book authors resolved), click the **`•••`** menu in the top-right corner → **Connections** → **Connect to**, and select your integration.
4. Set `NOTION_TOKEN` in your local `.env` and in Vercel under **Project → Settings → Environment Variables**, then redeploy.

## "Last played" (Spotify)

`GET /api/now` also returns the last track played on Spotify (`user-read-recently-played`).

1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and click **Create app** (select **Web API**).
2. Add `http://127.0.0.1:3000/callback` as a **Redirect URI**.
3. Copy the app's **Client ID** and **Client Secret** from **Settings**.
4. Run the one-off script and approve access in the browser:
   ```sh
   SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node scripts/spotify-token.mjs
   ```
   It prints `SPOTIFY_REFRESH_TOKEN`.
5. Set `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REFRESH_TOKEN` in `.env` and in Vercel, then redeploy.

## Project structure

```text
src/
  components/   UI components (intro, work, about, contact, project rows…)
  layouts/      Base layout with SEO and footer
  lib/          Site constants, project data and helpers
  pages/        Home, projects, links, 404 and the API endpoints
  styles/       Global Tailwind styles
public/         Images, favicon and robots.txt
scripts/        One-off scripts (Spotify token)
```

---

## My Profile

You can check out the codebase on my [GitHub](https://github.com/Rafacv23) profile.

Also you can take a look at my [LinkedIn profile](https://www.linkedin.com/in/rafa-canosa-vallejo-6328a5194/).

## Live

You can visit the site at [rafacanosa.dev](https://www.rafacanosa.dev).
