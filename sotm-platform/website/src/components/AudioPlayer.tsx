import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import PlayIcon from './PlayIcon'
import { audioUrl, toDisplayImageUrl, type ApiMessage } from '../lib/api'
import { PlayerContext, clock, savePosition, savedPosition } from '../lib/player'

const SPEEDS = [1, 1.25, 1.5, 2]

/** One audio player for the whole site. It sits outside the pages, so a
    message keeps playing while people move around. */
export default function AudioPlayer({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [message, setMessage] = useState<ApiMessage | null>(null)
  const [playing, setPlaying] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [failed, setFailed] = useState(false)
  const [speed, setSpeed] = useState(1)
  const lastSaved = useRef(0)

  const start = useCallback(() => {
    // Refused when the phone wants another tap first. The bar then shows Play.
    audio.current?.play().catch(() => setWaiting(false))
  }, [])

  const pause = useCallback(() => audio.current?.pause(), [])

  const toggle = useCallback(
    (next: ApiMessage) => {
      const el = audio.current
      const src = audioUrl(next.downloadUrl)
      if (!el || !src) return
      if (message?.id === next.id && !failed) {
        if (el.paused) start()
        else el.pause()
        return
      }
      if (message && el.currentTime > 5) savePosition(message, el.currentTime)
      setMessage(next)
      setFailed(false)
      setWaiting(true)
      el.src = src
      el.defaultPlaybackRate = speed
      el.playbackRate = speed
      start()
    },
    [message, failed, speed, start],
  )

  const skip = useCallback((by: number) => {
    const el = audio.current
    if (!el || !Number.isFinite(el.duration)) return
    el.currentTime = Math.min(Math.max(0, el.currentTime + by), el.duration - 1)
  }, [])

  const close = () => {
    const el = audio.current
    if (el && message) {
      if (el.currentTime > 5) savePosition(message, el.currentTime)
      el.pause()
      el.removeAttribute('src')
      el.load()
    }
    setMessage(null)
    setPlaying(false)
    setWaiting(false)
  }

  const nextSpeed = () => {
    const value = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
    setSpeed(value)
    if (audio.current) {
      audio.current.defaultPlaybackRate = value
      audio.current.playbackRate = value
    }
  }

  // Title and buttons on the phone's lock screen.
  useEffect(() => {
    if (!('mediaSession' in navigator) || !message) return
    const session = navigator.mediaSession
    const image = toDisplayImageUrl(message.imageUrl ?? undefined)
    session.metadata = new MediaMetadata({
      title: message.title,
      artist: message.speaker,
      album: 'Segun Obadje Teaching Ministries',
      artwork: image ? [{ src: image }] : [],
    })
    const actions: [MediaSessionAction, () => void][] = [
      ['play', start],
      ['pause', pause],
      ['seekbackward', () => skip(-15)],
      ['seekforward', () => skip(30)],
    ]
    for (const [name, run] of actions) {
      try {
        session.setActionHandler(name, run)
      } catch {
        /* this browser does not know that button */
      }
    }
    return () => {
      session.metadata = null
    }
  }, [message, pause, skip, start])

  const value = useMemo(() => ({ message, playing, toggle, pause }), [message, playing, toggle, pause])
  const skipButton = 'flex h-12 w-14 items-center justify-center gap-1 text-sm font-bold transition-colors hover:text-sun'

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audio}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPlaying={() => setWaiting(false)}
        onWaiting={() => setWaiting(true)}
        onPause={(e) => {
          setPlaying(false)
          setWaiting(false)
          const { currentTime, ended } = e.currentTarget
          if (message && currentTime > 5 && !ended) savePosition(message, currentTime)
        }}
        onLoadedMetadata={(e) => {
          const at = message ? savedPosition(message.id) : 0
          if (at > 10 && at < e.currentTarget.duration - 30) e.currentTarget.currentTime = at
        }}
        onTimeUpdate={(e) => {
          const now = Date.now()
          const { currentTime } = e.currentTarget
          if (message && currentTime > 5 && now - lastSaved.current > 5000) {
            lastSaved.current = now
            savePosition(message, currentTime)
          }
        }}
        onEnded={() => {
          setPlaying(false)
          if (message) savePosition(message, 0, true)
        }}
        onError={(e) => {
          if (!e.currentTarget.getAttribute('src')) return // closed on purpose
          setFailed(true)
          setPlaying(false)
          setWaiting(false)
        }}
      />
      {message && (
        <>
          {/* Keeps the end of the footer clear of the bar. */}
          <div className="h-[8.75rem] bg-navy md:h-[5.75rem]" aria-hidden="true" />
          <section
            aria-label="Audio player"
            className="look-navy fixed inset-x-0 bottom-0 z-40 shadow-[0_-12px_32px_rgba(10,20,48,0.35)]"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <SeekBar key={message.id} audio={audio} fallback={(message.duration ?? 0) * 60} />
            <div className="gutter grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 pb-3 pt-3 md:grid-cols-[1fr_auto_1fr] md:pb-4">
              <Link to={`/messages/${message.id}`} state={{ message }} className="min-w-0">
                <span className="block truncate font-bold leading-snug">{message.title}</span>
                <span className="block truncate text-sm text-white/80" aria-live="polite">
                  {failed ? 'This did not play. Check your network and try again.' : message.speaker}
                </span>
              </Link>
              <button
                type="button"
                onClick={close}
                aria-label="Close player"
                className="-mr-3 flex h-11 w-11 items-center justify-center transition-colors hover:text-sun md:order-3 md:justify-self-end"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="m3 3 12 12M15 3 3 15" />
                </svg>
              </button>
              <div className="col-span-2 flex items-center justify-between md:order-2 md:col-span-1 md:gap-5">
                <span className="hidden w-14 md:block" aria-hidden="true" />
                <button type="button" onClick={() => skip(-15)} aria-label="Back 15 seconds" className={skipButton}>
                  <TurnIcon /> 15
                </button>
                <button
                  type="button"
                  onClick={() => toggle(message)}
                  aria-label={playing ? 'Pause' : 'Play'}
                  className="flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-sun text-navy transition-transform hover:scale-105"
                >
                  {waiting ? (
                    <span aria-hidden="true" className="h-6 w-6 animate-spin rounded-full border-[3px] border-navy/25 border-t-navy" />
                  ) : (
                    <PlayIcon playing={playing} size={22} />
                  )}
                </button>
                <button type="button" onClick={() => skip(30)} aria-label="Forward 30 seconds" className={skipButton}>
                  <TurnIcon forward /> 30
                </button>
                <button
                  type="button"
                  onClick={nextSpeed}
                  aria-label={`Speed ${speed} times. Change speed`}
                  className="order-first h-11 w-14 text-left font-bold underline decoration-sun decoration-[3px] underline-offset-[6px] md:order-none md:text-center"
                >
                  {speed}x
                </button>
                <Elapsed key={message.id} audio={audio} />
              </div>
            </div>
          </section>
        </>
      )}
    </PlayerContext.Provider>
  )
}

