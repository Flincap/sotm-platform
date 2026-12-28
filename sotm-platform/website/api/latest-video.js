/* Answers one question: what is the newest Morning Dew video on YouTube?
   Reads YouTube's public feed, so there is no key or password to look after.
   Vercel keeps the answer for five minutes, so YouTube is not asked each time. */
const PLAYLIST = 'PLAbiJDbINw7yAEWvqDMvNNsmqMVAcgsQf'
const FEED = `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST}`

const plain = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

export function newest(xml) {
  const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
    .map(([, entry]) => ({
      id: entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1],
      title: plain(entry.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''),
      published: entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? '',
    }))
    .filter((video) => video.id && !/^(private|deleted) video$/i.test(video.title))
  return videos.sort((a, b) => b.published.localeCompare(a.published))[0] ?? null
}

export default async function handler(_request, response) {
  try {
    const feed = await fetch(FEED, { signal: AbortSignal.timeout(6000) })
    if (!feed.ok) throw new Error(`YouTube answered ${feed.status}`)
    const video = newest(await feed.text())
    if (!video) throw new Error('No video in the feed')
    response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400')
    response.status(200).json(video)
  } catch (error) {
    console.error('latest-video:', error)
    response.setHeader('Cache-Control', 'no-store')
    response.status(502).json({ error: 'The latest video could not be read from YouTube.' })
  }
}
