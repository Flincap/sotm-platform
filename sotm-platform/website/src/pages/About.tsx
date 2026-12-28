import { useState, type ReactNode } from 'react'
import Lit from '../components/Lit'
import Marked from '../components/Mark'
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

/** First paragraph always shows. The rest with one tap. */
function Biography({ name, first, children }: { name: string; first: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="font-news text-lg leading-relaxed lg:text-xl">
      {first}
      <div className="fold" data-open={open} id={`bio-${name}`}>
        <div className="space-y-5 [&>p:first-child]:pt-5">{children}</div>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`bio-${name}`}
        onClick={() => setOpen((v) => !v)}
        className="link mt-7 text-navy"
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
        look="page"
        lines={['About *SOTM*']}
        cutout={{ name: 'bw-standing-smile', alt: 'Apostle Segun Obadje', at: '74%' }}
        lede="The teaching ministry of Apostle Segun Obadje and Pastor Funke Obadje."
      />

      <section className="gutter look-page pb-12 pt-4 lg:pt-6">
        <Lit className="h-mid max-w-6xl">
          For well over two decades we have been involved in the active and aggressive preaching of the glorious Gospel of Christ, across Nigeria and beyond its shores.
        </Lit>
        <p className="mt-7 max-w-3xl font-news text-lg leading-relaxed lg:text-xl">
          Above all, our joy as a ministry is to see souls won into the Kingdom of God and to see God&rsquo;s precious
          people established in the knowledge of His Word.
        </p>
      </section>

      {/* The beginning */}
      <section className="overflow-hidden look-navy py-12 lg:py-16">
        <h2 className="gutter h-big">
          How it <span className="text-sun">began</span>
        </h2>
        <ol className="gutter mt-8 space-y-8">
          {BEGINNING.map((step, i) => (
            <li key={step.when} className="lg:ml-[calc(var(--i)*12vw)] lg:max-w-[44rem]" style={{ ['--i' as string]: i }}>
              <p className="h-mid">{step.when}</p>
              <p className="lede mt-3 text-white/90">{step.what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid look-page lg:grid-cols-2" aria-labelledby="president">
        <div className="unsheathe relative h-[96vw] overflow-hidden lg:h-auto lg:min-h-[40rem]">
          <Photo
            name="bw-at-desk"
            alt="Apostle Segun Obadje writing at his desk"
            className="drift-up absolute inset-0 h-[118%] w-full object-cover object-[50%_70%]"
          />
        </div>
        <div className="gutter flex flex-col justify-center py-12 lg:py-16">
          <h2 id="president" className="h-big draws mb-5">
            Apostle <Marked text="*Segun Obadje*" />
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

      <section className="grid look-page lg:grid-cols-2" aria-labelledby="vice-president">
        <div className="relative isolate flex items-end justify-center overflow-hidden look-blue pt-10 lg:order-2 lg:min-h-[34rem]">
          <img
            src="/images/pastor-funke-obadje.webp"
            alt="Pastor Funke Obadje, Vice President of Segun Obadje Teaching Ministries"
            width={1000}
            height={1832}
            loading="lazy"
            className="-mb-[30%] w-[78%] max-w-[26rem] lg:-mb-[24%]"
          />
        </div>
        <div className="gutter flex flex-col justify-center py-12 lg:py-16">
          <h2 id="vice-president" className="h-big draws mb-5">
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
      <section className="look-page overflow-hidden">
        <div className="gutter grid items-center gap-8 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-16">
          <div>
            <h2 className="font-bold">Our vision</h2>
            <span aria-hidden="true" className="line-in mb-5 mt-3 block h-[2px] bg-navy" />
            <Lit className="h-mid">{VISION}</Lit>
            <p className="mt-4 font-semibold text-navy-mute">{VISION_REF}</p>
            <h2 className="mt-9 font-bold">Our mission</h2>
            <span aria-hidden="true" className="line-in mb-5 mt-3 block h-[2px] bg-navy" />
            <Lit className="h-mid">{MISSION}</Lit>
            <p className="mt-4 font-semibold text-navy-mute">{MISSION_REF}</p>
          </div>
          <Nations className="mx-auto max-w-[32rem]" />
        </div>
      </section>

      <section className="gutter flex flex-col items-start gap-8 look-sun py-16 lg:flex-row lg:items-center lg:justify-between">
        <p className="h-mid max-w-4xl">
          Apostle Segun Obadje is the Set-Man of God&rsquo;s Love Tabernacle (GLT) International Church, Lekki.
        </p>
        <a href={LINKS.glt} target="_blank" rel="noopener noreferrer" className="btn-navy shrink-0">
          Visit the GLT website
        </a>
      </section>
    </>
  )
}
