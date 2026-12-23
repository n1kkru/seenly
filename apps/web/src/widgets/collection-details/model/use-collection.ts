import { useState, useTransition } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import { changeCollection } from '@/features/library/collections'
import type { Collection } from '@/features/library/collection'
import { loadRecommendations } from './recommendations'

export function useCollection(list: Collection) {
  const locale = useLocale()
  const [pending, start] = useTransition()
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState(false)
  const { data = [], isLoading } = useQuery({
    queryKey: ['collection-recommendations', list.id, locale, list.titles.slice(0, 3).map(title => title.id)],
    queryFn: () => loadRecommendations(list.id),
    enabled: list.mine && list.titles.length > 0,
    retry: false,
  })
  const suggestions = data.filter(item => !list.titles.some(title => title.kind === item.kind && title.tmdbId === item.id))

  function change(action: 'reorder' | 'add' | 'remove' | 'publish' | 'hide' | 'save' | 'unsave' | 'edit', fields: Record<string, string> = {}) {
    const form = new FormData()
    form.set('action', action)
    form.set('collection', list.id)
    for (const [key, value] of Object.entries(fields)) form.set(key, value)
    setFailed(false)
    start(async () => {
      const result = await changeCollection('', form).catch(() => 'error')
      setFailed(result !== 'done')
      if (result === 'done') setEditing(false)
    })
  }
  function move(from: number, to: number) {
    if (pending || !list.mine || from === to || to < 0 || to >= list.titles.length) return
    const order = list.titles.map(title => title.id)
    order.splice(to, 0, ...order.splice(from, 1))
    change('reorder', { order: JSON.stringify(order) })
  }

  return { move, change, pending, failed, editing, setEditing, suggestions, isLoading }
}
