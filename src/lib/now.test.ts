import { test } from "node:test"
import assert from "node:assert/strict"
import { mapNotionResult, mapSpotifyRecent } from "./now.ts"

test("maps a Notion book result to title only when Autor is an unresolved relation", () => {
  const raw = {
    results: [
      {
        properties: {
          Nombre: {
            type: "title",
            title: [{ plain_text: "El nombre del viento" }],
          },
          Autor: {
            type: "relation",
            relation: [{ id: "author-1" }],
          },
        },
      },
    ],
  }

  assert.deepEqual(mapNotionResult(raw, "Autor"), {
    title: "El nombre del viento",
  })
})

test("maps subtitle from number, select, multi_select and rich_text properties", () => {
  const movie = {
    results: [
      {
        properties: {
          Título: { type: "title", title: [{ plain_text: "Dune: Part Two" }] },
          "Año Estreno": { type: "number", number: 2024 },
        },
      },
    ],
  }
  assert.deepEqual(mapNotionResult(movie, "Año Estreno"), {
    title: "Dune: Part Two",
    subtitle: "2024",
  })

  const gameSelect = {
    results: [
      {
        properties: {
          Nombre: { type: "title", title: [{ plain_text: "Baldur's Gate 3" }] },
          Plataforma: { type: "select", select: { name: "PC" } },
        },
      },
    ],
  }
  assert.deepEqual(mapNotionResult(gameSelect, "Plataforma"), {
    title: "Baldur's Gate 3",
    subtitle: "PC",
  })

  const gameMulti = {
    results: [
      {
        properties: {
          Nombre: { type: "title", title: [{ plain_text: "Hades" }] },
          Plataforma: {
            type: "multi_select",
            multi_select: [{ name: "PC" }, { name: "Switch" }],
          },
        },
      },
    ],
  }
  assert.deepEqual(mapNotionResult(gameMulti, "Plataforma"), {
    title: "Hades",
    subtitle: "PC, Switch",
  })

  const bookText = {
    results: [
      {
        properties: {
          Nombre: { type: "title", title: [{ plain_text: "Clean Code" }] },
          Autor: { type: "rich_text", rich_text: [{ plain_text: "Robert C. Martin" }] },
        },
      },
    ],
  }
  assert.deepEqual(mapNotionResult(bookText, "Autor"), {
    title: "Clean Code",
    subtitle: "Robert C. Martin",
  })
})

test("returns undefined for empty results or missing title", () => {
  assert.equal(mapNotionResult({ results: [] }, "Autor"), undefined)
  assert.equal(
    mapNotionResult({
      results: [{ properties: { Nombre: { type: "title", title: [{ plain_text: "   " }] } } }],
    }),
    undefined,
  )
  assert.equal(mapNotionResult(null), undefined)
})

test("maps Spotify recently-played to track, artists and url", () => {
  const raw = {
    items: [
      {
        track: {
          name: "Everything In Its Right Place",
          artists: [{ name: "Radiohead" }, { name: "Guest" }],
          external_urls: { spotify: "https://open.spotify.com/track/abc" },
        },
      },
    ],
  }
  assert.deepEqual(mapSpotifyRecent(raw), {
    title: "Everything In Its Right Place",
    subtitle: "Radiohead, Guest",
    url: "https://open.spotify.com/track/abc",
  })
  assert.equal(mapSpotifyRecent({ items: [] }), undefined)
  assert.equal(mapSpotifyRecent(null), undefined)
})
