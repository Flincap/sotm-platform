import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BookRiver from '../components/BookRiver'
import Drift from '../components/Drift'
import Leverage from '../components/Leverage'
import Lit from '../components/Lit'
import MorningDew from '../components/MorningDew'
import Nations from '../components/Nations'
import Photo from '../components/Photo'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import TeachingSeriesList from '../components/TeachingSeriesList'
import { fetchFeatured, fetchMessages, formatDate, type ApiMessage } from '../lib/api'
import { BOOKS, SITE_DESCRIPTION, VISION, VISION_REF, upcomingEvents } from '../data'

export default function Home() {
  const events = upcomingEvents().slice(0, 3)

  // Featured messages first, then the newest. If the library is offline the
  // moving titles stay hidden.
  const [latest, setLatest] = useState<ApiMessage[]>([])
  const [total, setTotal] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    void Promise.allSettled([
      fetchFeatured(controller.signal),
      fetchMessages(1, {}, { field: 'date', order: 'desc' }, controller.signal),
    ]).then(([featured, page]) => {
      if (controller.signal.aborted) return
      const all = [
        ...(featured.status === 'fulfilled' ? featured.value : []),
        ...(page.status === 'fulfilled' ? page.value.data : []),
      ]
      setLatest(all.filter((m, i) => all.findIndex((x) => x.id === m.id) === i).slice(0, 12))
      if (page.status === 'fulfilled') setTotal(page.value.totalMessages)
    })
    return () => controller.abort()
  }, [])

  const half = Math.ceil(latest.length / 2)
  const rows = latest.length > 3 ? [latest.slice(0, half), latest.slice(half)] : latest.length ? [latest] : []

  return (
    <>
      <Seo title="Teaching New Creation Realities" description={SITE_DESCRIPTION} />

      <Stage
        home
        title="New Creation"
        phoneLines={['New', 'Creation']}
        tone="steel"
        cutout={{ name: 'segun-and-funke-obadje', alt: 'Apostle Segun Obadje and Pastor Funke Obadje', at: '64%' }}
        lede="Realities, taught with simplicity and clarity by Apostle Segun and Pastor Funke Obadje."
      >
        <Link to="/messages" className="btn-ink">
          Listen to messages
        </Link>
        <a href="#morning-dew" className="link">
          Join Morning Dew
        </a>
      </Stage>

      <MorningDew />

      {/* Messages: the real titles from the library, moving past */}
      <section className="overflow-hidden bg-white pt-20 lg:pt-28">
        <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className="h-big opens origin-left whitespace-nowrap">Messages</h2>
          <Link to="/messages" className="btn-plum">
            {total > 0 ? `Hear all ${total.toLocaleString('en-GB')}` : 'Hear them all'}
          </Link>
        </div>
        {rows.length > 0 && (
          <div className="mt-10 pb-14 lg:mt-14 lg:pb-20">
            {rows.map((row, r) => (
              <Drift key={r} label="Latest messages" speed={r ? -48 : 48} className="py-3">
                {(copy) =>
                  row.map((m) => (
                    <li key={m.id} className="mr-10 shrink-0 sm:mr-16">
                      <Link
                        to={`/messages/${m.id}`}
                        state={{ message: m }}
                        tabIndex={copy ? -1 : undefined}
                        className="title-drift block whitespace-nowrap font-extrabold"
                      >
                        {m.title}
                        <span className="mt-1 block text-base font-semibold tracking-normal text-ink-mute">
                          {formatDate(m.date)}
                        </span>
                      </Link>
                    </li>
                  ))
                }
              </Drift>
            ))}
          </div>
        )}
        <TeachingSeriesList />
      </section>

      <section className="overflow-hidden bg-parchment pt-20 lg:pt-28">
        <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className="h-big opens origin-left whitespace-nowrap">Books</h2>
          <Link to="/books" className="btn-ink">
            See all {BOOKS.length}
          </Link>
        </div>
        <BookRiver />
      </section>

      <Leverage />

      {/* The nations */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <div className="gutter grid items-center gap-8 py-16 lg:min-h-[100svh] lg:grid-cols-[1fr_1.05fr] lg:py-10">
          <div className="relative z-10">
            <h2 className="sr-only">Our vision</h2>
            <Lit className="h-mid !text-[clamp(1.75rem,3.1vw,3rem)] !leading-[1.12] !tracking-[-0.03em]">{VISION}</Lit>
            <p className="mt-6 text-white/80">{VISION_REF}</p>
          </div>
          <Nations className="lg:-ml-[4%] lg:w-[108%]" />
        </div>
      </section>

      {/* Meetings show only when a confirmed date is in data.ts */}
      {events.length > 0 && (
        <section className="gutter bg-white py-20">
          <h2 className="h-big opens origin-left">Meetings</h2>
          <ul className="mt-10 space-y-8">
            {events.map((event) => (
              <li key={`${event.title}-${event.isoDate}`}>
                <p className="text-lg font-bold text-plum">{event.dateLabel}</p>
                <h3 className="h-mid mt-1">{event.title}</h3>
                <p className="mt-2 text-lg">
                  {event.venue}, {event.city}
                </p>
              </li>
            ))}
          </ul>
          <Link to="/events" className="btn-ink mt-10">
            See all events
          </Link>
        </section>
      )}

      {/* Meet them */}
      <section className="relative isolate overflow-hidden bg-steel text-ink">
        <div className="lg:absolute lg:inset-0 lg:-z-10">
          <Photo
            name="portrait-wide"
            alt="Apostle Segun Obadje smiling"
            sizes="100vw"
            className="aspect-[5/4] h-full w-full object-cover object-[70%_18%]"
          />
        </div>
        <div className="gutter flex flex-col items-start justify-center py-14 lg:min-h-[100svh] lg:w-[50%]">
          <h2 className="h-big opens origin-left !text-[clamp(2.6rem,6vw,6.5rem)]">Apostle Segun Obadje</h2>
          <p className="lede mt-6 max-w-md font-semibold">
            President of SOTM and Set-Man of God&rsquo;s Love Tabernacle (GLT) Church Worldwide.
          </p>
          <Link to="/about" className="btn-ink mt-8">
            Read their story
          </Link>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-plum text-white">
        <div className="absolute inset-0 -z-10 [--ray:0.13]" aria-hidden="true">
          <div className="stage-rays" />
        </div>
        <div className="gutter flex flex-col items-start py-24 lg:py-36">
          <h2 className="h-big opens origin-left text-gold-bright !text-[clamp(3rem,11vw,12rem)]">Partner with us</h2>
          <p className="lede mt-6 max-w-lg font-semibold">
            Pray, give and help put teaching into hands and homes across the nations.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link to="/partner" className="btn-gold">
              Become a partner
            </Link>
            <Link to="/give" className="link">
              Give
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
