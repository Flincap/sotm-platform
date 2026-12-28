import { useLayoutEffect, useRef } from 'react'
import { fillLine } from '../lib/fillLine'

/** Heavy capitals, each line stretched to the full width. */
export default function Stretch({
  lines,
  height,
  as: Tag = 'h2',
  className = '',
}: {
  lines: string[]
  /** Letter height as a share of the box width */
  height: number
  as?: 'h2' | 'div'
  className?: string
}) {
  const root = useRef<HTMLHeadingElement & HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const fit = () => {
      const width = el.clientWidth
      for (const line of Array.from(el.children) as HTMLElement[]) {
        fillLine(line.firstElementChild as HTMLElement, width, Math.min(width * height, 190))
      }
    }
    fit()
    void document.fonts?.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [lines, height])

  return (
    <Tag ref={root} className={`word-stretch overflow-x-clip ${className}`} aria-label={lines.join(' ')}>
      {lines.map((line) => (
        <span key={line} aria-hidden="true" className="block whitespace-nowrap">
          <span className="inline-block">{line}</span>
        </span>
      ))}
    </Tag>
  )
}
