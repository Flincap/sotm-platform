import PlatformRow from '../components/PlatformRow'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { PLATFORMS } from '../data'

const CATEGORIES = [
  { name: 'Conferences & Events', bg: 'look-page' },
  { name: 'Schools & Mentoring', bg: 'look-page' },
  { name: 'Online Programs', bg: 'look-page' },
  { name: 'Outreach', bg: 'look-page' },
] as const

export default function Platforms() {
  return (
    <>
      <Seo
        title="Ministry Platforms"
        description="Conferences, schools of ministry, mentoring programmes, daily online broadcasts and outreaches of Segun Obadje Teaching Ministries."
      />

      <Stage
        look="navy"
        lines={['Our *platforms*']}
        cutout={{ name: 'segun-and-funke-2027', alt: 'Apostle Segun Obadje and Pastor Funke Obadje', at: '74%' }}
        lede="The conferences, schools, broadcasts and outreaches of SOTM."
      />

      {CATEGORIES.map(({ name, bg }) => (
        <section key={name} aria-label={name} className={`gutter ${bg} grid gap-x-16 gap-y-4 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-16`}>
          <h2 className="h-big lg:sticky lg:top-24 lg:self-start">{name}</h2>
          <ul>
            {PLATFORMS.filter((p) => p.category === name).map((platform) => (
              <PlatformRow key={platform.name} platform={platform} />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
