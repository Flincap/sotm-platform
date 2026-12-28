import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import Marked from './Mark'
import { fillLine } from '../lib/fillLine'

export type CutoutName =
  | 'segun-and-funke-2027'
  | 'portrait-arms-folded'
  | 'standing-navy'
  | 'desk-smiling'
  | 'portrait-grey-suit'
  | 'preaching-open-bible'
  | 'grey-suit-looking-left'
  | 'navy-hand-on-chin'
  | 'bw-hand-on-chin'
  | 'bw-standing-smile'

/* The looks in the brand guide. Black and white photos go with `page` only. */
const LOOKS = {
  navy: { section: 'look-navy', word: 'word-navy', head: 'light', fade: '#0A1430' },
  page: { section: 'look-page', word: 'word-page', head: 'dark', fade: '#F6F6F3' },
  blue: { section: 'look-blue', word: 'word-stretch', head: 'light', fade: '#2A35FF' },
  sun: { section: 'look-sun', word: 'word-stretch text-sharp', head: 'sun', fade: '#FFC93C' },
} as const

interface StageProps {
  /** The big words, one string for each line. *Stars* mark the key words. */
  lines: string[]
  phoneLines?: string[]
  look: keyof typeof LOOKS
  lede?: ReactNode
  cutout?: { name: CutoutName; alt: string; at?: string }
  /** home: nearly a full screen. compact: short, so what follows shows at once. */
  size?: 'home' | 'page' | 'compact' | 'books'
  children?: ReactNode
}

const plain = (lines: string[]) => lines.join(' ').replace(/\*/g, '')

/** The opening of every page: big words with him standing in front. The words
    are measured to fit the screen, and he is sized from where they end, so
    letters never cover his face. */
export default function Stage({ lines, phoneLines, look, lede, cutout, size = 'page', children }: StageProps) {
  const root = useRef<HTMLElement>(null)
  const word = useRef<HTMLHeadingElement>(null)
  const l = LOOKS[look]
  const stretch = look === 'blue' || look === 'sun'
  const place = cutout?.at ?? '66%'
  const hasCutout = Boolean(cutout)
  const key = `${lines.join('|')}#${phoneLines?.join('|') ?? ''}`

  // The menu sits on top of this section, so tell it which colour to use.
  useLayoutEffect(() => {
    document.documentElement.dataset.head = l.head
  }, [l.head])

  useLayoutEffect(() => {
    const section = root.current
    const heading = word.current
    if (!section || !heading) return
    const fit = () => {
      const h = section.clientHeight
      const wide = window.innerWidth >= 1024
      const beside = size === 'compact' && !wide
      const set = Array.from(heading.children).find((c) => (c as HTMLElement).offsetParent !== null) as HTMLElement
      if (!set) return
      const rows = Array.from(set.children).map((r) => r.firstElementChild as HTMLElement)
      // Home and the stretched words use the full width. Elsewhere on wide
      // screens the words take the left side and he stands tall on the right.
      const left = wide && !stretch && size !== 'home'
      const room = heading.clientWidth * (beside ? 0.68 : left ? 0.62 : 1)
      const tall = (h * (wide ? (stretch && hasCutout ? 0.36 : 0.42) : size === 'home' ? 0.34 : rows.length > 1 ? 0.34 : 0.24)) / rows.length
      let end = 0
      if (stretch) {
        rows.forEach((row) => fillLine(row, room, Math.min(tall / 0.84, room * 0.42)))
        end = room
      } else {
        rows.forEach((row) => (row.style.fontSize = '100px'))
        const longest = Math.max(...rows.map((row) => row.getBoundingClientRect().width))
        const limit = look === 'page' ? tall / 1.02 : tall / 0.86
        const fontSize = Math.min((room / longest) * 100 * 0.995, limit)
        rows.forEach((row) => (row.style.fontSize = `${fontSize}px`))
        end = (longest / 100) * fontSize
      }
      const bottom = heading.offsetTop + set.offsetHeight
      const letter = parseFloat(rows[rows.length - 1].style.fontSize)
      let person = h - bottom + letter * (stretch ? 0.38 : 0.12)
      // A short word leaves room beside it, so he can stand tall there.
      const roomy = wide && heading.offsetLeft + end < window.innerWidth * 0.8 - h * 0.3
      if (roomy) person = Math.max(person, h * 0.84)
      if (beside) person = h * 0.68
      section.style.setProperty('--person', `${person}px`)
      section.style.setProperty('--at', roomy ? '80%' : place)
      section.style.setProperty('--at-phone', beside ? '82%' : '50%')
      section.style.setProperty('--light', wide ? (roomy ? '80%' : place) : beside ? '82%' : '50%')
    }
    fit()
    void document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [key, look, stretch, place, size, hasCutout])

  // Depth: words and person move by different amounts with the pointer and scroll.
  useEffect(() => {
    const section = root.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let mx = 0
    const paint = () => {
      raf = 0
      section.style.setProperty('--mx', mx.toFixed(3))
      section.style.setProperty('--sy', String(Math.min(window.scrollY, section.clientHeight)))
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mx = (e.clientX / window.innerWidth) * 2 - 1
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

  const draw = (set: string[], className: string) => (
    <span aria-hidden="true" className={className}>
      {set.map((line) => (
        <span key={line} className="block whitespace-nowrap">
          <span className="inline-block">
            <Marked text={line} as={look === 'page' ? 'mark' : 'yellow'} />
          </span>
        </span>
      ))}
    </span>
  )

  return (
    <section
      ref={root}
      className={`stage relative isolate flex flex-col overflow-hidden ${size === 'page' ? '' : `stage-${size}`} ${l.section}`}
    >
      {look === 'navy' && (
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="blue-light" />
        </div>
      )}
      {look === 'page' && (
        <span aria-hidden="true" className="absolute inset-x-5 top-[4.75rem] h-[2px] bg-navy sm:inset-x-8 lg:inset-x-14" />
      )}

      <div className="gutter relative pt-[5.75rem]">
        <h1 ref={word} className={`stage-word ${l.word}`} aria-label={plain(lines)}>
          {phoneLines && draw(phoneLines, 'block md:hidden')}
          {draw(lines, phoneLines ? 'hidden md:block' : 'block')}
        </h1>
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
      {cutout && size !== 'compact' && (
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 ${look === 'navy' ? 'h-[46%] lg:h-[34%]' : 'h-[38%] lg:hidden'}`}
          style={{ background: `linear-gradient(to top, ${l.fade} 32%, transparent)` }}
        />
      )}

      {(lede || children) && (
        <div
          className={`stage-foot gutter relative mt-auto ${size === 'home' ? 'pt-[40svh]' : 'pt-[25svh]'} ${look === 'navy' ? 'pb-12 lg:pb-16' : 'pb-7 lg:pb-12'} lg:max-w-[48%] lg:pt-10`}
        >
          {lede && <p className="lede max-w-md font-semibold">{lede}</p>}
          {children && <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-4">{children}</div>}
        </div>
      )}
      {look === 'navy' && (
        <span aria-hidden="true" className="absolute inset-x-5 bottom-5 h-[2px] bg-sun sm:inset-x-8 lg:inset-x-14 lg:bottom-7" />
      )}
    </section>
  )
}
