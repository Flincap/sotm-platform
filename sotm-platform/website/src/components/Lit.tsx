import { Fragment } from 'react'

/** A sentence that lights up word by word as it is scrolled into view. */
export default function Lit({ children, className = '' }: { children: string; className?: string }) {
  const words = children.split(' ')
  return (
    <p className={`lit ${className}`}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span style={{ ['--i' as string]: (i / words.length).toFixed(3) }}>{word}</span>{' '}
        </Fragment>
      ))}
    </p>
  )
}
