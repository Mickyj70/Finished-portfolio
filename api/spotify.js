/**
 * api/spotify.js  –  multi-source "now playing" Bun server
 *
 * Sources
 *   1. Spotify       – live currently-playing + recently-played (needs SPOTIFY_* env)
 *   2. ListenBrainz  – free scrobbles from YouTube Music on Android via Pano Scrobbler
 *                      (needs LISTENBRAINZ_USER; optional LISTENBRAINZ_TOKEN)
 *
 * Merge priority
 *   1. Spotify if actively playing
 *   2. ListenBrainz if playing-now (covers YouTube Music scrobbles)
 *   3. Most recently played track across Spotify and ListenBrainz (by timestamp)
 *
 * Endpoints
 *   GET  /api/now-playing   →  { track: Track | null }
 *   GET  /api/blog          →  Hashnode proxy
 *   GET  /health            →  200 OK
 *
 * Run:
 *   bun run api/spotify.js
 *   # or: bun run api:dev
 */

const SPOTIFY_CLIENT_ID     = process.env.SPOTIFY_CLIENT_ID?.trim();
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET?.trim();
const SPOTIFY_REFRESH_TOKEN = process.env.SPOTIFY_REFRESH_TOKEN?.trim();
const LISTENBRAINZ_USER     = process.env.LISTENBRAINZ_USER?.trim();
const LISTENBRAINZ_TOKEN    = process.env.LISTENBRAINZ_TOKEN?.trim();
const PORT                  = Number(process.env.API_PORT ?? 3001);
const HASHNODE_HOST         = process.env.VITE_HASHNODE_HOST || "mikesnrdev.hashnode.dev";
const HASHNODE_TOKEN        = process.env.HASHNODE_TOKEN || "";

const hasSpotify      = Boolean(SPOTIFY_CLIENT_ID && SPOTIFY_CLIENT_SECRET && SPOTIFY_REFRESH_TOKEN);
const hasListenBrainz = Boolean(LISTENBRAINZ_USER);

if (!hasSpotify && !hasListenBrainz) {
  console.error(`
Missing music sources. Configure at least one of:

  Spotify (live player + recent history):
    SPOTIFY_CLIENT_ID
    SPOTIFY_CLIENT_SECRET
    SPOTIFY_REFRESH_TOKEN

  ListenBrainz (free YouTube Music scrobbles on Android via Pano Scrobbler):
    LISTENBRAINZ_USER   – your ListenBrainz username (https://listenbrainz.org)
`);
  process.exit(1);
}

// ─── Spotify token cache ─────────────────────────────────────────────────────

let cachedToken    = null;
let tokenExpiresAt = 0;

async function getSpotifyAccessToken() {
  if (cachedToken && Date.now() < tokenExpiresAt - 30_000) return cachedToken;

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization:
        "Basic " +
        Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64"),
    },
    body: new URLSearchParams({
      grant_type:    "refresh_token",
      refresh_token: SPOTIFY_REFRESH_TOKEN,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Spotify token refresh failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  cachedToken    = data.access_token;
  tokenExpiresAt = Date.now() + data.expires_in * 1000;
  return cachedToken;
}

// ─── Spotify currently playing ───────────────────────────────────────────────

async function fetchSpotify() {
  if (!hasSpotify) return null;

  const token = await getSpotifyAccessToken();
  const res = await fetch(
    "https://api.spotify.com/v1/me/player/currently-playing",
    { headers: { Authorization: `Bearer ${token}` } },
  );

  // 204 = nothing actively in the player → fall back to most recently played track
  if (res.status === 204 || res.status === 404) {
    return fetchSpotifyRecentlyPlayed(token);
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Spotify API error (${res.status}): ${text}`);
  }

  const data = await res.json();

  // Only actual tracks (skip podcasts / local files)
  if (data.currently_playing_type !== "track" || !data.item) {
    return fetchSpotifyRecentlyPlayed(token);
  }

  const item   = data.item;
  const album  = item.album;
  const artist = item.artists.map((a) => a.name).join(", ");
  const image  = album.images?.[0]?.url ?? null;

  return {
    title:     item.name,
    artist,
    album:     album.name,
    image,
    url:       item.external_urls?.spotify ?? null,
    isPlaying: Boolean(data.is_playing),
    progress:  data.progress_ms ?? null,
    duration:  item.duration_ms ?? null,
    source:    "spotify",
  };
}

async function fetchSpotifyRecentlyPlayed(token) {
  const res = await fetch(
    "https://api.spotify.com/v1/me/player/recently-played?limit=1",
    { headers: { Authorization: `Bearer ${token}` } },
  );

  // Gracefully return null if token lacks user-read-recently-played scope
  if (!res.ok) return null;

  const data = await res.json();
  const entry = data.items?.[0];
  const item = entry?.track;
  if (!item) return null;

  const album  = item.album;
  const artist = item.artists.map((a) => a.name).join(", ");
  const image  = album?.images?.[0]?.url ?? null;
  const playedAt = entry?.played_at ? Date.parse(entry.played_at) : null;

  return {
    title:     item.name,
    artist,
    album:     album?.name ?? null,
    image,
    url:       item.external_urls?.spotify ?? null,
    isPlaying: false,
    progress:  null,
    duration:  item.duration_ms ?? null,
    playedAt:  Number.isFinite(playedAt) ? playedAt : null,
    source:    "spotify",
  };
}

// ─── ListenBrainz (free YouTube Music scrobbles via Pano Scrobbler) ──────────

const coverArtCache = new Map();

async function resolveCoverArt(artist, title, releaseMbid) {
  const cacheKey = `${artist.toLowerCase()}::${title.toLowerCase()}`;
  if (coverArtCache.has(cacheKey)) return coverArtCache.get(cacheKey);

  let imageUrl = null;

  if (releaseMbid) {
    try {
      const caaRes = await fetch(
        `https://coverartarchive.org/release/${encodeURIComponent(releaseMbid)}/front-500`,
        { method: "HEAD", redirect: "follow" },
      );
      if (caaRes.ok) imageUrl = caaRes.url;
    } catch {
      // fall through to iTunes search
    }
  }

  if (!imageUrl) {
    try {
      const q = encodeURIComponent(`${artist} ${title}`);
      const res = await fetch(
        `https://itunes.apple.com/search?term=${q}&entity=song&limit=1`,
      );
      if (res.ok) {
        const data = await res.json();
        const art = data.results?.[0]?.artworkUrl100;
        if (art) imageUrl = art.replace("100x100bb", "600x600bb");
      }
    } catch {
      // optional art lookup
    }
  }

  if (coverArtCache.size > 100) coverArtCache.clear();
  coverArtCache.set(cacheKey, imageUrl);
  return imageUrl;
}

