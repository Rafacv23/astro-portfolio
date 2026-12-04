import type { APIRoute } from "astro"
import {
  NOTION_TOKEN,
  SPOTIFY_CLIENT_ID,
  SPOTIFY_CLIENT_SECRET,
  SPOTIFY_REFRESH_TOKEN,
} from "astro:env/server"
import { fetchNow } from "@lib/now"

export const prerender = false

export const GET: APIRoute = async () => {
  const body = await fetchNow({
    notionToken: NOTION_TOKEN,
    spotifyClientId: SPOTIFY_CLIENT_ID,
    spotifyClientSecret: SPOTIFY_CLIENT_SECRET,
    spotifyRefreshToken: SPOTIFY_REFRESH_TOKEN,
  })
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "s-maxage=600, stale-while-revalidate=3600",
    },
  })
}
