import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Seo from '../components/Seo'
import Marked from '../components/Mark'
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
    `shrink-0 whitespace-nowrap py-2.5 font-bold transition-colors ${
      active ? 'text-navy underline decoration-sun decoration-[5px] underline-offset-[7px]' : 'text-navy-mute hover:text-navy'
    }`
  const select =
    'h-12 min-w-0 flex-1 cursor-pointer truncate border-0 bg-white pl-3 pr-1 font-bold text-navy lg:w-52 lg:flex-none'

  return (
    <>
      <Seo
        title="Messages"
        description="Download teaching messages from Apostle Segun Obadje and Pastor Funke Obadje on New Creation realities, healing, faith and the supernatural."
      />

      <Stage
        look="navy"
        size="compact"
        lines={['Messages']}
        cutout={{ name: 'preaching-open-bible', alt: 'Apostle Segun Obadje teaching with his Bible open' }}
      />

      <section className="look-page pb-12 lg:pb-16">
        <form role="search" aria-label="Search messages" onSubmit={(e) => e.preventDefault()}>
          <div className="gutter flex flex-col gap-2 pt-4 lg:flex-row lg:pt-7">
            <div className="search-box flex h-[3.25rem] items-center bg-white lg:h-12 lg:flex-1">
              <label htmlFor="msg-search" className="flex h-full items-center pl-4 pr-3 text-navy">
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
            <div className="flex gap-2">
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
              <select id="msg-year" value={year} onChange={(e) => setYear(e.target.value)} className={`${select} lg:!w-36`}>
                <option value={ALL}>All years</option>
                {yearOptions().map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {categories.length > 0 && (
            <div
              role="group"
              aria-label="Category"
              className="gutter no-bar flex gap-x-6 overflow-x-auto pt-2 lg:flex-wrap"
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

          <p className="gutter pt-1 text-sm font-semibold text-navy-mute" aria-live="polite">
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
        </form>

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
            <ul className="gutter mt-2 grid lg:grid-cols-2 lg:gap-x-12">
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
