import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Seo from '../components/Seo'
import Marked from '../components/Mark'
import PlayIcon from '../components/PlayIcon'
import MessageRow from '../components/MessageRow'
import Stage from '../components/Stage'
import TeachingSeriesList from '../components/TeachingSeriesList'
import {
  FALLBACK_SPEAKERS,
  PENDING_YEAR,
  audioUrl,
  fetchCategories,
  fetchMessages,
  fetchSpeakers,
  yearOptions,
  type ApiMessage,
  type MessageFilters,
} from '../lib/api'
import { clock, unfinished, usePlayer } from '../lib/player'

const ALL = ''

/** The owners of this library. They have their own buttons, apart from the
    other ministers. */
const HOSTS = [
  { name: 'Apostle Segun Obadje', photo: '/images/faces/apostle-segun-obadje.webp' },
  { name: 'Pastor Funke Obadje', photo: '/images/faces/pastor-funke-obadje.webp' },
]
const isHost = (name: string) => HOSTS.some((h) => h.name === name)

/** Categories in the portal that sort the other ministers' messages. */
const SESSIONS = ['Word Sessions', 'Seminar Sessions']

/** Shown elsewhere on the page, so left out of the row of topics. */
const NOT_TOPICS = [...SESSIONS, 'Pending Year']

/** Filters live in the address, so Back returns to the same list and a filtered
    list can be shared, e.g. /messages?category=Faith. */
const fromUrl = (name: string) => (new URLSearchParams(window.location.search).get(name) ?? ALL).slice(0, 120)

