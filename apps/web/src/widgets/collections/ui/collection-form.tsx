'use client'

import { useTranslations } from 'next-intl'
import { CollectionFields } from '@/features/library/collection-fields'
import { useCollectionForm } from '../model/use-collection-form'
import { Button } from '@/shared/ui/button/button'

export function CollectionForm() {
  const t = useTranslations('collections')
  const { open, setOpen, result, submit, pending } = useCollectionForm()
  if (!open) return <Button variant="outline" onClick={() => setOpen(true)}>+ {t('create')}</Button>
  return <form className="collection-form" action={submit}>
    <input type="hidden" name="action" value="create" />
    <input type="hidden" name="collection" value="" />
    <CollectionFields />
    {result === 'error' && <p role="alert">{t('error')}</p>}
    <div className="collection-form__actions">
      <Button disabled={pending} variant="outline" onClick={() => setOpen(false)}>{t('cancel')}</Button>
      <Button disabled={pending} aria-busy={pending} type="submit">{t('create')}</Button>
    </div>
  </form>
}
