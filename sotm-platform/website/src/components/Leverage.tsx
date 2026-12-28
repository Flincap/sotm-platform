import Photo from './Photo'
import { LINKS } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

/** The Leverage devotional: gold page with a photo that opens from a point. */
export default function Leverage() {
  return (
    <section id="leverage" className="relative isolate overflow-hidden bg-gold-bright text-ink">
      <div className="grid lg:min-h-[92svh] lg:grid-cols-[1.15fr_1fr] lg:items-stretch">
        <div className="gutter relative z-10 flex flex-col justify-center py-16 lg:py-24">
          <h2 className="h-big opens origin-left whitespace-nowrap">The Leverage</h2>
          <p className="mt-8 font-extrabold leading-none tracking-[-0.05em] text-plum-deep [font-size:clamp(3.4rem,9.5vw,9.5rem)] [font-stretch:80%]">
            650,000+
          </p>
          <p className="lede mt-6 max-w-md font-semibold">
            copies given out free. A Bible passage, a short teaching and a confession, every day.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href={LINKS.leverageWhatsApp} {...external} className="btn-ink">
              Get it on WhatsApp
            </a>
            <a href={LINKS.leverageTelegram} {...external} className="link">
              Get it on Telegram
            </a>
          </div>
        </div>
        <div className="unsheathe relative h-[80vw] overflow-hidden lg:h-auto">
          <Photo
            name="writing"
            alt="Apostle Segun Obadje writing at his desk"
            className="drift-up absolute inset-0 h-[118%] w-full object-cover object-[50%_80%]"
          />
        </div>
      </div>
    </section>
  )
}
