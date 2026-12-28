import PlatformRow from '../components/PlatformRow'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { PLATFORMS } from '../data'

const CATEGORIES = [
  { name: 'Conferences & Events', bg: 'bg-white' },
  { name: 'Schools & Mentoring', bg: 'bg-parchment' },
  { name: 'Online Programs', bg: 'bg-white' },
  { name: 'Outreach', bg: 'bg-parchment' },
] as const

export default function Platforms() {
  return (
    <>
      <Seo
        title="Ministry Platforms"
        description="Conferences, schools of ministry, mentoring programmes, daily online broadcasts and outreaches of Segun Obadje Teaching Ministries."
      />

      <Stage
        title="Platforms"
        tone="gold"
        cutout={{ name: 'portrait-arms-folded', alt: 'Apostle Segun Obadje', at: '68%' }}
        lede="The conferences, schools, broadcasts and outreaches of SOTM."
      />

      {CATEGORIES.map(({ name, bg }) => (
        <section key={name} aria-label={name} className={`gutter ${bg} grid gap-x-16 gap-y-8 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-24`}>
          <h2 className="h-big !text-[clamp(2.4rem,4.4vw,4.75rem)] lg:sticky lg:top-24 lg:self-start">{name}</h2>
          <ul>
            {PLATFORMS.filter((p) => p.category === name).map((platform, i) => (
              <PlatformRow key={platform.name} platform={platform} startOpen={i === 0} />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
