import { getTranslations } from 'next-intl/server'
import { prisma } from '@seenly/db'
import type { Kind } from '@/entities/title/api/tmdb'
import { auth } from '@/features/auth/server'
import { Button } from '@/shared/ui/button/button'
import { Title } from '@/shared/ui/title/title'
import { CollectionItems } from '@/widgets/personal-lists/collections'
import { CollectionPicker } from './collection-picker'
import './title-collections.scss'

export async function TitleCollections({ kind, tmdbId }: { kind: Kind; tmdbId: number }) {
  const t = await getTranslations('collections')
  const userId = (await auth())?.user?.id
  const lists = userId ? await prisma.collection.findMany({
    where: { ownerId: userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true, name: true,
      titles: { where: { tmdbId, type: kind === 'tv' ? 'TV' : 'MOVIE' }, select: { id: true } },
    },
  }) : []

  return <section className="collections title-collections">
    <header className="title-collections__header">
      <Title>{t('heading')}</Title>
      {userId ? <CollectionPicker kind={kind} tmdbId={tmdbId}
        lists={lists.map(({ id, name, titles }) => ({ id, name, included: titles.length > 0 }))} />
        : <Button href="/login" variant="outline">{t('picker')}</Button>}
    </header>
    <CollectionItems userId={userId} target={{ kind, tmdbId }} />
  </section>
}
