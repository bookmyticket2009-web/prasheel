import { useEffect, useState } from 'react'

/**
 * Scroll spy that watches a narrow band in the middle of the viewport.
 * Falls back gracefully for browsers without IntersectionObserver.
 */
export function useActiveSection(ids: string[], enabled = true): string {
  const [active, setActive] = useState(ids[0] ?? '')

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return

    const visible = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0)
        }
        let best = ''
        let bestRatio = 0
        visible.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            best = id
            bestRatio = ratio
          }
        })
        if (best) setActive(best)
      },
      { rootMargin: '-42% 0px -48% 0px', threshold: [0, 0.15, 0.4, 0.75, 1] },
    )

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element))

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [ids, enabled])

  return active
}
