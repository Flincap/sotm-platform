import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import MessageRow from '../components/MessageRow'
import Seo from '../components/Seo'
import {
  downloadMessage,
  fetchMessage,
  fetchMessages,
  formatDate,
  formatDuration,
  toDisplayImageUrl,
  type ApiMessage,
} from '../lib/api'
import { SITE_URL } from '../data'

const FIGURES: Record<string, string | undefined> = {
  'Apostle Segun Obadje': '/images/cutouts/preaching-with-notes-l.webp',
  'Pastor Funke Obadje': '/images/pastor-funke-obadje.webp',
}

export default function MessageDetail() {
  const { id } = useParams()
  const location = useLocation()
  const passed = (location.state as { message?: ApiMessage } | null)?.message

  const [message, setMessage] = useState<ApiMessage | null>(passed && passed.id === id ? passed : null)
  const [loading, setLoading] = useState(!message)
  const [error, setError] = useState('')
  const [related, setRelated] = useState<ApiMessage[]>([])
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useLayoutEffect(() => {
    document.documentElement.dataset.head = 'light'
  }, [])

  // Fetch (or refresh) the message for deep links and page reloads.
  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    fetchMessage(id, controller.signal)
      .then((m) => {
        setMessage(m)
        setError('')
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return
        // If we already have the message from navigation state, keep showing it.
        setMessage((current) => {
          if (!current) setError('This message could not be loaded. It may have been moved or removed.')
          return current
        })
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [id])

  // A few more messages to keep listening to.
  useEffect(() => {
    const controller = new AbortController()
    fetchMessages(1, {}, { field: 'date', order: 'desc' }, controller.signal)
      .then((res) => setRelated(res.data.filter((m) => m.id !== id).slice(0, 4)))
      .catch(() => undefined)
    return () => controller.abort()
  }, [id])

  if (loading && !message) {
    return (
      <section className="gutter flex min-h-[100svh] items-center bg-plum text-white">
        <p className="h-mid animate-pulse">Loading message…</p>
      </section>
    )
  }

  if (!message) {
    return (
      <section className="gutter flex min-h-[100svh] flex-col items-start justify-center bg-plum text-white">
        <h1 className="h-big max-w-5xl !text-[clamp(2.2rem,5vw,5rem)]">{error || 'Message not found.'}</h1>
        <Link to="/messages" className="btn-gold mt-9">
          See all messages
        </Link>
      </section>
    )
  }

  const shareUrl = `${SITE_URL}/messages/${message.id}`
  const shareText = `${message.title}, ${message.speaker}`
  const meta = [formatDate(message.date), formatDuration(message.duration), message.size].filter(Boolean).join(', ')
  const collection = message.isSeries && message.seriesTitle
    ? message.seriesTitle
    : message.specialMeeting && message.specialMeetingName
      ? message.specialMeetingName
      : ''

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link:', shareUrl)
    }
  }

  const nativeShare = async () => {
    try {
      await navigator.share({ title: message.title, text: shareText, url: shareUrl })
    } catch {
      /* user closed the sheet, nothing to do */
    }
  }

  const onDownload = () => {
    setDownloading(true)
    try {
      downloadMessage(message)
    } finally {
      window.setTimeout(() => setDownloading(false), 1500)
    }
  }

  const image = toDisplayImageUrl(message.imageUrl ?? undefined)

  // The two hosts have their own photos. Guests get the plain page.
  const figure = FIGURES[(message.speaker ?? '').trim()]

  return (
    <>
      <Seo title={message.title} description={message.description || `${message.title} by ${message.speaker}`} />

      <article>
        <header className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-plum text-white">
          {image ? (
            <>
              <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-plum-deep via-plum-deep/75 to-plum-deep/40" />
            </>
          ) : (
            <div className="absolute inset-0 -z-10 [--ray:0.15]" aria-hidden="true">
              <div className="stage-rays" />
              {figure && <img src={figure} alt="" className="absolute bottom-0 right-[6%] hidden h-[86%] w-auto max-w-none lg:block" />}
            </div>
          )}
          <div className={`gutter pb-12 pt-32 lg:pb-16 ${figure && !image ? 'lg:max-w-[64%]' : ''}`}>
            <h1 className="detail-title font-extrabold">{message.title}</h1>
            <div className="stage-foot">
              <p className="lede mt-7 font-semibold">
                {message.speaker}
                {collection && <span className="block text-gold-bright">{collection}</span>}
              </p>
              {meta && <p className="mt-1 text-white/85">{meta}</p>}
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-5">
                <button
                  type="button"
                  onClick={onDownload}
                  disabled={downloading || !message.downloadUrl}
                  className="btn-gold !min-h-[4rem] !pl-8 !pr-12 text-lg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {downloading ? 'Starting download…' : 'Download message'}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link"
                >
                  Share on WhatsApp
                </a>
                <a
                  href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link"
                >
                  Post on X
                </a>
                <button type="button" onClick={copyLink} className="link">
                  {copied ? 'Link copied' : 'Copy link'}
                </button>
                {'share' in navigator && (
                  <button type="button" onClick={nativeShare} className="link">
                    More
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {(message.description || message.category?.length > 0) && (
          <div className="gutter bg-white py-16 lg:py-24">
            {message.description && (
              <p className="max-w-3xl font-serif text-2xl leading-relaxed">{message.description}</p>
            )}
            {message.category?.length > 0 && (
              <p className={`h-mid text-plum ${message.description ? 'mt-8' : ''}`}>{message.category.join(', ')}</p>
            )}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="bg-parchment py-16 lg:py-24">
          <h2 className="gutter h-big opens origin-left">Keep listening</h2>
          <ul className="mt-8">
            {related.map((m) => (
              <li key={m.id}>
                <MessageRow message={m} />
              </li>
            ))}
          </ul>
          <div className="gutter mt-8">
            <Link to="/messages" className="btn-ink">
              See all messages
            </Link>
          </div>
        </section>
      )}
    </>
  )
}
