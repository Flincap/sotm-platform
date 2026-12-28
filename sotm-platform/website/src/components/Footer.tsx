import { Link } from 'react-router-dom'
import { CONTACT_EMAIL, LINKS, SITE_NAME, SOCIALS } from '../data'

const SOCIAL_ICONS: Record<string, string> = {
  YouTube:
    'M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.4 28.4 0 0 0 2 12c0 1.6.1 3.2.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.3-1.6.4-3.2.4-4.8s-.1-3.2-.4-4.8ZM10 15.2V8.8L15.2 12 10 15.2Z',
  Instagram:
    'M12 2.2c2.7 0 3 0 4 .1a5.4 5.4 0 0 1 5.7 5.6c.1 1 .1 1.4.1 4.1s0 3-.1 4.1a5.4 5.4 0 0 1-5.6 5.6c-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1a5.4 5.4 0 0 1-5.6-5.6C2.2 15 2.2 14.7 2.2 12s0-3 .1-4.1a5.4 5.4 0 0 1 5.6-5.6c1.1-.1 1.4-.1 4.1-.1Zm0 1.8c-2.6 0-2.9 0-4 .1a3.6 3.6 0 0 0-3.9 3.9c-.1 1.1-.1 1.4-.1 4s0 2.9.1 4a3.6 3.6 0 0 0 3.9 3.9c1.1.1 1.4.1 4 .1s2.9 0 4-.1a3.6 3.6 0 0 0 3.9-3.9c.1-1.1.1-1.4.1-4s0-2.9-.1-4a3.6 3.6 0 0 0-3.9-3.9c-1.1-.1-1.4-.1-4-.1Zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Zm5.2-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z',
  X: 'M17.7 3H21l-7.3 8.3L22.2 21h-6.7l-5.2-6.3L4.4 21H1.1l7.8-8.9L1.5 3h6.9l4.7 5.8L17.7 3Zm-1.2 16h1.9L6.5 4.9H4.5L16.5 19Z',
  Telegram:
    'M21.9 4.3 18.7 19c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.2-8.3c.4-.4-.1-.6-.6-.2L6.2 12.6 1.3 11c-1-.3-1-1 .2-1.5L20.5 2.6c.9-.3 1.7.2 1.4 1.7Z',
}

const PAGES = [
  ['/about', 'About'],
  ['/daily', 'Daily Word'],
  ['/messages', 'Messages'],
  ['/platforms', 'Platforms'],
  ['/books', 'Books'],
  ['/events', 'Events'],
  ['/partner', 'Partner'],
  ['/give', 'Give'],
  ['/contact', 'Contact'],
]

const WORLDWIDE = [
  [LINKS.glt, 'GLT Church'],
  [LINKS.sotmUK, 'SOTM United Kingdom'],
  [LINKS.sotmNA, 'SOTM North America'],
  [LINKS.bookstore, 'SOTM bookstore'],
]

export default function Footer() {
  const year = new Date().getFullYear()
  const socials = SOCIALS.filter((s) => s.url)
  const quiet = 'py-1 text-white/75 transition-colors hover:text-gold-bright'

  return (
    <footer className="gutter relative overflow-hidden bg-ink pt-16 text-white">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <a href={`mailto:${CONTACT_EMAIL}`} className="h-mid break-words transition-colors hover:text-gold-bright">
            {CONTACT_EMAIL}
          </a>
          <ul className="mt-6 flex gap-2">
            {socials.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Apostle Segun Obadje on ${s.name}`}
                  className="-ml-3 mr-3 flex h-12 w-12 items-center justify-center text-white transition hover:-translate-y-1 hover:text-gold-bright"
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d={SOCIAL_ICONS[s.name]} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="max-w-2xl">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-7 gap-y-1 text-lg font-bold">
              {PAGES.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="block py-1 transition-colors hover:text-gold-bright">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-1">
            {WORLDWIDE.map(([url, label]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer" className={`block ${quiet}`}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-14 flex flex-wrap justify-between gap-x-8 gap-y-1 text-sm text-white/70">
        <span>
          © {year} {SITE_NAME}. All rights reserved.
        </span>
        <span>Jesus Christ is Lord.</span>
      </p>

      {/* The mark, as large as the screen, rising out of the bottom edge */}
      <div className="relative -mb-[9%] mt-8 overflow-hidden" aria-hidden="true">
        <img src="/images/logo-light.png" alt="" width={1103} height={447} loading="lazy" className="footer-mark w-full" />
      </div>
    </footer>
  )
}
