import BookRiver, { Book } from '../components/BookRiver'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { BOOKS, DOWNLOADS, LINKS } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function Books() {
  return (
    <>
      <Seo
        title="Books"
        description="Books by Apostle Segun Obadje and Pastor Funke Obadje in paperback, hardcover and e-book, including The Power of the Blessing, ZOE and Realities of the New Man in Christ."
      />

      {/* The books themselves pass in front of the giant word */}
      <div className="relative">
        <Stage title="Books" tone="plum" />
        <div className="absolute inset-x-0 bottom-0">
          <BookRiver />
        </div>
      </div>

      <section className="gutter bg-parchment py-20 lg:py-28">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-16 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-24">
          {BOOKS.map((book) => (
            <li key={book.title} className="flex flex-col">
              <a
                href={book.formats[0].url}
                {...external}
                aria-label={`Buy ${book.title}`}
                className="flex h-[52vw] items-end md:h-[36vw] lg:h-[24rem]"
              >
                <Book src={book.coverImage} title={book.title} className="shelf-book" />
              </a>
              <h2 className="mt-7 text-xl font-extrabold leading-tight tracking-[-0.02em] sm:text-2xl">{book.title}</h2>
              {book.author !== 'Apostle Segun Obadje' && <p className="mt-1 text-ink-mute">{book.author}</p>}
              <p className="mt-2 hidden text-ink-mute sm:block">{book.blurb}</p>
              <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-4">
                {book.formats.map((format) => (
                  <a
                    key={format.url}
                    href={format.url}
                    {...external}
                    aria-label={`Buy ${book.title}, ${format.label}`}
                    className="link text-plum"
                  >
                    {format.label}
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter bg-gold-bright py-20 text-ink lg:py-28">
        <h2 className="h-big opens origin-left">More ways to buy</h2>
        <p className="lede mt-6 max-w-xl font-semibold">
          Outside Nigeria, use Amazon. For e-books, try Selar. For paperbacks, chat with the bookstore on WhatsApp.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <a href={LINKS.bookstore} {...external} className="btn-ink">
            Visit the bookstore
          </a>
          <a href={LINKS.booksAmazon} {...external} className="link">
            Amazon
          </a>
          <a href={LINKS.booksSelar} {...external} className="link">
            Selar
          </a>
          <a href={LINKS.booksWhatsApp} {...external} className="link">
            WhatsApp
          </a>
        </div>
      </section>

      {DOWNLOADS.length > 0 && (
        <section className="gutter bg-white py-20">
          <h2 className="h-big">Free study notes</h2>
          <ul className="mt-10 space-y-10">
            {DOWNLOADS.map((d) => (
              <li key={d.title} className="flex flex-wrap items-center justify-between gap-6">
                <div>
                  <h3 className="h-mid">{d.title}</h3>
                  <p className="mt-2 text-ink-mute">{d.description}</p>
                </div>
                <a href={d.fileUrl} download className="btn-ink">
                  Download
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
