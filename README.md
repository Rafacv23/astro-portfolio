# Rafa Canosa Personal Portfolio

![Website Screenshot](https://i.imgur.com/0xV8mEe.png)

![Website Performance](https://i.imgur.com/rNR9K1Z.png)

Hy! My name is Rafa Canosa. A frontend developer.

Welcome to my personal portfolio website! This project serves as a showcase of my work, skills, and experiences. Here's a brief overview of what you'll find:

# Table of Contents

1. [Technologies](#technologies)
2. [Language](#language)
3. [My Profile](#my-profile)
4. [Live](#live)

## Technologies

- **Astro:** This website is built using Astro, a modern static site generator for building faster websites.
- **Tailwind CSS:** The design and styling of the website are powered by Tailwind CSS, a utility-first CSS framework.
- **Inter:** Self-hosted variable font via `@fontsource-variable/inter`.

## Language

This website is available in both English and Spanish to cater to a wider audience.

## Contact form

The form posts to `POST /api/contact`, which sends the message through [Resend](https://resend.com) from `contact@rafacanosa.dev` with `reply-to` set to the visitor.

1. In Resend, go to **Domains → Add domain**, add `rafacanosa.dev`, and create the DNS records it shows (SPF, DKIM, and optionally DMARC) at your DNS provider. Wait until the domain shows **Verified**.
2. Create an API key under **API Keys** (sending access is enough).
3. In Vercel, open **Project → Settings → Environment Variables** and set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (the inbox that receives messages) for Production and Preview, then redeploy.
4. For local development, copy `.env.example` to `.env` and fill in the same values.

Run `pnpm test` for the validation tests.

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

---

## My Profile

You can check out the codebase on my [GitHub](https://github.com/Rafacv23) repository.

Also you can take a look to my [Linkedin Profile](https://www.linkedin.com/in/rafa-canosa-vallejo-6328a5194/).

## Live

You can visit my website. [Website url](https://rafa-canosa-portfolio.vercel.app/)!
