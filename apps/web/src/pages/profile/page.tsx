import { getTranslations, setRequestLocale } from 'next-intl/server'

import { auth, signOut } from '@/features/auth/server'
import { Link } from '@/shared/i18n/navigation'
import { Button } from '@/shared/ui/button/button'
import { Text } from '@/shared/ui/text/text'
import { Title } from '@/shared/ui/title/title'
import { PersonalLists } from '@/widgets/personal-lists/personal-lists'

import './profile.scss'

export default async function MePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ list?: string | string[] }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('profile')
  const session = await auth()
  const account = await getTranslations('account')
  const nav = await getTranslations('settings')

  return (
    <div className='account-page'>
      <header className='account-page__header'>
        <div>
          <Title tag='h1'>{t('title')}</Title>
          {session?.user?.name && <Text>{session.user.name}</Text>}
          {session?.user?.email && <Text>{session.user.email}</Text>}
        </div>
        <div className='account-page__tools'>
          {session?.user ? (
            <form
              action={async () => {
                'use server'
                await signOut({ redirectTo: locale === 'en' ? '/en' : '/' })
              }}
            >
              <Button
                type='submit'
                variant='outline'
              >
                {account('signOut')}
              </Button>
            </form>
          ) : (
            <Link href='/login'>{account('entry')}</Link>
          )}
          <Link href='/settings'>{nav('title')}</Link>
        </div>
      </header>
      {session?.user && (
        <PersonalLists
          userId={session.user.id}
          path='/me'
          list={(await searchParams).list}
        />
      )}
    </div>
  )
}
