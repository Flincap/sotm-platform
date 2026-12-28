import { useEffect, useRef, useState } from 'react'
import DewGlass from './DewGlass'
import LivePlayer from './LivePlayer'
import NextBroadcast from './NextBroadcast'
import { LINKS, MORNING_DEW } from '../data'
import { fetchLatestVideo, type LatestVideo } from '../lib/latestVideo'

const external = { target: '_blank', rel: 'noopener noreferrer' }

/** Morning Dew, seen through dewy glass. The newest video is looked up as the
    section comes near. YouTube's player loads only after a tap, to save data. */
export default function MorningDew({ testimonies = false }: { testimonies?: boolean }) {
  const [playing, setPlaying] = useState(false)
  const [latest, setLatest] = useState<LatestVideo | null>(null)
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const controller = new AbortController()
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        // Open the line to YouTube early so the video starts sooner
        for (const host of ['https://www.youtube.com', 'https://i.ytimg.com']) {
          if (document.head.querySelector(`link[rel="preconnect"][href="${host}"]`)) continue
          const link = document.createElement('link')
          link.rel = 'preconnect'
          link.href = host
          document.head.appendChild(link)
        }
        void fetchLatestVideo(controller.signal).then((video) => {
          if (!controller.signal.aborted) setLatest(video)
        })
      },
      { rootMargin: '600px' },
    )
    observer.observe(el)
    return () => {
      controller.abort()
      observer.disconnect()
    }
  }, [])

  const date = latest?.published
    ? new Date(latest.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Africa/Lagos' })
    : ''

  return (
    <section
      ref={root}
      id="morning-dew"
      className="gutter relative isolate flex min-h-[88svh] lg:min-h-[44rem] flex-col justify-end overflow-hidden look-navy pb-10 pt-[47svh] lg:justify-center lg:pb-14 lg:pt-14"
    >
      <DewGlass alt="Apostle Segun Obadje preaching" />
      <div className="lg:w-[52%]">
        <h2 className="sr-only">Morning Dew</h2>
        <img
          src="/images/morning-dew-logo.webp"
          alt=""
          width={791}
          height={791}
          loading="lazy"
          className="h-28 w-auto sm:h-40 lg:h-48"
        />
        <p className="mt-4 font-bebas text-[clamp(3.2rem,6.4vw,6.2rem)] uppercase leading-[0.9]">
          Weekdays <span className="block text-sun sm:inline">6:00am WAT</span>
        </p>
        <p className="lede mt-4 max-w-lg font-medium">
          &ldquo;Rain is seasonal, but the dew of the morning is constant.&rdquo; Pray live with Apostle Segun Obadje.
        </p>
        <p className="mt-4 font-bold">{MORNING_DEW.scheduleLabel}</p>
        <NextBroadcast className="mt-1 text-white/85" />
        <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-5">
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group flex items-center gap-4 text-left text-lg font-bold"
          >
            <span className="pulse flex h-16 w-16 shrink-0 items-center justify-center rounded-full look-sun transition-transform duration-300 group-hover:scale-110">
              <svg width="22" height="24" viewBox="0 0 20 22" fill="currentColor" aria-hidden="true">
                <path d="M3 1.5v19L20 11 3 1.5Z" />
              </svg>
            </span>
            <span>
              Play the latest
              {date && <span className="block text-base font-medium text-white/85">{date}</span>}
            </span>
          </button>
          <a href={LINKS.morningDewYouTube} {...external} className="link">
            Join on YouTube
          </a>
          <a href={LINKS.morningDewMixlr} {...external} className="link">
            Listen on Mixlr
          </a>
          {testimonies && (
            <a href={LINKS.morningDewTestimonies} {...external} className="link">
              Read testimonies
            </a>
          )}
        </div>
      </div>

      {playing && <LivePlayer video={latest} onClose={() => setPlaying(false)} />}
    </section>
  )
}
