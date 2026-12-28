import { useEffect, useState } from 'react'

const query = '(prefers-reduced-motion: reduce)'

/** True when the visitor has asked their device for less motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

/** Calls `frame` on every screen refresh, only while the element is on screen
    and the tab is open, so nothing drains a phone in the background. */
export function runWhileVisible(el: Element, frame: (seconds: number, delta: number) => void): () => void {
  let raf = 0
  let last = 0
  const tick = (now: number) => {
    const delta = last ? Math.min((now - last) / 1000, 0.05) : 0
    last = now
    frame(now / 1000, delta)
    raf = requestAnimationFrame(tick)
  }
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf)
    last = 0
    if (entry.isIntersecting) raf = requestAnimationFrame(tick)
  })
  observer.observe(el)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(raf)
  }
}
