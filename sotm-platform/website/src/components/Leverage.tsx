import Stretch from './Stretch'
import { LINKS } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }
const NAME = ['The', 'Leverage']

/** The Leverage devotional in the Big stretch look: flat yellow, sharp blue
    words that fill the width, and him in full colour close to them. */
export default function Leverage() {
  return (
    <section id="leverage" className="look-sun relative overflow-hidden">
      <div className="gutter grid pt-10 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10 lg:pt-14">
        <div className="min-w-0 lg:pb-14">
          <Stretch lines={NAME} height={0.24} className="text-sharp" />
          <p className="lede mt-6 max-w-lg font-semibold">
            Over 650,000 copies given out free. A Bible passage, a short teaching and a confession, every day.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href={LINKS.leverageWhatsApp} {...external} className="btn-navy">
              Get it on WhatsApp
            </a>
            <a href={LINKS.leverageTelegram} {...external} className="link">
              Get it on Telegram
            </a>
          </div>
        </div>
        <div className="relative mt-6 h-[82vw] sm:h-[26rem] lg:mt-0 lg:h-auto lg:min-h-[28rem]">
          <img
            src="/images/cutouts/desk-smiling-l.webp"
            srcSet="/images/cutouts/desk-smiling-s.webp 640w, /images/cutouts/desk-smiling-l.webp 1264w"
            sizes="(min-width: 1024px) 36vw, 80vw"
            alt="Apostle Segun Obadje smiling"
            loading="lazy"
            className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
          />
        </div>
      </div>
    </section>
  )
}
