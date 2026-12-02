// A sideways swipe on a touch screen: dir 1 for the next item (finger moved left), -1 for the previous. Only a clear horizontal
// flick counts (over 50 px, mostly sideways), so vertical scrolling is never taken over. Returns the cleanup.
// Listens on the window, not on el: on the landing the sections sit in a layer that touches pass through (they land on the
// page behind), so el itself never hears them. A swipe counts when it starts inside el's box.
export function onSwipe(el: HTMLElement, cb: (dir: 1 | -1) => void) {
  let x0 = 0, y0 = 0, inside = false
  const start = (e: TouchEvent) => {
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY
    const r = el.getBoundingClientRect()
    inside = x0 >= r.left && x0 <= r.right && y0 >= r.top && y0 <= r.bottom
  }
  const end = (e: TouchEvent) => {
    if (!inside) return
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0
    // after the other touchend handlers: Lenis's momentum and the landing's fling both scroll on touchend and would undo the move
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) setTimeout(() => cb(dx < 0 ? 1 : -1))
  }
  addEventListener('touchstart', start, { passive: true })
  addEventListener('touchend', end, { passive: true })
  return () => { removeEventListener('touchstart', start); removeEventListener('touchend', end) }
}
