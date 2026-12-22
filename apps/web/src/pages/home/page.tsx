import './home.scss'

import { getTranslations, setRequestLocale } from 'next-intl/server'

import { Suspense } from 'react'

import { auth } from '@/features/auth/server'
import { Button } from '@/shared/ui/button/button'
import { Text } from '@/shared/ui/text/text'
import { Title } from '@/shared/ui/title/title'
import { HomeTrailers } from '@/widgets/home-trailers/home-trailers'
import { Collections } from '@/widgets/personal-lists/collections'
import { Premieres } from '@/widgets/premieres/premieres'
import { CardSkeletons } from '@/widgets/cards/card-skeletons'
import { Watching } from '@/widgets/watching/watching'

import { Releases } from './discovery'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('home')
  const userId = (await auth())?.user?.id
  const nav = await getTranslations('nav')

  return (
    <div className='home-page'>
      {userId ? (
        <>
          <h1 className='sr-only'>{nav('home')}</h1>
          <Suspense fallback={<CardSkeletons variant='watching' />}>
            <Watching
              userId={userId}
              locale={locale}
            />
            <Premieres
              userId={userId}
              locale={locale}
            />
          </Suspense>
        </>
      ) : (
        <section>
          <Title tag='h1'>{t('headline')}</Title>
          <Text
            className='max-w-xl'
            color='secondary'
          >
            {t('lead')}
          </Text>
          <div className='mt-4 flex flex-wrap gap-3'>
            <Button
              href='/search'
              variant='outline'
            >
              {t('ctaSearch')}
            </Button>
            <Button href='/login'>{nav('login')}</Button>
          </div>
        </section>
      )}
      <Suspense
        fallback={
          <section>
            <Title>{t('releases')}</Title>
            <CardSkeletons variant='releases' />
          </section>
        }
      >
        <Releases locale={locale} />
      </Suspense>
      <Suspense
        fallback={
          <section>
            <Title>{t('trailers')}</Title>
            <CardSkeletons variant='trailers' />
          </section>
        }
      >
        <HomeTrailers locale={locale} />
      </Suspense>
      <Suspense fallback={<CardSkeletons variant="collections" />}>
        <Collections userId={userId} />
      </Suspense>
    </div>
  )
}
