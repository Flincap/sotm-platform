import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Seo from '../components/Seo'
import MessageRow from '../components/MessageRow'
import Stage from '../components/Stage'
import TeachingSeriesList from '../components/TeachingSeriesList'
import {
  FALLBACK_SPEAKERS,
  fetchCategories,
  fetchMessages,
  fetchSpeakers,
  yearOptions,
  type ApiMessage,
  type MessageFilters,
} from '../lib/api'

const ALL = ''

export default function Messages() {
  const [messages, setMessages] = useState<ApiMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState<number | null>(null)
  const [totalMessages, setTotalMessages] = useState<number | null>(null)

  const [search, setSearch] = useState('')
  const [year, setYear] = useState(ALL)
  const [speaker, setSpeaker] = useState(ALL)
  const [category, setCategory] = useState(ALL)

  const [speakers, setSpeakers] = useState<string[]>(FALLBACK_SPEAKERS)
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
        const names = list.map((s) => s.name).filter(Boolean)
        if (names.length) setSpeakers(names)
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [])

  const clearFilters = () => {
    setSearch('')
    setYear(ALL)
    setSpeaker(ALL)
    setCategory(ALL)
  }

  const hasActiveFilters = Boolean(search.trim() || year || speaker || category)
  const canLoadMore = totalPages !== null && page < totalPages

  const chip = (active: boolean) =>
    `shrink-0 whitespace-nowrap py-2 text-lg font-bold transition-colors ${
      active ? 'text-plum underline decoration-[3px] underline-offset-8' : 'text-ink-mute hover:text-ink'
    }`
  const select =
    'max-w-[15rem] cursor-pointer truncate border-0 bg-transparent py-2 pr-2 text-lg font-bold text-ink hover:text-plum'

  return (
    <>
      <Seo
        title="Messages"
        description="Download teaching messages from Apostle Segun Obadje and Pastor Funke Obadje on New Creation realities, healing, faith and the supernatural."
      />

      <Stage
        title="Messages"
        tone="ink"
        lights="preaching-open-hand"
        cutout={{ name: 'preaching-with-notes', alt: 'Apostle Segun Obadje teaching from his notes', at: '68%' }}
        lede="Find a message and download it to your phone."
      />

      <section className="bg-parchment pb-20 lg:pb-28">
        <form role="search" aria-label="Search messages" onSubmit={(e) => e.preventDefault()}>
          <div className="gutter bg-gold-bright py-6 sm:py-8">
            <label htmlFor="msg-search" className="sr-only">
              Search by title
            </label>
            <input
              id="msg-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={totalMessages && !hasActiveFilters ? `Search ${totalMessages.toLocaleString('en-GB')} messages` : 'Search by title'}
              className="h-mid w-full border-0 bg-transparent py-1 !leading-tight text-ink placeholder:text-ink/60"
            />
          </div>

          <div className="gutter flex flex-col gap-x-10 gap-y-2 pt-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-x-6">
              <label htmlFor="msg-speaker" className="sr-only">
                Minister
              </label>
              <select id="msg-speaker" value={speaker} onChange={(e) => setSpeaker(e.target.value)} className={select}>
                <option value={ALL}>All ministers</option>
                {speakers.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <label htmlFor="msg-year" className="sr-only">
                Year
              </label>
              <select id="msg-year" value={year} onChange={(e) => setYear(e.target.value)} className={select}>
                <option value={ALL}>All years</option>
                {yearOptions().map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <p className="font-semibold text-ink-mute" aria-live="polite">
              {loading
                ? 'Loading the library…'
                : totalMessages !== null
                  ? `${totalMessages.toLocaleString('en-GB')} ${totalMessages === 1 ? 'message' : 'messages'}`
                  : ''}
              {hasActiveFilters && !loading && (
                <button type="button" onClick={clearFilters} className="link ml-5 text-plum">
                  Clear
                </button>
              )}
            </p>
          </div>

          {categories.length > 0 && (
            <div
              role="group"
              aria-label="Category"
              className="gutter no-bar flex gap-x-7 overflow-x-auto pb-3 pt-1 lg:flex-wrap"
            >
              <button type="button" aria-pressed={!category} onClick={() => setCategory(ALL)} className={chip(!category)}>
                Everything
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={chip(category === c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </form>

        {error && !loading && (
          <div className="gutter py-16">
            <p className="h-mid max-w-3xl">{error}</p>
            <button type="button" className="btn-ink mt-8" onClick={() => void load(1, filters, false)}>
              Try again
            </button>
          </div>
        )}

        {loading && (
          <ul className="mt-6 animate-pulse" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <li key={i} className="gutter py-6">
                <div className="h-9 bg-ink/10" style={{ width: `${70 - ((i * 17) % 35)}%` }} />
                <div className="mt-3 h-4 w-56 bg-ink/10" />
              </li>
            ))}
          </ul>
        )}

        {!loading && !error && messages.length === 0 && (
          <div className="gutter py-16">
            <p className="h-mid">No messages match that yet.</p>
            <button type="button" className="btn-ink mt-8" onClick={clearFilters}>
              Show every message
            </button>
          </div>
        )}

        {!loading && !error && messages.length > 0 && (
          <>
            <ul className="mt-6">
              {messages.map((m) => (
                <li key={m.id}>
                  <MessageRow message={m} />
                </li>
              ))}
            </ul>
            {canLoadMore && (
              <div className="gutter mt-10">
                <button
                  type="button"
                  className="btn-ink"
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

      <section className="bg-white pt-20">
        <h2 className="gutter h-big opens mb-10 origin-left">Watch the series</h2>
        <TeachingSeriesList />
      </section>
    </>
  )
}
