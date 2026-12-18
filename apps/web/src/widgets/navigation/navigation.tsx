'use client'

import clsx from 'clsx'
import { useTranslations } from 'next-intl'

import { Link, usePathname } from '@/shared/i18n/navigation'

import './navigation.scss'

import { navigationIcons } from '@assets/icons/navigation-icons'

import { Text } from '@/shared/ui/text/text'
import { Title } from '@/shared/ui/title/title'

const items = [
  { href: '/', key: 'home' as const },
  { href: '/search', key: 'search' as const },
  { href: '/library', key: 'library' as const },
  { href: '/me', key: 'profile' as const },
]

export function Navigation({ variant, signedIn }: { signedIn: boolean; variant: 'sidebar' | 'bottom' }) {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const sidebar = variant === 'sidebar'
  const links = items.map(({ href: path, key }) => {
    const guest = key === 'profile' && !signedIn
    const href = guest ? '/login' : path
    const active = pathname === href || (href !== '/' && pathname.startsWith(href + '/'))
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? 'page' : undefined}
        className={clsx('navigation__link', { active })}
      >
        <Text
          size={sidebar ? '20' : '14'}
          tag='span'
        >
          {t(guest ? 'login' : key)}
        </Text>
        <svg
          aria-hidden='true'
          viewBox='0 0 24 24'
          width={16}
          height={16}
          fill='none'
          stroke='currentColor'
          strokeWidth={2}
          strokeLinecap='round'
          strokeLinejoin='round'
          className='navigation__link-icon'
        >
          {navigationIcons[key]}
        </svg>
      </Link>
    )
  })

  if (sidebar) {
    return (
      <aside className='navigation_sidebar'>
        <Title tag="span" size="60">Seenly</Title>
        <nav className='mt-4 flex flex-col gap-1'>{links}</nav>
      </aside>
    )
  }
  return (
    <nav className='fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-black/10 bg-nav md:hidden dark:border-white/10'>
      {links}
    </nav>
  )
}