async function fetchListenBrainzEndpoint(path) {
  const headers = { Accept: "application/json" };
  if (LISTENBRAINZ_TOKEN) {
    headers.Authorization = `Token ${LISTENBRAINZ_TOKEN}`;
  }

  const res = await fetch(
    `https://api.listenbrainz.org/1/user/${encodeURIComponent(LISTENBRAINZ_USER)}/${path}`,
    { headers },
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ListenBrainz API error (${res.status}): ${text.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.payload?.listens?.[0] ?? null;
}

async function fetchListenBrainz() {
  if (!hasListenBrainz) return null;

  const playingNow = await fetchListenBrainzEndpoint("playing-now");
  const listen = playingNow || (await fetchListenBrainzEndpoint("listens?count=1"));
  const meta = listen?.track_metadata;
  if (!meta?.track_name) return null;

  const title = meta.track_name;
  const artist = meta.artist_name || "Unknown artist";
  const album = meta.release_name || null;
  const info = meta.additional_info || {};
  const mbid =
    meta.mbid_mapping?.caa_release_mbid ||
    meta.mbid_mapping?.release_mbid ||
    info.release_mbid ||
    null;

  const image = await resolveCoverArt(artist, title, mbid);
  const duration =
    typeof info.duration_ms === "number"
      ? info.duration_ms
      : typeof info.duration === "number"
        ? info.duration * 1000
        : null;
  const playedAt =
    typeof listen.listened_at === "number" ? listen.listened_at * 1000 : null;

  return {
    title,
    artist,
    album,
    image,
    url:       info.origin_url || null,
    isPlaying: Boolean(listen.playing_now),
    progress:  null,
    duration,
    playedAt,
    source:    "listenbrainz",
  };
}

// ─── merge sources ───────────────────────────────────────────────────────────

async function fetchNowPlaying() {
  const results = await Promise.allSettled([
    hasSpotify      ? fetchSpotify()      : Promise.resolve(null),
    hasListenBrainz ? fetchListenBrainz() : Promise.resolve(null),
  ]);

  const spotify =
    results[0].status === "fulfilled" ? results[0].value : null;
  const listenbrainz =
    results[1].status === "fulfilled" ? results[1].value : null;

  if (results[0].status === "rejected") {
    console.error("[spotify]", results[0].reason?.message || results[0].reason);
  }
  if (results[1].status === "rejected") {
    console.error("[listenbrainz]", results[1].reason?.message || results[1].reason);
  }

  // Prefer live playback first
  if (spotify?.isPlaying)      return spotify;
  if (listenbrainz?.isPlaying) return listenbrainz;

  // When both are recent history, pick whichever was played most recently
  if (spotify && listenbrainz) {
    if (spotify.playedAt && listenbrainz.playedAt) {
      return listenbrainz.playedAt > spotify.playedAt ? listenbrainz : spotify;
    }
    return spotify;
  }

  return spotify || listenbrainz || null;
}

// ─── CORS helper ─────────────────────────────────────────────────────────────

const CORS_HEADERS = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

// ─── server ──────────────────────────────────────────────────────────────────

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname === "/health") {
      return new Response("OK", { status: 200 });
    }

    if (url.pathname === "/api/now-playing") {
      try {
        const track = await fetchNowPlaying();
        return json({
          track,
          sources: {
            spotify:      hasSpotify,
            listenbrainz: hasListenBrainz,
          },
        });
      } catch (err) {
        console.error("[now-playing]", err.message);
        return json({ track: null, error: err.message }, 500);
      }
    }

    if (url.pathname === "/api/blog") {
      try {
        const headers = { "Content-Type": "application/json" };
        if (HASHNODE_TOKEN) headers["Authorization"] = HASHNODE_TOKEN;

        const response = await fetch("https://gql.hashnode.com", {
          method: "POST",
          headers,
          body: JSON.stringify({
            query: `
              query Publication {
                publication(host: "${HASHNODE_HOST}") {
                  posts(first: 10) {
                    edges {
                      node {
                        title
                        brief
                        slug
                        coverImage { url }
                        publishedAt
                        url
                      }
                    }
                  }
                }
              }
            `,
          }),
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Hashnode API error (${response.status}): ${text.slice(0, 200)}`);
        }
        const data = await response.json();
        return json(data);
      } catch (err) {
        console.error("[blog api proxy]", err.message);
        return json({ error: err.message }, 500);
      }
    }

    return new Response("Not Found", { status: 404 });
  },
});

const enabled = [
  hasSpotify      && "Spotify",
  hasListenBrainz && "ListenBrainz (YouTube Music via Pano)",
].filter(Boolean);

console.log(`🎵 Now-playing API on http://localhost:${PORT}`);
console.log(`   Sources: ${enabled.join(" · ")}`);
