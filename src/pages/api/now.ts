import type { APIRoute } from "astro"
import { NOTION_TOKEN } from "astro:env/server"
import { fetchNow } from "@lib/now"

export const prerender = false

export const GET: APIRoute = async () => {
  const body = await fetchNow({ notionToken: NOTION_TOKEN })
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "s-maxage=600, stale-while-revalidate=3600",
    },
  })
}
