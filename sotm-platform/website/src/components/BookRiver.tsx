import Drift from './Drift'
import { BOOKS } from '../data'

/** Every book, standing in 3D and moving past. Each one opens its own page in
    the bookstore. */
export default function BookRiver() {
  return (
    <Drift label="Books" speed={46} className="py-12">
      {(copy) =>
        BOOKS.map((book) => (
          <li key={book.title} className="mr-12 shrink-0 sm:mr-20">
            <a
              href={book.formats[0].url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={copy ? -1 : undefined}
              aria-label={`Buy ${book.title}`}
              className="flex h-56 items-end sm:h-80 lg:h-[23rem]"
            >
              <Book src={book.coverImage} title={book.title} />
            </a>
          </li>
        ))
      }
    </Drift>
  )
}

export function Book({ src, title, className = '' }: { src: string; title: string; className?: string }) {
  return (
    <span className={`book ${className}`}>
      <span className="book-body">
        <img src={src} alt={`Cover of ${title}`} loading="lazy" decoding="async" />
      </span>
    </span>
  )
}
