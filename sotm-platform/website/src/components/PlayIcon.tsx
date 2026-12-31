/** Play triangle, or two pause bars. */
export default function PlayIcon({ playing, size = 20 }: { playing: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="relative">
      <path d={playing ? 'M4.5 3h4v14h-4zM11.5 3h4v14h-4z' : 'M6 2.8v14.4L17.2 10z'} />
    </svg>
  )
}
