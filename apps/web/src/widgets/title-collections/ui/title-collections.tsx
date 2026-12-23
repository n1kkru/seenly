import { getTranslations } from 'next-intl/server'
import type { Kind } from '@/entities/title/api/tmdb'
import { loadPicker } from '../model/load-picker'
import { Button } from '@/shared/ui/button/button'
import { Title } from '@/shared/ui/title/title'
import { Collections } from '@/widgets/collections'
import { CollectionPicker } from './collection-picker'
import './title-collections.scss'

export async function TitleCollections({ kind, tmdbId }: { kind: Kind; tmdbId: number }) {
  const t = await getTranslations('collections')
  const { userId, lists } = await loadPicker(kind, tmdbId)
  return <Collections className="title-collections" userId={userId} target={{ kind, tmdbId }}>
    <header className="title-collections__header">
      <Title>{t('heading')}</Title>
      {userId ? <CollectionPicker kind={kind} tmdbId={tmdbId}
        lists={lists} />
        : <Button href="/login" variant="outline">{t('picker')}</Button>}
    </header>
  </Collections>
}
