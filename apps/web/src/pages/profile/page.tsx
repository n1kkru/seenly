import { getTranslations, setRequestLocale } from 'next-intl/server'

import { prisma } from '@seenly/db'
import { auth, signOut, testPasswordEnabled } from '@/features/auth/server'
import { ChangePasswordForm, ProfileFields, ProfileLanguageLinks } from '@/features/auth/profile-settings'
import { Link } from '@/shared/i18n/navigation'
import { ThemeToggle } from '@/shared/theme/theme-toggle'
import { Button } from '@/shared/ui/button/button'
import { Text } from '@/shared/ui/text/text'
import { Title } from '@/shared/ui/title/title'

import './profile.scss'

export default async function MePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('profile')
  const session = await auth()
  const account = await getTranslations('account')
  const nav = await getTranslations('settings')
  const user = session?.user?.id ? await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, username: true, email: true, password: { select: { userId: true } } },
  }) : null

  return (
    <div className='account-page'>
      <header className='account-page__header'>
        <div>
          <Title tag='h1'>{t('title')}</Title>
          {user?.name && <Text>{user.name}</Text>}
          {user?.email && <Text color='secondary'>{user.email}</Text>}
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
        </div>
      </header>
      {user && <section className='account-page__section'>
        <Title tag='h2'>{nav('account')}</Title>
        <ProfileFields name={user.name ?? ''} username={user.username ?? ''} />
      </section>}
      <section className='account-page__section'>
        <Title tag='h2'>{nav('appearance')}</Title>
        <ThemeToggle label={nav('theme')} />
        <div className='account-page__language'>
          <Text tag='span'>{nav('language')}</Text>
          <ProfileLanguageLinks />
        </div>
      </section>
      {user && <section className='account-page__section'>
        <Title tag='h2'>{nav('security')}</Title>
        {testPasswordEnabled && user.password ? <ChangePasswordForm /> : <Text size='14' color='secondary'>{nav('passwordManaged')}</Text>}
      </section>}
      <Text size='14' color='secondary'>{nav('privacy')}</Text>
    </div>
  )
}
