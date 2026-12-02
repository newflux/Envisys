// A sideways swipe on a touch screen: dir 1 for the next item (finger moved left), -1 for the previous. Only a clear horizontal
// flick counts (over 50 px, mostly sideways), so vertical scrolling is never taken over. Returns the cleanup.
export function onSwipe(el: HTMLElement, cb: (dir: 1 | -1) => void) {
  let x0 = 0, y0 = 0
  const start = (e: TouchEvent) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY }
  const end = (e: TouchEvent) => {
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) cb(dx < 0 ? 1 : -1)
  }
  el.addEventListener('touchstart', start, { passive: true })
  el.addEventListener('touchend', end, { passive: true })
  return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchend', end) }
}
