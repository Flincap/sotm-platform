import Leverage from '../components/Leverage'
import MorningDew from '../components/MorningDew'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { BIBLE_PLANS, LINKS } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function Daily() {
  return (
    <>
      <Seo
        title="Daily Word: Morning Dew and The Leverage"
        description="Pray with Apostle Segun Obadje on Morning Dew, Mondays to Fridays at 6:00am Nigerian time, and get The Leverage devotional free every day."
      />
      <Stage
        title="Daily Word"
        phoneLines={['Daily', 'Word']}
        tone="steel"
        cutout={{ name: 'desk-smiling', alt: 'Apostle Segun Obadje smiling', at: '66%' }}
        lede="Pray, read and grow with Apostle Segun every day."
      >
        <a href="#morning-dew" className="btn-ink">
          Morning Dew
        </a>
        <a href="#leverage" className="link">
          The Leverage
        </a>
      </Stage>

      <MorningDew testimonies />
      <Leverage />

      <section className="bg-parchment py-20 lg:py-28">
        <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className="h-big opens origin-left">Bible plans</h2>
          <a href={LINKS.bibleApp} {...external} className="link text-plum">
            See them on the Bible App
          </a>
        </div>
        <ul className="mt-10">
          {BIBLE_PLANS.map((plan) => (
            <li key={plan.url} className="row-clip">
              <div className="row-sweep gutter group transition-colors duration-300 focus-within:text-white [@media(hover:hover)]:hover:text-white">
                <a
                  href={plan.url}
                  {...external}
                  className="h-mid block py-4 transition-transform duration-500 [@media(hover:hover)]:group-hover:translate-x-3"
                >
                  {plan.title}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter flex flex-col items-start gap-8 bg-ink py-20 text-white lg:flex-row lg:items-end lg:justify-between lg:py-28">
        <h2 className="h-big opens origin-left">Podcast</h2>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
          <a href={LINKS.spotify} {...external} className="btn-gold">
            Listen on Spotify
          </a>
          <a href={LINKS.applePodcasts} {...external} className="link">
            Apple Podcasts
          </a>
        </div>
      </section>
    </>
  )
}
