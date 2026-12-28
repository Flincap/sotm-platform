import { Link } from 'react-router-dom'
import Marked from '../components/Mark'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import Stretch from '../components/Stretch'
import { CONTACT_EMAIL } from '../data'

const PARTNER_WORKS = [
  {
    title: 'Spreading the Word',
    body: 'Messages, broadcasts and over 650,000 free copies of The Leverage devotional across the nations.',
    look: 'look-sun',
  },
  {
    title: 'Missions & outreach',
    body: 'Apostolic visits, healing schools and charity outreaches in cities and communities partners may never visit in person.',
    look: 'look-blue',
  },
  {
    title: 'Media & broadcasts',
    body: 'Morning Dew, Sphere of Grace, the Online Healing School and Bible Truths on Air stay on air because of partners.',
    look: 'look-navy',
  },
]

const BECOME = ['Become', 'a partner']

const BENEFITS = [
  'Regular prayer cover from Apostle Segun Obadje and Pastor Funke Obadje',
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
        look="navy"
        lines={['Partner *with us*']}
        cutout={{ name: 'segun-and-funke-2027', alt: 'Apostle Segun Obadje and Pastor Funke Obadje', at: '72%' }}
        lede="Your prayers and giving help take the Word to the nations, and you share in the reward."
      >
        <Link to="/give" className="btn-sun">
          Give now
        </Link>
        <Link to="/contact" className="link">
          Talk to the team
        </Link>
      </Stage>

      <section aria-label="What your partnership does" className="grid md:grid-cols-3">
        {PARTNER_WORKS.map((item) => (
          <div key={item.title} className={`gutter py-9 lg:py-14 ${item.look}`}>
            <h2 className="h-mid">{item.title}</h2>
            <p className="mt-3 max-w-md leading-relaxed">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="gutter relative look-page py-12 lg:py-16">
        <h2 className="h-big draws">
          <Marked text="What you *receive*" />
        </h2>
        <ul className="mt-8 max-w-5xl space-y-4">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="border-b-2 border-navy pb-4 text-lg font-semibold">
              {benefit}
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter relative look-sun py-12 lg:py-16">
        <Stretch lines={BECOME} height={0.11} />
        <p className="lede mt-6 max-w-2xl font-semibold">
          Give online or through any of the ministry accounts, then email your name and location to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>{' '}
          so the team can welcome you.
        </p>
        <Link to="/give" className="btn-navy mt-7">
          See giving details
        </Link>
      </section>
    </>
  )
}
