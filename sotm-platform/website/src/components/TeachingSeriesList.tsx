import { TEACHING_SERIES } from '../data'

/** Teaching series on YouTube: panels that widen under the pointer. */
export default function TeachingSeriesList() {
  return (
    <ul className="panels no-bar flex snap-x snap-mandatory gap-2 overflow-x-auto md:h-[26rem] md:overflow-hidden">
      {TEACHING_SERIES.map((series) => (
        <li key={series.url} className="look-navy relative w-[82vw] shrink-0 snap-center md:w-auto md:min-w-0 md:shrink overflow-hidden">
          <a
            href={series.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-video h-full w-full text-white md:aspect-auto"
          >
            <img
              src={`https://i.ytimg.com/vi/${series.videoId}/maxresdefault.jpg`}
              onError={(e) => {
                const small = `https://i.ytimg.com/vi/${series.videoId}/hqdefault.jpg`
                if (e.currentTarget.src !== small) e.currentTarget.src = small
              }}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <span className="h-mid block">{series.title}</span>
              <span className="mt-1 block text-sm text-white/85 sm:text-base">{series.description}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
