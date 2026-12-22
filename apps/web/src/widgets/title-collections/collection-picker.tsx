'use client'

import { useTranslations } from 'next-intl'
import { useActionState, useId, useRef, useState } from 'react'
import type { Kind } from '@/entities/title/api/tmdb'
import { changeCollection } from '@/features/library/collections'
import { Button } from '@/shared/ui/button/button'

type Props = {
  kind: Kind
  tmdbId: number
  lists: { id: string; name: string; included: boolean }[]
}

export function CollectionPicker({ kind, tmdbId, lists }: Props) {
  const t = useTranslations('collections')
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const [selected, setSelected] = useState('')
  const [error, submit, pending] = useActionState(async (_: boolean, form: FormData) => {
    const result = await changeCollection('', form)
    if (result === 'done') dialog.current?.close()
    return result !== 'done'
  }, false)

  return <>
    <Button variant="outline" onClick={() => {
      setSelected(lists.find(list => !list.included)?.id ?? '')
      dialog.current?.showModal()
    }}>{t('picker')}</Button>
    <dialog ref={dialog} className="collection-picker" aria-labelledby={heading}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <form className="collection-picker__form" action={submit}>
        <input type="hidden" name="action" value="add" />
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="tmdbId" value={tmdbId} />
        <h3 id={heading} className="collection-picker__heading">{t('picker')}</h3>
        <div className="collection-picker__options">
          {lists.map(list => <label key={list.id} className="collection-picker__option">
            <input type="radio" name="collection" value={list.id} checked={selected === list.id}
              onChange={() => setSelected(list.id)} disabled={list.included} />
            <span>{list.name}</span>
            {list.included && <small>{t('included')}</small>}
          </label>)}
          <label className="collection-picker__option">
            <input type="radio" name="collection" value="" checked={!selected} onChange={() => setSelected('')} />
            {t('create')}
          </label>
          {!selected && <input className="collection-picker__name" name="name" required maxLength={80}
            pattern=".*\S.*" placeholder={t('name')} aria-label={t('name')} />}
        </div>
        {error && <p role="alert">{t('error')}</p>}
        <div className="collection-picker__actions">
          <Button variant="outline" onClick={() => dialog.current?.close()}>{t('cancel')}</Button>
          <Button type="submit" disabled={pending}>{t('add')}</Button>
        </div>
      </form>
    </dialog>
  </>
}
