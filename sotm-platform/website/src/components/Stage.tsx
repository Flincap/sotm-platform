import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { PhotoName } from '../data'

export type CutoutName =
  | 'segun-and-funke-obadje'
  | 'portrait-arms-folded'
  | 'standing-navy'
  | 'desk-smiling'
  | 'portrait-grey-suit'
  | 'preaching-open-hand'
  | 'preaching-with-notes'

const TONES = {
  steel: { bg: '#bccad4', text: 'text-ink', word: 'text-plum', head: 'dark', ray: 0.5 },
  gold: { bg: '#dca63d', text: 'text-ink', word: 'text-ink', head: 'dark', ray: 0.26 },
  plum: { bg: '#7b3a6e', text: 'text-white', word: 'text-gold-bright', head: 'light', ray: 0.13 },
  ink: { bg: '#171226', text: 'text-white', word: 'text-white', head: 'light', ray: 0.07 },
} as const

interface StageProps {
  /** The giant words. More than one line on phones if `phoneLines` is given. */
  title: string
  phoneLines?: string[]
  tone: keyof typeof TONES
  lede?: ReactNode
  /** A cut-out person who stands in front of the words */
  cutout?: { name: CutoutName; alt: string; at?: string }
  /** A photo to blur into moving stage lights behind everything */
  lights?: PhotoName
  home?: boolean
  children?: ReactNode
}

/** The opening of every page: giant words, a person standing in front of them
    and slow light behind. The words are measured so they always fill the
    screen, and the person is sized from where the words end. */
export default function Stage({ title, phoneLines, tone, lede, cutout, lights, home = false, children }: StageProps) {
  const root = useRef<HTMLElement>(null)
  const word = useRef<HTMLHeadingElement>(null)
  const ruler = useRef<HTMLSpanElement>(null)
  const t = TONES[tone]

  // The menu sits on top of this section, so tell it which colour to use.
  useLayoutEffect(() => {
    document.documentElement.dataset.head = t.head
  }, [t.head])

  useLayoutEffect(() => {
    const fit = () => {
      const section = root.current
      const heading = word.current
      const measure = ruler.current
      if (!section || !heading || !measure) return
      const phone = window.innerWidth < 768 && phoneLines
      const lines = phone ? phoneLines.length : 1
      const longest = Math.max(
        ...Array.from(measure.children)
          .filter((c) => (phone ? c.className === 'p' : c.className === 'w'))
          .map((c) => (c as HTMLElement).getBoundingClientRect().width),
      )
      if (!longest) return
      const size = Math.min((heading.clientWidth / longest) * 100 * 0.985, (section.clientHeight * 0.4) / lines)
      heading.style.fontSize = `${size}px`
      const bottom = heading.offsetTop + size * 0.84 * lines
      section.style.setProperty('--person', `${section.clientHeight - bottom + size * 0.36}px`)
    }
    fit()
    void document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [title, phoneLines])

  // Depth: words and person move by different amounts with the pointer and scroll.
  useEffect(() => {
    const section = root.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let mx = 0
    let my = 0
    const paint = () => {
      raf = 0
      section.style.setProperty('--mx', mx.toFixed(3))
      section.style.setProperty('--my', my.toFixed(3))
      section.style.setProperty('--sy', String(Math.min(window.scrollY, section.clientHeight)))
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mx = (e.clientX / window.innerWidth) * 2 - 1
      my = (e.clientY / window.innerHeight) * 2 - 1
      queue()
    }
    section.addEventListener('pointermove', move)
    window.addEventListener('scroll', queue, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      section.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', queue)
    }
  }, [])

  return (
    <section
      ref={root}
      className={`stage relative isolate flex flex-col overflow-hidden ${home ? 'stage-home' : ''} ${t.text}`}
      style={{ background: t.bg, ['--ray' as string]: t.ray, ['--at' as string]: cutout?.at }}
    >
      {lights ? (
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <img src={`/images/photos/${lights}-800.webp`} alt="" className="stage-lights" />
          <span className="absolute inset-0 bg-gradient-to-r from-ink via-ink/45 to-ink/25" />
          <span className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/80 to-transparent" />
        </div>
      ) : (
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="stage-rays" />
        </div>
      )}

      <div className="gutter relative pt-24 sm:pt-28">
        <h1 ref={word} className={`stage-word whitespace-nowrap ${t.word}`} aria-label={title}>
          {phoneLines && (
            <span aria-hidden="true" className="block md:hidden">
              {phoneLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
          )}
          <span aria-hidden="true" className={phoneLines ? 'hidden md:block' : 'block'}>
            {title}
          </span>
        </h1>
        {/* Never seen: used to measure how wide the words are */}
        <span
          ref={ruler}
          aria-hidden="true"
          className="stage-word pointer-events-none invisible absolute left-0 top-0 h-0 overflow-hidden whitespace-nowrap"
          style={{ fontSize: 100, transform: 'none' }}
        >
          <i className="w" style={{ fontStyle: 'normal', display: 'inline-block', animation: 'none' }}>
            {title}
          </i>
          {phoneLines?.map((line) => (
            <i key={line} className="p" style={{ fontStyle: 'normal', display: 'inline-block', animation: 'none' }}>
              {line}
            </i>
          ))}
        </span>
      </div>

      {cutout && (
        <div className="stage-person absolute">
          <div>
            <img
              src={`/images/cutouts/${cutout.name}-l.webp`}
              srcSet={`/images/cutouts/${cutout.name}-s.webp 560w, /images/cutouts/${cutout.name}-l.webp 1100w`}
              sizes="(min-width: 1024px) 48vw, 100vw"
              alt={cutout.alt}
              {...({ fetchpriority: 'high' } as Record<string, string>)}
            />
          </div>
        </div>
      )}
      {cutout && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[52%] lg:hidden"
          style={{ background: `linear-gradient(to top, ${t.bg} 34%, transparent)` }}
        />
      )}

      {(lede || children) && (
        <div className="stage-foot gutter relative mt-auto pb-10 pt-[46svh] lg:max-w-[46%] lg:pb-16 lg:pt-16">
          {lede && <p className="lede max-w-md font-semibold">{lede}</p>}
          {children && <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">{children}</div>}
        </div>
      )}
    </section>
  )
}
