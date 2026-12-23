'use client'

import { useEffect, useId, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { CataloguePoster } from '@/entities/title/ui/catalogue-poster'
import { CollectionFields } from '@/features/library/collection-fields'
import { Link } from '@/shared/i18n/navigation'
import { Button } from '@/shared/ui/button/button'
import type { Collection } from '@/features/library/collection'
import { Slider } from '@/shared/ui/slider/slider'
import { useTitleDrag } from '../model/use-title-drag'
import { useCollection } from '../model/use-collection'
import './collection-details.scss'

export function CollectionDetails({ list, onClose }: { list: Collection; onClose: () => void }) {
  const t = useTranslations('collections')
  const status = useTranslations('lists')
  const catalogue = useTranslations('catalogue')
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const { move, change, pending, failed, editing, setEditing, suggestions, isLoading } = useCollection(list)
  const drag = useTitleDrag(move)
  useEffect(() => { dialog.current?.showModal() }, [])
  const action = list.mine ? (list.published ? 'hide' : 'publish') : (list.saved ? 'unsave' : 'save')

  return <dialog ref={dialog} className="collection-details" aria-labelledby={heading} onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
    <div className="collection-details__content">
      <header className="collection-details__header">
        <h2 id={heading}>{list.name}</h2>
        <button type="button" className="collection-details__icon" aria-label={t('close')}
          onClick={() => dialog.current?.close()}>×</button>
      </header>
      <small>{[list.author && '@' + list.author, t(list.published ? 'public' : 'private'),
        t('count', { count: list.titles.length })].filter(Boolean).join(' · ')}</small>
      {editing ? <form onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        change('edit', { name: String(data.get('name')), description: String(data.get('description')) })
      }}>
        <CollectionFields name={list.name} description={list.description} />
        <div className="collection-details__actions">
          <Button type="submit" disabled={pending}>{t('apply')}</Button>
          <Button variant="outline" disabled={pending} onClick={() => setEditing(false)}>{t('cancel')}</Button>
        </div>
      </form> : <>
        {list.description && <p className="collection-details__description">{list.description}</p>}
        <div className="collection-details__actions">
          {list.signedIn ? <Button disabled={pending} onClick={() => change(action)}>{t(action)}</Button>
            : <Link href="/login">{t('login')}</Link>}
          {list.mine && <Button variant="outline" disabled={pending} onClick={() => setEditing(true)}>{t('edit')}</Button>}
        </div>
      </>}
      {failed && <p role="alert">{t('error')}</p>}
      <ul className="collection-details__titles">
        {list.titles.map((title, index) => <li className="collection-details__row" key={title.id}>
          {list.mine && list.titles.length > 1 && <button type="button" className="collection-details__handle"
            aria-label={t('move', { name: title.name })} title={t('move', { name: title.name })}
            aria-disabled={pending} {...(pending ? {} : drag(index))}>⠿</button>}
          <CataloguePoster path={title.posterPath} />
          <div className="collection-details__name">
            {title.tmdbId ? <Link href={'/title/' + title.kind + '/' + title.tmdbId}
              onClick={() => dialog.current?.close()}>{title.name}</Link> : title.name}
            <small>{[catalogue(title.kind), title.year].filter(Boolean).join(' · ')}</small>
          </div>
          {list.signedIn && <span className="collection-details__status" data-active={!!title.status}>
            {title.status ? status(title.status) : t('noStatus')}
          </span>}
          {list.mine && <button className="collection-details__icon" type="button" disabled={pending}
            aria-label={t('removeTitle', { name: title.name })} onClick={() => change('remove', { title: title.id })}>×</button>}
        </li>)}
      </ul>
      {list.mine && <Link href="/search">{t('find')} →</Link>}
      {list.mine && list.titles.length > 0 && <section className="collection-details__similar">
        <Slider title={t('similar')}>
          {isLoading && [1, 2, 3, 4, 5].map(key => <li className="collection-details__art skeleton" key={key} />)}
          {suggestions.map(item => <li key={item.kind + item.id}><button data-slider-drag="" type="button" disabled={pending}
            className="collection-details__suggestion" aria-label={t('addTitle', { name: item.name })}
            onClick={() => change('add', { kind: item.kind, tmdbId: String(item.id) })}>
            <span className="collection-details__art">
              <CataloguePoster path={item.poster} />
              {item.score != null && <span className="collection-details__score">★ {item.score.toFixed(1)}</span>}
              <span className="collection-details__plus" aria-hidden="true">+</span>
            </span>
            <strong>{item.name}</strong>
            <small>{[catalogue(item.kind), item.year].filter(Boolean).join(' · ')}</small>
          </button></li>)}
        </Slider>
        {!isLoading && !suggestions.length && <p>{t('noSimilar')}</p>}
      </section>}
    </div>
  </dialog>
}
