import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

/** A highlighter stroke that crosses the screen between pages. */
export default function RouteSweep() {
  const { pathname } = useLocation()
  const first = useRef(pathname)
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (first.current === pathname) return
    first.current = pathname
    setRun((n) => n + 1)
  }, [pathname])

  if (!run) return null
  return (
    <div
      key={run}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
      onAnimationEnd={() => setRun(0)}
    >
      <div
        className="sweep absolute inset-y-0 -left-[24vw] right-0 bg-sharp"
        style={{ clipPath: 'polygon(3vw 0, 100% 0, 100% 100%, 5vw 100%, 0 55%)' }}
      />
      <div
        className="sweep absolute inset-y-0 -left-[24vw] right-0 bg-sun"
        style={{ clipPath: 'polygon(3vw 0, 100% 0, 100% 100%, 5vw 100%, 0 55%)', animationDuration: '0.62s' }}
      />
    </div>
  )
}
