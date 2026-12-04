// One-off: get a Spotify refresh token with the `user-read-recently-played` scope.
// Usage: SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node scripts/spotify-token.mjs
import { createServer } from "node:http"
import { randomUUID } from "node:crypto"

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env
if (!id || !secret) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET.")
  process.exit(1)
}

const redirectUri = "http://127.0.0.1:3000/callback"
const state = randomUUID()
const authUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
  client_id: id,
  response_type: "code",
  redirect_uri: redirectUri,
  scope: "user-read-recently-played",
  state,
})}`

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri)
  if (url.pathname !== "/callback") return res.writeHead(404).end()

  const code = url.searchParams.get("code")
  if (!code || url.searchParams.get("state") !== state) {
    res.end("Authorization failed.")
    console.error("Authorization failed:", url.searchParams.get("error") ?? "state mismatch")
    return server.close()
  }

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri }),
  })
  const data = await tokenRes.json()
  res.end(data.refresh_token ? "Done. Check your terminal." : "Token exchange failed.")
  if (data.refresh_token) console.log(`\nSPOTIFY_REFRESH_TOKEN=${data.refresh_token}`)
  else console.error("Token exchange failed:", data)
  server.close()
})

server.listen(3000, "127.0.0.1", () => console.log(`Open this URL in your browser:\n\n${authUrl}\n`))
