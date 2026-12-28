import { useState, type ReactNode } from 'react'
import Lit from '../components/Lit'
import Nations from '../components/Nations'
import Photo from '../components/Photo'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { LINKS, MISSION, MISSION_REF, VISION, VISION_REF } from '../data'

/* How the ministry began, in order */
const BEGINNING = [
  { when: 'October 2005', what: 'The Lord spoke to Segun and Funke Obadje, who were living in Abuja, to leave the Federal Capital and start a work for Him in Ile-Ife, Osun State.' },
  { when: '11 November 2005', what: 'They left. The mandate was to teach the New Creation realities in Christ Jesus with simplicity and clarity, and to stress the integrity of God\u2019s Word.' },
  { when: '18 February 2007', what: 'God\u2019s Love Tabernacle began in a small room in Ile-Ife with about seven people.' },
]

/** First paragraph always shows. The rest opens with one tap. */
function Biography({ name, first, children }: { name: string; first: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="font-serif text-xl leading-relaxed">
      {first}
      <div className="fold" data-open={open} id={`bio-${name}`}>
        <div className="space-y-5 [&>p:first-child]:pt-5">{children}</div>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`bio-${name}`}
        onClick={() => setOpen((v) => !v)}
        className="link mt-7 text-plum"
      >
        {open ? 'Show less' : 'Read the full story'}
      </button>
    </div>
  )
}

