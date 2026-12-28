import { TEACHING_SERIES } from '../data'

/** Teaching series on YouTube: panels that widen under the pointer. */
export default function TeachingSeriesList() {
  return (
    <ul className="panels flex flex-col gap-2 md:h-[70vh] md:max-h-[40rem] md:flex-row">
      {TEACHING_SERIES.map((series) => (
        <li key={series.url} className="relative min-w-0 overflow-hidden bg-ink">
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
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
              <span className="h-mid block !text-[clamp(1.5rem,2.3vw,2.4rem)]">{series.title}</span>
              <span className="mt-2 block text-white/85">{series.description}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
