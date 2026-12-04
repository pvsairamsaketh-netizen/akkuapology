// Content lives in /content/apology.json (one source of truth for Django and React).
// The JSON and the photos are bundled into the build, so the site works fully on its own
// (e.g. on Vercel). When the Django backend is running, its API is used instead.
import fallback from '../../content/apology.json'

const photoModules = import.meta.glob('../../backend/apology/static/apology/photos/*.{jpg,jpeg,png,webp,gif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const bundledPhotos = Object.keys(photoModules)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((k, i) => ({ url: photoModules[k], caption: fallback.photoCaptions?.[i] || '' }))

// Optional background song: backend/apology/static/apology/music.(mp3|m4a|aac|ogg)
const musicModules = import.meta.glob('../../backend/apology/static/apology/music.{mp3,m4a,aac,ogg,MP3,M4A}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const bundledMusic = Object.values(musicModules)[0] || null

export const FALLBACK = { ...fallback, photos: bundledPhotos, music: bundledMusic }

export async function fetchContent() {
  try {
    const res = await fetch('/api/content/', { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(res.statusText)
    const data = await res.json()
    return { ...FALLBACK, ...data, photos: data.photos?.length ? data.photos : bundledPhotos, music: bundledMusic || data.music }
  } catch {
    return FALLBACK
  }
}

export function sendResponse(answer, extra = {}) {
  return fetch('/api/respond/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answer, ...extra }),
    keepalive: true,
  }).catch(() => {})
}
