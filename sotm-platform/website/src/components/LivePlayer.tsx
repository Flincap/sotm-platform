import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LINKS, MORNING_DEW } from '../data'
import { usePlayer } from '../lib/player'
import type { LatestVideo } from '../lib/latestVideo'

const HOST = 'https://www.youtube.com'

/** Plays the newest Morning Dew. YouTube's player can take many seconds on a
    slow network, so the video's own picture shows until it has really started. */
export default function LivePlayer({ video, onClose }: { video: LatestVideo | null; onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const fallback = useRef(0)
  const [ready, setReady] = useState(false)
  const [slow, setSlow] = useState(false)
  // Kept from the moment of the tap, so a late answer never restarts the video
  const [chosen] = useState(video)
  const { pause } = usePlayer()

  // Never two voices at once
  useEffect(pause, [pause])

  const options = `autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`
  const src = chosen
    ? `${HOST}/embed/${chosen.id}?${options}`
    : `${HOST}/embed/videoseries?list=${encodeURIComponent(MORNING_DEW.playlistId)}&${options}`
  const watch = chosen ? `${HOST}/watch?v=${chosen.id}` : LINKS.morningDewYouTube

  useEffect(() => {
    close.current?.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'
    let reveal = 0
    // The player only talks back after it hears "listening"
    const hello = window.setInterval(() => {
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), HOST)
    }, 400)
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== HOST || e.source !== frame.current?.contentWindow) return
      let state: number | undefined
      try {
        const data = JSON.parse(String(e.data)) as { event?: string; info?: { playerState?: number } | number }
        state = typeof data.info === 'number' && data.event === 'onStateChange' ? data.info : (data.info as { playerState?: number })?.playerState
      } catch {
        return
      }
      window.clearInterval(hello)
      if (state === 1) setReady(true)
      // Some phones block sound until a second tap. Show YouTube's own button.
      if (!reveal) reveal = window.setTimeout(() => setReady(true), 2500)
    }
    window.addEventListener('message', onMessage)
    const slowTimer = window.setTimeout(() => setSlow(true), 9000)
    return () => {
      window.removeEventListener('message', onMessage)
      window.clearInterval(hello)
      window.clearTimeout(slowTimer)
      window.clearTimeout(reveal)
      window.clearTimeout(fallback.current)
      document.body.style.overflow = ''
    }
  }, [])

  // Opens over the whole screen, so it is always where the visitor is looking
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Morning Dew video"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="look-navy fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6"
    >
      <div className="relative aspect-video w-full max-w-[calc((100dvh-7rem)*16/9)] overflow-hidden bg-black">
        <iframe
          ref={frame}
          className="absolute inset-0 h-full w-full"
          src={src}
          title={chosen?.title || 'Morning Dew with Apostle Segun Obadje'}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          // If the player never talks back, show it anyway
          onLoad={() => {
            fallback.current = window.setTimeout(() => setReady(true), 6000)
          }}
        />
        {!ready && (
          <div className="pointer-events-none absolute inset-0 bg-navy">
            {chosen && (
              <img
                src={`https://i.ytimg.com/vi/${chosen.id}/hqdefault.jpg`}
                alt=""
                className="h-full w-full object-cover opacity-60"
              />
            )}
            <p role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-4 font-bold text-white">
              <span aria-hidden="true" className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-sun" />
              {slow ? 'Your network is slow. Still loading…' : 'Loading the video…'}
            </p>
          </div>
        )}
      </div>
      <div className="flex items-center gap-7">
        <button ref={close} type="button" onClick={onClose} className="btn-sun">
          Close video
        </button>
        <a href={watch} target="_blank" rel="noopener noreferrer" className="link text-white">
          Open on YouTube
        </a>
      </div>
    </div>,
    document.body,
  )
}
