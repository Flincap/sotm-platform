import { useEffect, useRef, type ReactNode } from 'react'
import { runWhileVisible } from '../lib/motion'

interface DriftProps {
  /** Draws the items. Called twice so the strip can go round for ever. The
      second copy is hidden from screen readers and the keyboard. */
  children: (copy: boolean) => ReactNode
  /** Pixels a second. Below zero goes the other way. */
  speed?: number
  className?: string
  label: string
}

/** A strip that moves by itself. It stops when touched, hovered or focused,
    and can be swiped by hand. */
export default function Drift({ children, speed = 40, className = '', label }: DriftProps) {
  const strip = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = strip.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let held = false
    let hold = 0
    let at = 0
    const half = () => el.scrollWidth / 2
    if (speed < 0) el.scrollLeft = half()
    at = el.scrollLeft

    const grab = () => {
      held = true
      window.clearTimeout(hold)
    }
    const release = (wait: number) => () => {
      window.clearTimeout(hold)
      hold = window.setTimeout(() => {
        held = false
      }, wait)
    }
    const enter = (e: PointerEvent) => e.pointerType === 'mouse' && grab()
    const leave = (e: PointerEvent) => e.pointerType === 'mouse' && release(150)()
    const touchEnd = release(1600)
    const focusOut = release(150)

    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('touchstart', grab, { passive: true })
    el.addEventListener('touchend', touchEnd)
    el.addEventListener('touchcancel', touchEnd)
    el.addEventListener('focusin', grab)
    el.addEventListener('focusout', focusOut)
    const stop = runWhileVisible(el, (_, delta) => {
      const loop = half()
      if (held) {
        at = el.scrollLeft
        return
      }
      at += speed * delta
      if (at >= loop) at -= loop
      if (at <= 0) at += loop
      el.scrollLeft = at
    })
    return () => {
      stop()
      window.clearTimeout(hold)
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('touchstart', grab)
      el.removeEventListener('touchend', touchEnd)
      el.removeEventListener('touchcancel', touchEnd)
      el.removeEventListener('focusin', grab)
      el.removeEventListener('focusout', focusOut)
    }
  }, [speed])

  return (
    <div ref={strip} className={`no-bar overflow-x-auto overscroll-x-contain ${className}`}>
      <div className="flex w-max">
        <ul className="flex shrink-0" aria-label={label}>
          {children(false)}
        </ul>
        <ul className="flex shrink-0 motion-reduce:hidden" aria-hidden="true">
          {children(true)}
        </ul>
      </div>
    </div>
  )
}
