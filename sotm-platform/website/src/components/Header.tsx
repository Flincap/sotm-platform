import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { SITE_NAME } from '../data'

const NAV = [
  { to: '/messages', label: 'Messages' },
  { to: '/daily', label: 'Daily Word' },
  { to: '/books', label: 'Books' },
  { to: '/events', label: 'Events' },
  { to: '/about', label: 'About' },
]

const MORE = [
  { to: '/platforms', label: 'Platforms' },
  { to: '/partner', label: 'Partner' },
  { to: '/contact', label: 'Contact' },
  { to: '/give', label: 'Give' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [top, setTop] = useState(true)
  const { pathname } = useLocation()
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setOpen(false)
    setHidden(false)
  }, [pathname])

  // Out of the way while reading down, back as soon as you scroll up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setTop(y < 40)
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 160)
        last = y
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const main = document.getElementById('main')
    const footer = document.querySelector('footer')
    document.body.style.overflow = 'hidden'
    main?.setAttribute('inert', '')
    footer?.setAttribute('inert', '')
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      main?.removeAttribute('inert')
      footer?.removeAttribute('inert')
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const mode = open ? 'over-menu' : top ? 'on-stage' : 'solid'

  return (
    <header
      data-mode={mode}
      className={`site-head fixed inset-x-0 top-0 z-50 transition-transform duration-500 ${
        hidden && !open ? '-translate-y-full focus-within:translate-y-0' : ''
      }`}
    >
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="gutter relative z-10 flex h-[4.75rem] items-center justify-between gap-6">
        <Link to="/" className="relative block h-11 w-[6.75rem] shrink-0" aria-label={`${SITE_NAME} home`}>
          <img src="/images/logo.png" alt="" width={109} height={44} className="logo-dark absolute inset-0 h-11 w-auto" />
          <img src="/images/logo-light.png" alt="" width={109} height={44} className="logo-light absolute inset-0 h-11 w-auto" />
        </Link>

        <div className="flex items-center gap-5 lg:gap-8">
          {!open && (
            <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `link !pb-1 ${isActive ? '' : 'after:scale-x-0 hover:after:scale-x-100'} after:transition-transform after:duration-300`}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}
          <Link to="/give" className="head-give btn !min-h-[2.75rem] !py-2 !pl-5 !pr-8">
            Give
          </Link>
          <button
            ref={toggle}
            type="button"
            className="-mr-2 flex h-12 items-center gap-3 px-2 font-bold"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="hidden sm:inline">{open ? 'Close' : 'Menu'}</span>
            <span className="sr-only sm:hidden">{open ? 'Close menu' : 'Open menu'}</span>
            <span aria-hidden="true" className="relative block h-4 w-8">
              <span
                className={`absolute left-0 h-[3px] w-8 bg-current transition-all duration-300 ${open ? 'top-[7px] rotate-45' : 'top-0.5'}`}
              />
              <span
                className={`absolute right-0 h-[3px] bg-current transition-all duration-300 ${open ? 'top-[7px] w-8 -rotate-45' : 'top-[11px] w-5'}`}
              />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="site-menu"
          aria-label="All pages"
          className="menu-in fixed inset-0 h-[100dvh] overflow-y-auto overflow-x-hidden bg-plum text-white"
        >
          <ul className="gutter flex min-h-full flex-col justify-center pb-8 pt-24 lg:grid lg:grid-cols-2 lg:content-center lg:gap-x-10">
            {[...NAV, ...MORE].map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `menu-word block py-1 font-extrabold leading-[1.02] tracking-[-0.045em] ${isActive ? 'text-gold-bright' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