function TurnIcon({ forward = false }: { forward?: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={forward ? '-scale-x-100' : ''}
    >
      <path d="M3 3.5V8h4.5M3.4 8A7.2 7.2 0 1 1 2.9 11.4" />
    </svg>
  )
}

/** Follows the audio's clock without redrawing the rest of the page. */
function useClock(audio: RefObject<HTMLAudioElement>) {
  const [time, setTime] = useState({ now: 0, total: 0 })
  useEffect(() => {
    const el = audio.current
    if (!el) return
    const events = ['timeupdate', 'seeking', 'loadedmetadata', 'durationchange', 'emptied']
    const update = () => setTime({ now: el.currentTime, total: Number.isFinite(el.duration) ? el.duration : 0 })
    events.forEach((name) => el.addEventListener(name, update))
    return () => events.forEach((name) => el.removeEventListener(name, update))
  }, [audio])
  return time
}

/** Time played so far. */
function Elapsed({ audio }: { audio: RefObject<HTMLAudioElement> }) {
  const { now } = useClock(audio)
  return <span className="w-14 text-right text-sm font-bold tabular-nums">{clock(now)}</span>
}

function SeekBar({ audio, fallback }: { audio: RefObject<HTMLAudioElement>; fallback: number }) {
  const { now, total } = useClock(audio)
  const max = total || fallback
  const done = max ? Math.min(100, (now / max) * 100) : 0
  return (
    <div className="relative h-2">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-white/20">
        <div className="h-full bg-sun" style={{ width: `${done}%` }} />
      </div>
      <input
        type="range"
        min={0}
        max={Math.floor(max) || 1}
        step={1}
        value={Math.floor(now)}
        disabled={!total}
        onChange={(e) => {
          if (audio.current) audio.current.currentTime = Number(e.target.value)
        }}
        aria-label="Move through the message"
        aria-valuetext={`${clock(now)} of ${clock(max)}`}
        className="peer absolute inset-x-0 -top-3 m-0 h-7 w-full cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-sun peer-focus-visible:ring-4 peer-focus-visible:ring-white"
        style={{ left: `clamp(7px, ${done}%, calc(100% - 7px))` }}
      />
    </div>
  )
}
