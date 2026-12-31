import { useState } from 'react'
import { Link } from 'react-router-dom'
import PlayIcon from './PlayIcon'
import { audioUrl, downloadMessage, formatDate, formatDuration, toDisplayImageUrl, type ApiMessage } from '../lib/api'
import { usePlayer } from '../lib/player'

/** One sermon in the library. Play, open and download sit side by side, never
    one inside the other, so keyboards and screen readers work. */
export default function MessageRow({ message }: { message: ApiMessage }) {
  const [downloading, setDownloading] = useState(false)

  const player = usePlayer()
  const active = player.message?.id === message.id
  const playing = active && player.playing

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
    <article className="border-b border-navy/10">
      <div className="row-clip -mx-3">
        <div className={`row-sweep group flex items-center gap-4 px-3 ${active ? 'before:![transform:none]' : ''}`}>
          {audioUrl(message.downloadUrl) && (
            <button
              type="button"
              onClick={() => player.toggle(message)}
              aria-label={`${playing ? 'Pause' : 'Play'} ${message.title}`}
              className={`dot relative flex h-[3.25rem] w-[3.25rem] shrink-0 items-center justify-center overflow-hidden rounded-full transition-transform duration-300 active:scale-90 [@media(hover:hover)]:hover:scale-110 ${active ? '!bg-navy !text-sun' : ''}`}
            >
              <PlayIcon playing={playing} />
            </button>
          )}
          <Link
            to={`/messages/${message.id}`}
            state={{ message }}
            className="flex min-w-0 flex-1 items-center gap-4 py-3 transition-transform duration-500 [@media(hover:hover)]:group-hover:translate-x-2"
          >
            {image && <img src={image} alt="" loading="lazy" className="hidden h-14 w-20 shrink-0 object-cover sm:block" />}
            <span className="min-w-0">
              <span className="msg-title line-clamp-2 font-news font-medium">{message.title}</span>
              <span className="mt-1 block truncate text-sm font-medium opacity-80">
                {message.speaker}
                {collection && `, ${collection}`}
              </span>
              <span className="block truncate text-sm opacity-80">{active ? (playing ? 'Playing now' : 'Paused') : meta}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onDownload}
            disabled={downloading || !message.downloadUrl}
            aria-label={downloading ? `Starting download of ${message.title}` : `Download ${message.title}`}
            className="-mr-2 flex h-12 w-12 shrink-0 items-center justify-center text-navy transition-transform duration-300 hover:scale-125 disabled:cursor-not-allowed disabled:opacity-50 lg:mr-2"
          >
            <svg
              width="20"
              height="20"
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
      </div>
    </article>
  )
}
