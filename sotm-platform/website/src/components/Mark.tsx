import { Fragment } from 'react'

/** Marks the words between *stars*: yellow highlighter on a page, yellow
    letters on navy. Keeps headlines as plain text in the page files. */
export default function Marked({ text, as = 'mark' }: { text: string; as?: 'mark' | 'yellow' }) {
  return (
    <>
      {text.split('*').map((part, i) => (
        <Fragment key={i}>
          {i % 2 ? <span className={as === 'mark' ? 'mark' : 'text-sun'}>{part}</span> : part}
        </Fragment>
      ))}
    </>
  )
}
