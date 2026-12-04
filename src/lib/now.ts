export type NowItem = {
  title: string
  subtitle?: string
  url?: string
}

export type NowResponse = {
  reading?: NowItem
  watched?: NowItem
  playing?: NowItem
  listened?: NowItem
}

type NotionProperty = {
  type?: string
  title?: { plain_text?: string }[]
  rich_text?: { plain_text?: string }[]
  number?: number | null
  select?: { name?: string } | null
  multi_select?: { name?: string }[]
  status?: { name?: string } | null
  relation?: { id?: string }[]
}

type NotionQueryResponse = {
  results?: {
    properties?: Record<string, NotionProperty>
  }[]
}

const NOTION_API = "https://api.notion.com/v1"
const NOTION_VERSION = "2022-06-28"

const BOOKS_DB = "1f40dfd0-3fa3-80fd-a1d6-fe5ab192abb9"
const MOVIES_DB = "82f068fb-8a11-48dc-a244-85778d47e7b0"
const GAMES_DB = "a4b4deba-15a1-4cc9-8efd-f89a5d127380"

const joinPlainText = (spans?: { plain_text?: string }[]): string | undefined =>
  spans?.map((t) => t.plain_text ?? "").join("").trim() || undefined

const readPropertyText = (prop?: NotionProperty): string | undefined => {
  if (!prop) return undefined
  switch (prop.type) {
    case "title":
      return joinPlainText(prop.title)
    case "rich_text":
      return joinPlainText(prop.rich_text)
    case "number":
      return prop.number != null ? String(prop.number) : undefined
    case "select":
      return prop.select?.name?.trim() || undefined
    case "multi_select":
      return (
        prop.multi_select
          ?.map((s) => s.name?.trim())
          .filter(Boolean)
          .join(", ") || undefined
      )
    case "status":
      return prop.status?.name?.trim() || undefined
    default:
      return undefined
  }
}

const readRelationId = (raw: NotionQueryResponse, propName: string): string | undefined =>
  raw.results?.[0]?.properties?.[propName]?.relation?.[0]?.id

export function mapNotionResult(raw: unknown, subtitleProp?: string): NowItem | undefined {
  const page = (raw as NotionQueryResponse | null)?.results?.[0]
  if (!page?.properties) return undefined

  const titleProp = Object.values(page.properties).find((p) => p?.type === "title")
  const title = readPropertyText(titleProp)
  if (!title) return undefined

  const subtitle = subtitleProp ? readPropertyText(page.properties[subtitleProp]) : undefined
  return subtitle ? { title, subtitle } : { title }
}

const notionHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
  "Notion-Version": NOTION_VERSION,
  "Content-Type": "application/json",
})

type NotionSort =
  | { property: string; direction: "descending" }
  | { timestamp: "last_edited_time"; direction: "descending" }

async function queryByEstado(
  token: string,
  dbId: string,
  estado: string,
  sort: NotionSort,
): Promise<NotionQueryResponse> {
  for (const kind of ["status", "select"] as const) {
    const res = await fetch(`${NOTION_API}/databases/${dbId}/query`, {
      method: "POST",
      headers: notionHeaders(token),
      body: JSON.stringify({
        filter: { property: "Estado", [kind]: { equals: estado } },
        sorts: [sort],
        page_size: 1,
      }),
    })
    if (res.ok) return (await res.json()) as NotionQueryResponse
    if (res.status !== 400) throw new Error(`Notion ${dbId} HTTP ${res.status}`)
  }
  throw new Error(`Notion ${dbId} filter failed`)
}

async function fetchReading(token: string): Promise<NowItem | undefined> {
  const data = await queryByEstado(token, BOOKS_DB, "Leyendo", {
    timestamp: "last_edited_time",
    direction: "descending",
  })
  const item = mapNotionResult(data, "Autor")
  if (!item || item.subtitle) return item

  const authorId = readRelationId(data, "Autor")
  if (!authorId) return item

  const res = await fetch(`${NOTION_API}/pages/${authorId}`, {
    headers: notionHeaders(token),
  }).catch(() => null)
  if (!res?.ok) return item

  const author = mapNotionResult({ results: [await res.json()] })
  return author?.title ? { ...item, subtitle: author.title } : item
}

async function fetchWatched(token: string): Promise<NowItem | undefined> {
  const data = await queryByEstado(token, MOVIES_DB, "Visto", {
    property: "Fecha Visualización",
    direction: "descending",
  })
  return mapNotionResult(data, "Año Estreno")
}

async function fetchPlaying(token: string): Promise<NowItem | undefined> {
  const playing = await queryByEstado(token, GAMES_DB, "Jugando", {
    timestamp: "last_edited_time",
    direction: "descending",
  })
  const current = mapNotionResult(playing, "Plataforma")
  if (current) return current

  const completed = await queryByEstado(token, GAMES_DB, "Completado", {
    property: "Fecha Finalización",
    direction: "descending",
  })
  return mapNotionResult(completed, "Plataforma")
}

type SpotifyRecentResponse = {
  items?: {
    track?: {
      name?: string
      artists?: { name?: string }[]
      external_urls?: { spotify?: string }
    }
  }[]
}

export function mapSpotifyRecent(raw: unknown): NowItem | undefined {
  const track = (raw as SpotifyRecentResponse | null)?.items?.[0]?.track
  const title = track?.name?.trim()
  if (!title) return undefined
  const subtitle = track?.artists?.map((a) => a.name?.trim()).filter(Boolean).join(", ")
  const url = track?.external_urls?.spotify
  return {
    title,
    ...(subtitle ? { subtitle } : {}),
    ...(url ? { url } : {}),
  }
}

export type SpotifyEnv = {
  spotifyClientId?: string
  spotifyClientSecret?: string
  spotifyRefreshToken?: string
}

async function fetchListened(env: SpotifyEnv): Promise<NowItem | undefined> {
  const { spotifyClientId: id, spotifyClientSecret: secret, spotifyRefreshToken: refresh } = env
  if (!id || !secret || !refresh) return undefined

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }),
  })
  if (!tokenRes.ok) throw new Error(`Spotify token HTTP ${tokenRes.status}`)
  const { access_token } = (await tokenRes.json()) as { access_token?: string }
  if (!access_token) throw new Error("Spotify token missing")

  const res = await fetch("https://api.spotify.com/v1/me/player/recently-played?limit=1", {
    headers: { Authorization: `Bearer ${access_token}` },
  })
  if (!res.ok) throw new Error(`Spotify recently-played HTTP ${res.status}`)
  return mapSpotifyRecent(await res.json())
}

async function fetchNotion(token?: string): Promise<NowResponse> {
  if (!token) return {}
  const [reading, watched, playing] = await Promise.allSettled([
    fetchReading(token),
    fetchWatched(token),
    fetchPlaying(token),
  ])
  const out: NowResponse = {}
  if (reading.status === "fulfilled" && reading.value) out.reading = reading.value
  if (watched.status === "fulfilled" && watched.value) out.watched = watched.value
  if (playing.status === "fulfilled" && playing.value) out.playing = playing.value
  return out
}

export async function fetchNow(env: { notionToken?: string } & SpotifyEnv): Promise<NowResponse> {
  const [notion, listened] = await Promise.all([
    fetchNotion(env.notionToken),
    fetchListened(env).catch(() => undefined),
  ])
  return listened ? { ...notion, listened } : notion
}
