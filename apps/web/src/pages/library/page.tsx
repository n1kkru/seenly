import { Suspense } from 'react'
import { CardSkeletons } from '@/widgets/cards/card-skeletons'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { auth } from '@/features/auth/server'
import { Link } from '@/shared/i18n/navigation'
import { Text } from '@/shared/ui/text/text'
import { Title } from '@/shared/ui/title/title'
import { PersonalLists } from '@/widgets/personal-lists/personal-lists'

export default async function LibraryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ list?: string | string[] }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('library')
  const account = await getTranslations('account')
  const session = await auth()
  const { list } = await searchParams

  return (
    <div className='grid gap-4'>
      <Title tag='h1'>{t('title')}</Title>
      {!session?.user && (
        <>
          <Text color='secondary'>{t('needAuth')}</Text>
          <Link
            href='/login'
            className='text-accent underline'
          >
            <Text tag='span'>{account('entry')}</Text>
          </Link>
        </>
      )}
      {session?.user && (
        <Suspense key={String(list)} fallback={<CardSkeletons variant={list === 'collections' ? 'collections' : 'grid'} />}>
          <PersonalLists userId={session.user.id} list={list} />
        </Suspense>
      )}
    </div>
  )
}
