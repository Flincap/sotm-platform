import { useState } from 'react'
import { Link } from 'react-router-dom'
import { downloadMessage, formatDate, formatDuration, toDisplayImageUrl, type ApiMessage } from '../lib/api'

/** One sermon in the library. The link and the download button sit side by
    side, never one inside the other, so keyboards and screen readers work. */
export default function MessageRow({ message }: { message: ApiMessage }) {
  const [downloading, setDownloading] = useState(false)

  const onDownload = () => {
    setDownloading(true)
    try {
      downloadMessage(message)
    } finally {
      window.setTimeout(() => setDownloading(false), 1500)
    }
  }

  const collection =
    message.isSeries && message.seriesTitle
      ? message.seriesTitle
      : message.specialMeeting && message.specialMeetingName
        ? message.specialMeetingName
        : ''
  const meta = [formatDate(message.date), formatDuration(message.duration), message.size].filter(Boolean).join(', ')
  const image = toDisplayImageUrl(message.imageUrl ?? undefined)

  return (
    <article className="row-clip">
      <div className="row-sweep gutter group flex items-center gap-4 py-5 transition-colors duration-300 focus-within:text-white sm:gap-8 sm:py-6 [@media(hover:hover)]:hover:text-white">
        <Link
          to={`/messages/${message.id}`}
          state={{ message }}
          className="flex min-w-0 flex-1 items-center gap-5 transition-transform duration-500 [@media(hover:hover)]:group-hover:translate-x-3"
        >
          {image && <img src={image} alt="" loading="lazy" className="hidden h-20 w-32 shrink-0 object-cover sm:block" />}
          <span className="min-w-0">
            <span className="h-mid block !leading-[1.06]">{message.title}</span>
            <span className="mt-2 block text-base opacity-80">
              {message.speaker}
              {collection && `, ${collection}`}
              <span className="block sm:ml-4 sm:inline">{meta}</span>
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onDownload}
          disabled={downloading || !message.downloadUrl}
          aria-label={downloading ? `Starting download of ${message.title}` : `Download ${message.title}`}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold-bright text-ink transition-transform duration-300 hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50 sm:mr-10 sm:h-16 sm:w-16"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className={downloading ? 'animate-bounce' : ''}
          >
            <path
              d="M7 1v8m0 0L3.5 5.5M7 9l3.5-3.5M2 12.5h10"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </article>
  )
}
