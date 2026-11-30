"use client"

import { useEffect, useState } from "react"

/**
 * How many groups are in the directory, live from /api/communities, for copy that
 * states the count. The homepage hard-coded "Twenty-five" and "two dozen" while the
 * directory grew to thirty; reading it means the number can't drift again.
 *
 * `fallback` shows until the read lands (and if it fails): set it to the current
 * count, so the first paint is already right.
 */
export function useGroupCount(fallback: number): number {
  const [count, setCount] = useState(fallback)
  useEffect(() => {
    let live = true
    fetch("/api/communities")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.communities ?? d
        if (live && Array.isArray(list) && list.length > 0) setCount(list.length)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return count
}