export default function Messages() {
  const [messages, setMessages] = useState<ApiMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState<number | null>(null)
  const [totalMessages, setTotalMessages] = useState<number | null>(null)

  const [search, setSearch] = useState(() => fromUrl('search'))
  const [year, setYear] = useState(() => fromUrl('year'))
  const [speaker, setSpeaker] = useState(() => fromUrl('speaker'))
  const [category, setCategory] = useState(() => fromUrl('category'))

  const player = usePlayer()
  const [resume] = useState(unfinished)
  const [picking, setPicking] = useState(false)

  const [speakers, setSpeakers] = useState<string[]>(FALLBACK_SPEAKERS)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [categories, setCategories] = useState<string[]>([])

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number>()

  const filters: MessageFilters = useMemo(
    () => ({
      search: search.trim() || undefined,
      year: year || undefined,
      speaker: speaker || undefined,
      category: category || undefined,
    }),
    [search, year, speaker, category],
  )

  const load = useCallback(
    async (pageNumber: number, activeFilters: MessageFilters, append: boolean) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      if (append) setLoadingMore(true)
      else setLoading(true)
      setError('')

      try {
        const result = await fetchMessages(pageNumber, activeFilters, { field: 'date', order: 'desc' }, controller.signal)
        setMessages((prev) => (append ? [...prev, ...result.data] : result.data))
        setTotalPages(result.totalPages)
        setTotalMessages(result.totalMessages)
        setPage(result.currentPage)
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        setError('The message library did not load. Try again, or watch on YouTube below.')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
          setLoadingMore(false)
        }
      }
    },
    [],
  )

  // Initial load + reload when filters change (search is debounced).
  useEffect(() => {
    window.clearTimeout(debounceRef.current)
    debounceRef.current = window.setTimeout(
      () => {
        const params = new URLSearchParams()
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.set(key, value)
        })
        const query = params.toString()
        window.history.replaceState(window.history.state, '', query ? `/messages?${query}` : '/messages')
        void load(1, filters, false)
      },
      filters.search ? 450 : 0,
    )
    return () => window.clearTimeout(debounceRef.current)
  }, [filters, load])

  // Filter options, public endpoints, silent fallback if unavailable.
  useEffect(() => {
    const controller = new AbortController()
    fetchCategories(controller.signal)
      .then((list) => setCategories(list.map((c) => c.name).filter(Boolean)))
      .catch(() => undefined)
    fetchSpeakers(controller.signal)
      .then((list) => {
        // Names left with no messages (after a merge, for example) are not offered.
        const active = list.filter((s) => s.name && s.messageCount !== 0)
        if (active.length) setSpeakers(active.map((s) => s.name))
        setCounts(Object.fromEntries(active.map((s) => [s.name, s.messageCount ?? 0])))
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [])

  /** Plays a surprise message from whatever is being shown. */
  const pickOne = async () => {
    if (!totalPages) return
    setPicking(true)
    try {
      const { data } = await fetchMessages(1 + Math.floor(Math.random() * totalPages), filters)
      const choices = data.filter((m) => audioUrl(m.downloadUrl) && m.id !== player.message?.id)
      const choice = choices[Math.floor(Math.random() * choices.length)]
      if (choice) player.toggle(choice)
    } catch {
      /* they can tap again */
    } finally {
      setPicking(false)
    }
  }

  const chooseSession = (name: string) => {
    setCategory(category === name ? ALL : name)
    if (isHost(speaker)) setSpeaker(ALL)
  }

  const others = speakers.filter((s) => !isHost(s))
  const topics = categories.filter((c) => !NOT_TOPICS.includes(c))

  const clearFilters = () => {
    setSearch('')
    setYear(ALL)
    setSpeaker(ALL)
    setCategory(ALL)
  }

  const hasActiveFilters = Boolean(search.trim() || year || speaker || category)
  const canLoadMore = totalPages !== null && page < totalPages

  const chip = (active: boolean) =>
    `shrink-0 whitespace-nowrap py-2.5 font-bold transition-colors ${
      active ? 'text-navy underline decoration-sun decoration-[5px] underline-offset-[7px]' : 'text-navy-mute hover:text-navy'
    }`
  const select =
    'h-12 min-w-0 flex-1 cursor-pointer truncate border-0 bg-white pl-3 pr-1 font-bold text-navy lg:w-52 lg:flex-none'

  return (
    <>
      <Seo
        title="Messages"
        description="Listen to and download teaching messages from Apostle Segun Obadje and Pastor Funke Obadje on New Creation realities, healing, faith and the supernatural."
      />

      <Stage
        look="navy"
        size="compact"
        lines={['Messages']}
        cutout={{ name: 'preaching-open-bible', alt: 'Apostle Segun Obadje teaching with his Bible open' }}
      />

      <section className="look-page pb-12 lg:pb-16">
        <form role="search" aria-label="Search messages" onSubmit={(e) => e.preventDefault()}>
          <div className="gutter flex gap-2 pt-4 lg:pt-7">
            <div className="search-box flex h-12 min-w-0 flex-1 items-center bg-white">
              <label htmlFor="msg-search" className="flex h-full items-center pl-3.5 pr-2.5 text-navy sm:pl-4">
                <span className="sr-only">Search by title</span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <circle cx="8.5" cy="8.5" r="6" />
                  <path d="m13.2 13.2 4.8 4.8" />
                </svg>
              </label>
              <input
                id="msg-search"
                type="search"
                enterKeyHint="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title"
                className="h-full w-full min-w-0 appearance-none border-0 bg-transparent pr-4 text-base font-semibold text-navy placeholder:font-medium placeholder:text-navy-mute"
              />
            </div>
            <label htmlFor="msg-year" className="sr-only">
              Year
            </label>
            <select id="msg-year" value={year} onChange={(e) => setYear(e.target.value)} className={`${select} !w-[8.75rem] !flex-none sm:!w-44`}>
              <option value={ALL}>All years</option>
              {yearOptions().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
              <option value={PENDING_YEAR}>Pending Year</option>
            </select>
          </div>

          <div className="gutter mt-2 grid gap-2 xl:grid-cols-2">
            <div role="group" aria-label="Messages by our pastors" className="grid grid-cols-2 gap-2">
              {HOSTS.map(({ name, photo }) => {
                const on = speaker === name
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setSpeaker(on ? ALL : name)
                      if (SESSIONS.includes(category)) setCategory(ALL)
                    }}
                    className={`flex min-w-0 items-center gap-2 p-2 text-left transition-colors sm:gap-3.5 ${on ? 'look-sun' : 'look-navy'}`}
                  >
                    <img src={photo} alt="" width={56} height={56} className="h-10 w-10 shrink-0 rounded-full bg-sharp object-cover sm:h-14 sm:w-14" />
                    <span className="min-w-0">
                      <span className={`block text-[0.9375rem] font-bold leading-tight sm:text-lg ${on ? '' : 'text-sun'}`}>{name}</span>
                      {counts[name] > 0 && (
                        <span className="block text-sm font-semibold">{counts[name].toLocaleString('en-GB')} messages</span>
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
            <div role="group" aria-label="Other ministers" className="flex flex-wrap gap-2 lg:flex-nowrap">
              <label htmlFor="msg-speaker" className="sr-only">
                Other ministers
              </label>
              <select
                id="msg-speaker"
                value={isHost(speaker) ? ALL : speaker}
                onChange={(e) => setSpeaker(e.target.value)}
                className={`${select} basis-full lg:!w-auto lg:!flex-1 lg:!basis-0 xl:!h-auto`}
              >
                <option value={ALL}>Other ministers</option>
                {speaker && !isHost(speaker) && !others.includes(speaker) && <option value={speaker}>{speaker}</option>}
                {others.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {SESSIONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={category === name}
                  onClick={() => chooseSession(name)}
                  className={`min-h-11 flex-1 whitespace-nowrap px-3 font-bold transition-colors ${category === name ? 'look-sun' : 'bg-white text-navy hover:bg-navy hover:text-white'}`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {topics.length > 0 && (
            <div
              role="group"
              aria-label="Category"
              className="gutter no-bar flex gap-x-6 overflow-x-auto pt-2 lg:flex-wrap"
            >
              <button type="button" aria-pressed={!category} onClick={() => setCategory(ALL)} className={chip(!category)}>
                Everything
              </button>
              {topics.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={(e) => {
                    setCategory(c)
                    e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
                  }}
                  className={chip(category === c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="gutter flex min-h-11 items-center justify-between gap-4 pt-1">
            <p className="text-sm font-semibold text-navy-mute" aria-live="polite">
              {loading
                ? 'Loading the library…'
                : totalMessages !== null
                  ? `${totalMessages.toLocaleString('en-GB')} ${totalMessages === 1 ? 'message' : 'messages'}`
                  : ''}
              {hasActiveFilters && !loading && (
                <button type="button" onClick={clearFilters} className="link ml-4 !text-sm text-navy">
                  Clear
                </button>
              )}
            </p>
            <button
              type="button"
              onClick={() => void pickOne()}
              disabled={loading || picking || !totalMessages}
              className="flex min-h-11 shrink-0 items-center gap-2 font-bold underline decoration-sun decoration-[3px] underline-offset-[6px] disabled:opacity-50"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={picking ? 'animate-pulse' : ''}
              >
                <path d="M2 5.5h3.2c4.6 0 5 9 9.6 9H18M2 14.5h3.2c1.5 0 2.5-1 3.3-2.3M11.5 7.8c.8-1.3 1.8-2.3 3.3-2.3H18M15.5 3 18 5.5 15.5 8M15.5 12l2.5 2.5-2.5 2.5" />
              </svg>
              Pick one for me
            </button>
          </div>
        </form>

        {resume && !player.message && !hasActiveFilters && (
          <div className="gutter mt-2">
            <button
              type="button"
              onClick={() => player.toggle(resume.message)}
              className="look-navy group flex w-full items-center gap-4 p-3 text-left sm:px-4"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sun text-navy transition-transform group-hover:scale-110">
                <PlayIcon playing={false} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-sun">Continue from {clock(resume.seconds)}</span>
                <span className="block truncate font-bold">{resume.message.title}</span>
              </span>
            </button>
          </div>
        )}

        {error && !loading && (
          <div className="gutter py-10">
            <p className="h-mid max-w-3xl">{error}</p>
            <button type="button" className="btn-navy mt-8" onClick={() => void load(1, filters, false)}>
              Try again
            </button>
          </div>
        )}

        {loading && (
          <ul className="gutter mt-2 grid animate-pulse lg:grid-cols-2 lg:gap-x-12" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <li key={i} className="py-4">
                <div className="h-5 bg-navy/10" style={{ width: `${70 - ((i * 17) % 35)}%` }} />
                <div className="mt-2 h-4 w-48 bg-navy/10" />
              </li>
            ))}
          </ul>
        )}

        {!loading && !error && messages.length === 0 && (
          <div className="gutter py-10">
            <p className="h-mid">No messages match that yet.</p>
            <button type="button" className="btn-navy mt-8" onClick={clearFilters}>
              Show every message
            </button>
          </div>
        )}

        {!loading && !error && messages.length > 0 && (
          <>
            <ul className="gutter mt-2 grid grid-cols-1 lg:grid-cols-2 lg:gap-x-12">
              {messages.map((m) => (
                <li key={m.id}>
                  <MessageRow message={m} />
                </li>
              ))}
            </ul>
            {canLoadMore && (
              <div className="gutter mt-5">
                <button
                  type="button"
                  className="btn-navy w-full sm:w-auto"
                  disabled={loadingMore}
                  onClick={() => void load(page + 1, filters, true)}
                >
                  {loadingMore ? 'Loading…' : 'Load more messages'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section className="look-page pt-20">
        <h2 className="gutter h-big draws mb-6">
          <Marked text="Watch the *series*" />
        </h2>
        <TeachingSeriesList />
      </section>
    </>
  )
}
