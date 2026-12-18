import './home.scss'

import { getTranslations, setRequestLocale } from 'next-intl/server'

import { auth } from '@/features/auth/server'
import { Button } from '@/shared/ui/button/button'
import { Text } from '@/shared/ui/text/text'
import { Title } from '@/shared/ui/title/title'
import { Watching } from '@/widgets/watching/watching'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('home')
  const account = await getTranslations('account')
  const session = await auth()

  return (
    <div className='home-page'>
      {session?.user?.id && (
        <Watching
          userId={session.user.id}
          locale={locale}
        />
      )}
      <Title tag='h1'>{t('headline')}</Title>
      <Text
        className='max-w-xl'
        color='secondary'
      >
        {t('lead')}
      </Text>
      <div className='flex flex-wrap gap-3'>
        <Button
          href='/search'
          variant='outline'
        >
          <Text tag='span'>{t('ctaSearch')}</Text>
        </Button>
        <Button href={session?.user ? '/me' : '/login'}>
          <Text tag='span'>{session?.user ? account('myAccount') : account('entry')}</Text>
        </Button>
      </div>
    </div>
  )
}
