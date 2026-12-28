import { useEffect, useRef } from 'react'
import { runWhileVisible, useReducedMotion } from '../lib/motion'
import land from '../lib/land.json'

/* The globe in the SOTM mark, turning, with the five nations where the
   ministry has churches lit in gold. `land` holds latitude, longitude (both
   times ten) and a number for each of the five nations. */
const NATIONS = [
  { name: 'Nigeria', lat: 7.5, lon: 4.5 },
  { name: 'Ghana', lat: 7.9, lon: -1.2 },
  { name: 'United Kingdom', lat: 52.5, lon: -1.5 },
  { name: 'United States', lat: 38, lon: -92 },
  { name: 'Canada', lat: 52, lon: -98 },
]
const RAD = Math.PI / 180

function vector(lat: number, lon: number): [number, number, number] {
  const c = Math.cos(lat * RAD)
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)]
}

const DOTS: { v: [number, number, number]; gold: boolean }[] = []
for (let i = 0; i < land.length; i += 3) {
  DOTS.push({ v: vector(land[i] / 10, land[i + 1] / 10), gold: land[i + 2] > 0 })
}

/* Lines that rise from Nigeria and land in the other nations */
const ARCS = NATIONS.slice(1).map((n) => {
  const a = vector(NATIONS[0].lat, NATIONS[0].lon)
  const b = vector(n.lat, n.lon)
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40
    const p = a.map((x, k) => x * (1 - t) + b[k] * t)
    const len = Math.hypot(p[0], p[1], p[2])
    const gap = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
    const lift = 1 + Math.sin(Math.PI * t) * 0.22 * gap
    return p.map((x) => (x / len) * lift) as [number, number, number]
  })
})

export default function Nations({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return

    const draw = (time: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const size = el.clientWidth
      if (!size) return
      if (el.width !== Math.round(size * dpr)) {
        el.width = Math.round(size * dpr)
        el.height = el.width
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)
      const r = size * 0.43
      const mid = size / 2
      // Sways across the Atlantic so the five nations stay in view
      const turn = (-44 + 24 * Math.sin(time * 0.24)) * RAD
      const tilt = 24 * RAD
      const ct = Math.cos(-turn)
      const st = Math.sin(-turn)
      const cx = Math.cos(tilt)
      const sx = Math.sin(tilt)
      const project = ([x, y, z]: [number, number, number]) => {
        const x1 = x * ct + z * st
        const z1 = -x * st + z * ct
        return [mid + x1 * r, mid - (y * cx - z1 * sx) * r, y * sx + z1 * cx]
      }

      const glow = ctx.createRadialGradient(mid - r * 0.4, mid - r * 0.5, 0, mid, mid, r)
      glow.addColorStop(0, 'rgba(123,58,110,0.75)')
      glow.addColorStop(1, 'rgba(58,28,66,0.35)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(mid, mid, r, 0, Math.PI * 2)
      ctx.fill()

      const dot = size / 260
      for (const { v, gold } of DOTS) {
        const [x, y, z] = project(v)
        if (z < 0) continue
        ctx.globalAlpha = 0.25 + z * 0.75
        ctx.fillStyle = gold ? '#E4B14A' : 'rgba(241,244,247,0.62)'
        ctx.beginPath()
        ctx.arc(x, y, gold ? dot * 1.45 : dot, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.lineCap = 'round'
      ctx.lineWidth = Math.max(1.5, size / 300)
      ctx.strokeStyle = '#E4B14A'
      ARCS.forEach((arc, k) => {
        const lead = still ? 1 : Math.min(1, ((time * 0.3 + k * 0.25) % 1.6) / 0.8)
        const fade = still ? 1 : 1 - Math.max(0, ((time * 0.3 + k * 0.25) % 1.6) - 1.1) / 0.5
        ctx.globalAlpha = fade * 0.9
        ctx.beginPath()
        let open = false
        for (let i = 0; i <= lead * 40; i++) {
          const [x, y, z] = project(arc[i])
          if (z < 0) {
            open = false
            continue
          }
          if (open) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
          open = true
        }
        ctx.stroke()
      })

      ctx.font = `700 ${Math.max(12, size / 40)}px "Mona Sans Variable", sans-serif`
      ctx.textBaseline = 'middle'
      for (const n of NATIONS) {
        const [x, y, z] = project(vector(n.lat, n.lon))
        if (z < 0.12) continue
        ctx.globalAlpha = Math.min(1, (z - 0.12) * 5)
        ctx.fillStyle = '#E4B14A'
        ctx.beginPath()
        ctx.arc(x, y, dot * 3.4, 0, Math.PI * 2)
        ctx.fill()
        const left = n.name === 'Ghana' || n.name === 'Canada'
        ctx.textAlign = left ? 'right' : 'left'
        const tx = x + (left ? -1 : 1) * dot * 6
        ctx.lineWidth = 5
        ctx.strokeStyle = 'rgba(23,18,38,0.85)'
        ctx.strokeText(n.name, tx, y)
        ctx.fillStyle = '#fff'
        ctx.fillText(n.name, tx, y)
      }
      ctx.globalAlpha = 1
    }

    if (still) {
      draw(0)
      return
    }
    return runWhileVisible(el, draw)
  }, [still])

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="Globe showing Nigeria, Ghana, the United Kingdom, the United States and Canada"
      className={`aspect-square w-full ${className}`}
    />
  )
}
