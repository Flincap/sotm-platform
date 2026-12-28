import { useState } from 'react'
import DewGlass from './DewGlass'
import NextBroadcast from './NextBroadcast'
import { LINKS, MORNING_DEW } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

/** Morning Dew, seen through dewy glass. YouTube loads only after a tap, which
    saves data for visitors on mobile networks. */
export default function MorningDew({ testimonies = false }: { testimonies?: boolean }) {
  const [playing, setPlaying] = useState(false)

  return (
    <section
      id="morning-dew"
      className="gutter relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden pb-14 pt-[52svh] text-white lg:justify-center lg:pb-20 lg:pt-20"
    >
      <DewGlass alt="Apostle Segun Obadje preaching" />
      <div className="lg:w-[52%]">
        <h2 className="h-big opens origin-left whitespace-nowrap !text-[clamp(2.9rem,7.6vw,8rem)]">Morning Dew</h2>
        <p className="lede mt-5 max-w-lg">
          &ldquo;Rain is seasonal, but the dew of the morning is constant.&rdquo; Pray live with Apostle Segun Obadje.
        </p>
        <p className="mt-6 max-w-md text-lg font-bold">{MORNING_DEW.scheduleLabel}</p>
        <NextBroadcast className="mt-1 text-white/85" />
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-5">
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group flex items-center gap-4 text-left text-lg font-bold"
          >
            <span className="pulse flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-full bg-gold-bright text-ink transition-transform duration-300 group-hover:scale-110">
              <svg width="22" height="24" viewBox="0 0 20 22" fill="currentColor" aria-hidden="true">
                <path d="M3 1.5v19L20 11 3 1.5Z" />
              </svg>
            </span>
            Play the latest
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

      {playing && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-ink">
          <iframe
            className="aspect-video max-h-full w-full max-w-[calc((100svh-6rem)*16/9)] bg-black"
            src={`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(MORNING_DEW.playlistId)}&autoplay=1`}
            title="Morning Dew with Apostle Segun Obadje"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
          <button type="button" onClick={() => setPlaying(false)} className="btn-gold absolute bottom-5 left-5">
            Close video
          </button>
        </div>
      )}
    </section>
  )
}
