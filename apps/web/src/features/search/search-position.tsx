'use client'

import { type ReactNode, useLayoutEffect } from 'react'

export function SearchPosition({ children, query }: { children: ReactNode; query: string }) {
  useLayoutEffect(() => {
    try {
      const key = 'seenly:search:' + query
      const position = sessionStorage.getItem(key)
      if (position === null) return
      sessionStorage.removeItem(key)
      window.scrollTo({ top: Number(position), behavior: 'instant' })
    } catch { /* Storage can be disabled. */ }
  }, [query])

  return <div onClickCapture={event => {
    if (!(event.target as Element).closest('a') || event.metaKey || event.ctrlKey || event.shiftKey) return
    try {
      sessionStorage.setItem('seenly:search:' + query, String(window.scrollY))
    } catch { /* Browser history still restores ordinary back navigation. */ }
  }}>{children}</div>
}
