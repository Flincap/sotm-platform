import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { CONTACT_EMAIL } from '../data'

const PARTNER_WORKS = [
  {
    title: 'Spreading the Word',
    body: 'Messages, broadcasts and over 650,000 free copies of The Leverage devotional across the nations.',
    look: 'bg-gold-bright text-ink',
  },
  {
    title: 'Missions & outreach',
    body: 'Apostolic visits, healing schools and charity outreaches in cities and communities partners may never visit in person.',
    look: 'bg-parchment text-ink',
  },
  {
    title: 'Media & broadcasts',
    body: 'Morning Dew, Sphere of Grace, the Online Healing School and Bible Truths on Air stay on air because of partners.',
    look: 'bg-ink text-white',
  },
]

const BENEFITS = [
  'Regular prayer cover from Apostle Segun and Pastor Funke Obadje',
  'Exclusive monthly partners’ resources and updates',
  'First notice of conferences, schools and special gatherings',
  'The joy of shared reward in every soul won and every life established (Philippians 4:17)',
]

export default function Partner() {
  return (
    <>
      <Seo
        title="Partner with SOTM"
        description="Partnership with Segun Obadje Teaching Ministries, spreading the Word, funding missions and media, and sharing in the reward of souls won across the nations."
      />

      <Stage
        title="Partner"
        tone="plum"
        cutout={{ name: 'segun-and-funke-obadje', alt: 'Apostle Segun Obadje and Pastor Funke Obadje', at: '67%' }}
        lede="Your prayers and giving help take the Word to the nations, and you share in the reward."
      >
        <Link to="/give" className="btn-gold">
          Give now
        </Link>
        <Link to="/contact" className="link">
          Talk to the team
        </Link>
      </Stage>

      {/* What partnership does: each one slides over the last */}
      <div>
        <h2 className="sr-only">What your partnership does</h2>
        {PARTNER_WORKS.map((item) => (
          <section
            key={item.title}
            className={`gutter sticky top-0 flex min-h-[72svh] flex-col justify-center py-20 lg:min-h-[86svh] ${item.look}`}
          >
            <h3 className="h-big opens origin-left !text-[clamp(2.7rem,9vw,9.5rem)]">{item.title}</h3>
            <p className="lede mt-7 max-w-xl font-semibold">{item.body}</p>
          </section>
        ))}
      </div>

      <section className="gutter relative bg-white py-20 lg:py-28">
        <h2 className="h-big opens origin-left">What you receive</h2>
        <ul className="mt-12 max-w-5xl space-y-7">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="h-mid !text-[clamp(1.4rem,2.4vw,2.3rem)] !leading-[1.18]">
              {benefit}
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter relative bg-gold-bright py-20 text-ink lg:py-28">
        <h2 className="h-big opens origin-left">Become a partner</h2>
        <p className="lede mt-6 max-w-2xl font-semibold">
          Give online or through any of the ministry accounts, then email your name and location to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>{' '}
          so the team can welcome you.
        </p>
        <Link to="/give" className="btn-ink mt-9">
          See giving details
        </Link>
      </section>
    </>
  )
}
