import Leverage from '../components/Leverage'
import Marked from '../components/Mark'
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
        look="page"
        lines={['Your *daily* Word']}
        phoneLines={['Your *daily*', 'Word']}
        cutout={{ name: 'bw-hand-on-chin', alt: 'Apostle Segun Obadje smiling', at: '74%' }}
        lede="Pray, read and grow with Apostle Segun Obadje every day."
      >
        <a href="#morning-dew" className="btn-navy">
          Morning Dew
        </a>
        <a href="#leverage" className="link">
          The Leverage
        </a>
      </Stage>

      <MorningDew testimonies />
      <Leverage />

      <section className="look-page py-12 lg:py-16">
        <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className="h-big draws">
            <Marked text="Bible *reading plans*" />
          </h2>
          <a href={LINKS.bibleApp} {...external} className="link text-navy">
            See them on the Bible App
          </a>
        </div>
        <ul className="mt-7">
          {BIBLE_PLANS.map((plan) => (
            <li key={plan.url} className="row-clip">
              <div className="row-sweep gutter group">
                <a
                  href={plan.url}
                  {...external}
                  className="h-mid block py-3 transition-transform duration-500 [@media(hover:hover)]:group-hover:translate-x-3"
                >
                  {plan.title}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter flex flex-col items-start gap-8 look-navy py-12 lg:flex-row lg:items-end lg:justify-between lg:py-16">
        <h2 className="h-big">Podcast</h2>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
          <a href={LINKS.spotify} {...external} className="btn-sun">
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
