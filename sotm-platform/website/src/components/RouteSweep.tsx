import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

/** A blade in the ministry colours that crosses the screen between pages. */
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
        className="sweep absolute inset-y-0 -left-[24vw] right-0 bg-gold-bright"
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 24vw 50%)' }}
      />
      <div
        className="sweep absolute inset-y-0 -left-[24vw] right-0 bg-plum"
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 24vw 50%)', animationDuration: '0.62s' }}
      />
    </div>
  )
}
