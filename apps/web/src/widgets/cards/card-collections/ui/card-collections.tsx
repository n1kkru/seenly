'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { CardImage } from '@/shared/ui/skeleton/card-image'
import type { Collection } from '@/features/library/collection'
import { previewTitles } from '../model/card-collections'
import { CollectionDetails } from '@/widgets/collection-details'
import './card-collections.scss'

export function CardCollections(list: Collection) {
  const t = useTranslations('collections')
  const [open, setOpen] = useState(false)
  const { visible, remaining } = previewTitles(list.titles)
  const last = visible.length + Number(remaining > 0) - 1
  return <article className="card-collections">
    <button className="card-collections__trigger" type="button" aria-haspopup="dialog"
      onClick={() => setOpen(true)} data-spread={last > 0}>
      <span className="card-collections__copy">
        <span className="card-collections__heading">
          <strong>{list.name}</strong>
          <span className="card-collections__count">{list.titles.length}</span>
        </span>
        <span className="card-collections__description">
          {list.description || list.titles.slice(0, 4).map(title => title.name).join(' · ') || t('find')}
        </span>
      </span>
      <span className="card-collections__body">
        {visible.map((title, index) => <span className="card-collections__poster" key={title.id}
          style={{ '--index': last - index } as React.CSSProperties}>
          <CardImage src={'https://image.tmdb.org/t/p/w185' + title.posterPath}
            width={92} height={138} alt="" unoptimized />
        </span>)}
        {remaining > 0 && <span className="card-collections__poster card-collections__poster_more"
          title={t('more', { count: remaining })}>•••</span>}
      </span>
    </button>
    {open && <CollectionDetails list={list} onClose={() => setOpen(false)} />}
  </article>
}
