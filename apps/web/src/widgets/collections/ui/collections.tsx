import { getLocale, getTranslations } from 'next-intl/server'

import type { ReactNode } from 'react'

import { Link } from '@/shared/i18n/navigation'
import { Title } from '@/shared/ui/title/title'
import { CardCollections } from '@/widgets/cards/card-collections'

import { type CollectionScope, loadCollections } from '../model/load-collections'

import { CollectionForm } from './collection-form'

import './collections.scss'

export async function Collections({
  userId,
  library = false,
  target,
  children,
  className,
}: CollectionScope & { className?: string; children?: ReactNode }) {
  const t = await getTranslations('collections')
  const collections = await loadCollections({ userId, library, target }, await getLocale())
  return (
    <section className={className ? 'collections ' + className : 'collections'}>
      {children ?? (
        <header className="collections__header">
          <Title>{t('heading')}</Title>
          {userId ? <CollectionForm /> : <Link href='/login'>{t('login')}</Link>}
        </header>
      )}
      {!collections.length && <p>{t(target ? 'emptyTitle' : 'empty')}</p>}
      <div className='collections__items'>
        {collections.map(list => <CardCollections key={list.id} {...list} />)}
      </div>
      {!target && !library && userId && <Link href='/library?list=collections'>{t('all')} →</Link>}
    </section>
  )
}