export default function About() {
  return (
    <>
      <Seo
        title="About the Ministry"
        description="The story and mandate of Segun Obadje Teaching Ministries, and the lives of Apostle Segun Obadje and Pastor Funke Obadje."
      />

      <Stage
        title="About us"
        tone="steel"
        cutout={{ name: 'portrait-grey-suit', alt: 'Apostle Segun Obadje', at: '68%' }}
        lede="The teaching ministry of Apostle Segun Obadje and Pastor Funke Obadje."
      />

      <section className="gutter bg-white py-20 lg:py-32">
        <Lit className="h-mid max-w-6xl !leading-[1.12]">
          For well over two decades we have been involved in the active and aggressive preaching of the glorious Gospel of Christ, across Nigeria and beyond its shores.
        </Lit>
        <p className="mt-10 max-w-3xl font-serif text-xl leading-relaxed">
          Above all, our joy as a ministry is to see souls won into the Kingdom of God and to see God&rsquo;s precious
          people established in the knowledge of His Word.
        </p>
      </section>

      {/* The beginning */}
      <section className="overflow-hidden bg-plum py-20 text-white lg:py-28">
        <h2 className="gutter h-big opens origin-left text-gold-bright">How it began</h2>
        <ol className="gutter mt-14 space-y-14 lg:space-y-20">
          {BEGINNING.map((step, i) => (
            <li key={step.when} className="lg:ml-[calc(var(--i)*16vw)] lg:max-w-[44rem]" style={{ ['--i' as string]: i }}>
              <p className="h-mid">{step.when}</p>
              <p className="lede mt-3 text-white/90">{step.what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid bg-parchment lg:grid-cols-2" aria-labelledby="president">
        <div className="unsheathe relative h-[115vw] overflow-hidden lg:h-auto lg:min-h-[100svh]">
          <Photo
            name="desk-thinking"
            alt="Apostle Segun Obadje, President of Segun Obadje Teaching Ministries"
            className="drift-up absolute inset-0 h-[118%] w-full object-cover object-[50%_30%]"
          />
        </div>
        <div className="gutter flex flex-col justify-center py-16 lg:py-24">
          <h2 id="president" className="h-big opens mb-8 origin-left !text-[clamp(2.4rem,4.6vw,5rem)]">
            Apostle Segun Obadje
          </h2>
          <Biography
            name="segun"
            first={
            <p>
              Apostle Segun Obadje is the President of Segun Obadje Teaching Ministries (SOTM) and the Set-Man of
              God&rsquo;s Love Tabernacle International Church (GLT) Worldwide. He is a renowned apostle of the Lord
              Jesus Christ with a divine mandate to reach the ends of the earth with the message of the New Creation
              realities in Christ Jesus, communicating the healing presence and power of Jesus Christ to the nations.
            </p>
            }
          >
            <p>
              His teaching and apostolic ministry, spanning almost three decades, has reached across Nigeria and many
              nations beyond, accompanied by undeniable demonstrations of the miraculous and countless testimonies of
              God&rsquo;s faithfulness. Through his apostolic ministry, God has established more than twenty churches
              across Nigeria, Ghana, the United States, Canada and the United Kingdom.
            </p>
            <p>
              He is the convener of Morning Dew, an online prayer altar that has blessed thousands of people around
              the world over the past six years, and he hosts regular apostolic and teaching meetings across Nigeria
              and internationally. He communicates God&rsquo;s message with a strong teaching anointing, remarkable
              simplicity and exceptional clarity, making profound biblical truths practical and easy to understand.
            </p>
            <p>
              By profession, Apostle Segun Obadje is a registered builder and holds a Ph.D. in Building Structures. He
              formerly served as a lecturer at Obafemi Awolowo University, Ile-Ife, before resigning to answer
              God&rsquo;s call into full-time ministry.
            </p>
            <p>
              An accomplished author, he has written numerous life-transforming books, including{' '}
              <em>The Power of the Blessing</em>, <em>Biblical Keys to Protection</em>, <em>ZOE</em>,{' '}
              <em>Realities of the New Man in Christ</em> and <em>The Business of Soul Winning</em>, and{' '}
              <em>The Leverage</em>, a daily devotional with over 650,000 copies distributed free of charge across
              Nigeria and several other nations.
            </p>
            <p>
              Apostle Segun Obadje is happily married to Pastor (Dr.) Olufunke Obadje, who serves alongside him as a
              pastor at God&rsquo;s Love Tabernacle (GLT) Church and as the Vice President of SOTM.
            </p>
          </Biography>
        </div>
      </section>

      <section className="grid bg-white lg:grid-cols-2" aria-labelledby="vice-president">
        <div className="relative isolate flex items-end justify-center overflow-hidden bg-gold-bright pt-16 [--ray:0.4] lg:order-2 lg:min-h-[100svh]">
          <div className="absolute inset-0 -z-10" aria-hidden="true">
            <div className="stage-rays" />
          </div>
          <img
            src="/images/pastor-funke-obadje.webp"
            alt="Pastor Funke Obadje, Vice President of Segun Obadje Teaching Ministries"
            width={1000}
            height={1832}
            loading="lazy"
            className="-mb-[30%] w-[78%] max-w-[34rem] lg:-mb-[24%]"
          />
        </div>
        <div className="gutter flex flex-col justify-center py-16 lg:py-24">
          <h2 id="vice-president" className="h-big opens mb-8 origin-left !text-[clamp(2.4rem,4.6vw,5rem)]">
            Pastor (Dr.) Olufunke Obadje
          </h2>
          <Biography
            name="funke"
            first={
            <p>
              Pastor (Dr.) Olufunke Obadje is the Vice President of Segun Obadje Teaching Ministries (SOTM). She is
              called, anointed and commissioned by God to reach the ends of the earth with the Gospel of Christ and
              the power of God.
            </p>
            }
          >
            <p>
              A devoted lover of God, a passionate preacher and a prophet with a strong evangelistic grace, her
              ministry is characterised by notable manifestations of the supernatural through signs, wonders,
              healings and diverse miracles. Her passion to see the supernatural power of God made manifest on the
              earth is evident, inspiring and contagious.
            </p>
            <p>
              She is a seasoned administrator, a large-hearted pastor and a gifted minister with profound prophetic
              insight into God&rsquo;s Word and a unique grace for counsel. A medical doctor by training, she is
              wholly devoted to the service of God and the advancement of His Kingdom.
            </p>
            <p>
              She is the visionary behind REFINED, an annual mentoring programme through which thousands of women in
              ministry have been trained and equipped to love God passionately, discover their purpose and fulfil
              their divine calling. She also oversees the Segun and Funke Obadje Mentoring School (SAFOMS) alongside
              her husband, and convenes the All Ladies Word and Worship Conference (ALWWC), a life-transforming
              gathering that has impacted countless women.
            </p>
            <p>
              Pastor Funke Obadje is the author of <em>Pure Milk</em> and <em>Pregnancy Companion</em>. She serves
              alongside her husband as Senior Pastor of God&rsquo;s Love Tabernacle (GLT) Worldwide, faithfully
              advancing the vision of the ministry through the preaching of God&rsquo;s Word, leadership development
              and the demonstration of His power.
            </p>
          </Biography>
        </div>
      </section>

      {/* Vision and mission */}
      <section className="overflow-hidden bg-ink text-white">
        <div className="gutter grid items-center gap-8 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
          <div>
            <h2 className="text-xl font-bold text-gold-bright">Our vision</h2>
            <Lit className="h-mid mt-4 !text-[clamp(1.6rem,2.7vw,2.7rem)] !leading-[1.14]">{VISION}</Lit>
            <p className="mt-4 text-white/80">{VISION_REF}</p>
            <h2 className="mt-14 text-xl font-bold text-gold-bright">Our mission</h2>
            <Lit className="h-mid mt-4 !text-[clamp(1.6rem,2.7vw,2.7rem)] !leading-[1.14]">{MISSION}</Lit>
            <p className="mt-4 text-white/80">{MISSION_REF}</p>
          </div>
          <Nations />
        </div>
      </section>

      <section className="gutter flex flex-col items-start gap-8 bg-gold-bright py-16 text-ink lg:flex-row lg:items-center lg:justify-between">
        <p className="h-mid max-w-4xl">
          Apostle Segun Obadje is the Set-Man of God&rsquo;s Love Tabernacle (GLT) International Church, Lekki.
        </p>
        <a href={LINKS.glt} target="_blank" rel="noopener noreferrer" className="btn-ink shrink-0">
          Visit the GLT website
        </a>
      </section>
    </>
  )
}
