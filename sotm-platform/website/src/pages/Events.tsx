import { Link } from 'react-router-dom'
import Marked from '../components/Mark'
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
        look="blue"
        lines={['Events']}
        cutout={{ name: 'portrait-arms-folded', alt: 'Apostle Segun Obadje', at: '72%' }}
        lede="Conferences, schools of ministry and visits with Apostle Segun Obadje and Pastor Funke Obadje."
      />

      <section className="gutter look-sun py-12 lg:py-16">
        {events.length > 0 ? (
          <>
            <h2 className="h-big">Coming up</h2>
            <ul className="mt-8 space-y-12">
              {events.map((event) => (
                <li key={`${event.title}-${event.isoDate}`}>
                  <p className="text-xl font-bold text-navy">{event.dateLabel}</p>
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
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href={MINISTRY_INSTAGRAM} {...external} className="btn-navy">
                Follow on Instagram
              </a>
              <a href={LINKS.morningDewYouTube} {...external} className="link">
                Join Morning Dew
              </a>
            </div>
          </>
        )}
      </section>

      <section className="gutter grid gap-x-16 gap-y-4 look-page py-12 lg:grid-cols-[1fr_1.6fr] lg:py-16">
        <h2 className="h-big draws lg:sticky lg:top-24 lg:self-start">
          <Marked text="Our *conferences*" />
        </h2>
        <ul>
          {gatherings.map((g) => (
            <PlatformRow key={g.name} platform={g} />
          ))}
        </ul>
      </section>

      <section className="gutter look-navy py-12 lg:py-16">
        <h2 className="h-big max-w-6xl">
          Invite them <span className="text-sun">to your city</span>
        </h2>
        <p className="lede mt-6 max-w-xl">
          Churches, conferences and campus fellowships host SOTM meetings. Send an invitation and the team will follow up
          with hosting guidelines.
        </p>
        <Link to="/contact" className="btn-sun mt-7">
          Send an invitation
        </Link>
      </section>
    </>
  )
}
