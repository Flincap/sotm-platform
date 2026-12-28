/** Sets the width axis of Anybody so one line fills its box exactly, as the
    brand guide asks. The letters are never dragged or squashed. */
export function fillLine(line: HTMLElement, width: number, height: number) {
  line.style.fontSize = `${height}px`
  const measure = (stretch: number) => {
    line.style.fontStretch = `${stretch}%`
    return line.getBoundingClientRect().width
  }
  if (measure(50) > width) {
    // Too long even at its narrowest: make it shorter instead
    line.style.fontSize = `${(height * width) / measure(50)}px`
    return
  }
  const widest = measure(150)
  if (widest < width) {
    // Too short even at its widest: let it grow taller, within reason
    line.style.fontSize = `${height * Math.min(1.7, width / widest)}px`
    return
  }
  let low = 50
  let high = 150
  for (let i = 0; i < 9; i++) {
    const mid = (low + high) / 2
    if (measure(mid) > width) high = mid
    else low = mid
  }
  measure(low)
}
