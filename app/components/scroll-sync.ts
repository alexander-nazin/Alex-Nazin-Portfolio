/**
 * Lenis scrolls are forwarded to Framer Motion with a synchronous `scroll` event in the same
 * frame (see PortfolioApp). Our own scroll listeners don't need that extra event: they still
 * get the browser's real scroll event, so they skip the synthetic one to avoid doing their
 * layout reads twice per frame.
 */
const LENIS_SYNC = '__lenisSync'

export function createLenisSyncEvent(): Event {
  const event = new Event('scroll')
  ;(event as any)[LENIS_SYNC] = true
  return event
}

export function isLenisSyncEvent(event: Event | undefined): boolean {
  return !!event && (event as any)[LENIS_SYNC] === true
}
