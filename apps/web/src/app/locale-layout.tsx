import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { Inter } from 'next/font/google'
import { notFound } from 'next/navigation'

import { Providers } from '@/app/providers'
import { auth } from '@/features/auth/server'
import { routing } from '@/shared/i18n/routing'
import { PageLayout } from '@/shared/layouts/page-layout'
import { Navigation } from '@/widgets/navigation/navigation'

import '@/shared/styles/globals.css'
import '@/shared/styles/globals.scss'

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-sans-loaded',
})

export const metadata: Metadata = {
  title: 'Seenly',
  description: 'Трекер просмотренных фильмов и сериалов',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Seenly',
    statusBarStyle: 'default',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f6f4' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0c0c' },
  ],
}

export function generateStaticParams() {
  return routing.locales.map(locale => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!routing.locales.includes(locale as 'ru' | 'en')) {
    notFound()
  }
  setRequestLocale(locale)
  const [messages, session] = await Promise.all([getMessages(), auth()])
  const signedIn = Boolean(session?.user)

  return (
    <html
      lang={locale}
      className={`${inter.variable} h-full`}
      suppressHydrationWarning
    >
      <body className='font-sans antialiased'>
        <Providers>
          <NextIntlClientProvider messages={messages}>
            <PageLayout
              sidebar={
                <Navigation
                  signedIn={signedIn}
                  variant='sidebar'
                />
              }
              bottomNav={
                <Navigation
                  signedIn={signedIn}
                  variant='bottom'
                />
              }
            >
              {children}
            </PageLayout>
          </NextIntlClientProvider>
        </Providers>
      </body>
    </html>
  )
}
