import { Link } from 'react-router-dom'
import PlatformRow from '../components/PlatformRow'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { LINKS, MINISTRY_INSTAGRAM, PLATFORMS, upcomingEvents } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function Events() {
  const events = upcomingEvents()
  const gatherings = PLATFORMS.filter((p) => p.category === 'Conferences & Events')

  return (
    <>
      <Seo
        title="Events"
        description="Meetings and conferences of SOTM, and how to invite Apostle Segun Obadje and Pastor Funke Obadje to your city."
      />

      <Stage
        title="Events"
        tone="ink"
        lights="preaching-with-notes"
        cutout={{ name: 'preaching-open-hand', alt: 'Apostle Segun Obadje preaching', at: '70%' }}
        lede="Conferences, schools of ministry and visits with Apostle Segun and Pastor Funke Obadje."
      />

      <section className="gutter bg-gold-bright py-20 text-ink lg:py-28">
        {events.length > 0 ? (
          <>
            <h2 className="h-big opens origin-left">Coming up</h2>
            <ul className="mt-12 space-y-12">
              {events.map((event) => (
                <li key={`${event.title}-${event.isoDate}`}>
                  <p className="text-xl font-bold text-plum-deep">{event.dateLabel}</p>
                  <h3 className="h-mid mt-1">{event.title}</h3>
                  <p className="lede mt-2">
                    {event.venue}, {event.city}. Hosted by {event.host}.
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h2 className="h-mid max-w-4xl">The next dates will be listed here once they are confirmed.</h2>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href={MINISTRY_INSTAGRAM} {...external} className="btn-ink">
                Follow on Instagram
              </a>
              <a href={LINKS.morningDewYouTube} {...external} className="link">
                Join Morning Dew
              </a>
            </div>
          </>
        )}
      </section>

      <section className="gutter grid gap-x-16 gap-y-8 bg-white py-20 lg:grid-cols-[1fr_1.6fr] lg:py-28">
        <h2 className="h-big !text-[clamp(2.4rem,4.4vw,4.75rem)] lg:sticky lg:top-24 lg:self-start">Our conferences</h2>
        <ul>
          {gatherings.map((g, i) => (
            <PlatformRow key={g.name} platform={g} startOpen={i === 0} />
          ))}
        </ul>
      </section>

      <section className="gutter bg-plum py-20 text-white lg:py-32">
        <h2 className="h-big opens max-w-6xl origin-left">Invite them to your city</h2>
        <p className="lede mt-6 max-w-xl">
          Churches, conferences and campus fellowships host SOTM meetings. Send an invitation and the team will follow up
          with hosting guidelines.
        </p>
        <Link to="/contact" className="btn-gold mt-9">
          Send an invitation
        </Link>
      </section>
    </>
  )
}
