import { useId, useState } from 'react'
import type { Platform } from '../data'

/** A programme name that opens to show what it is. */
export default function PlatformRow({ platform, startOpen = false }: { platform: Platform; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const id = useId()
  return (
    <li>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="group flex w-full items-start justify-between gap-6 py-4 text-left"
        >
          <span className={`h-mid transition-colors ${open ? 'text-plum' : 'group-hover:text-plum'}`}>{platform.name}</span>
          <span aria-hidden="true" className="relative mt-2 block h-6 w-6 shrink-0 text-plum">
            <span className="absolute left-0 top-[10px] h-1 w-6 bg-current" />
            <span className={`absolute left-[10px] top-0 h-6 w-1 bg-current transition-transform duration-300 ${open ? 'scale-y-0' : ''}`} />
          </span>
        </button>
      </h3>
      <div className="fold" data-open={open} id={id}>
        <div>
          <p className="max-w-2xl pb-3 text-lg leading-relaxed text-ink-mute">{platform.description}</p>
          {platform.links && platform.links.length > 0 && (
            <p className="flex flex-wrap gap-x-7 gap-y-2 pb-6 pt-1">
              {platform.links.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="link text-plum">
                  {link.label}
                </a>
              ))}
            </p>
          )}
        </div>
      </div>
    </li>
  )
}
