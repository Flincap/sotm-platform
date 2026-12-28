export interface LatestVideo {
  id: string
  title: string
  published: string
}

/** The newest Morning Dew, from /api/latest-video. Returns null if it cannot
    be reached, and the player then uses the playlist, newest first. */
export async function fetchLatestVideo(signal?: AbortSignal): Promise<LatestVideo | null> {
  try {
    const res = await fetch('/api/latest-video', { signal, headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    const video = (await res.json()) as LatestVideo
    return /^[\w-]{11}$/.test(video.id) ? video : null
  } catch {
    return null
  }
}
