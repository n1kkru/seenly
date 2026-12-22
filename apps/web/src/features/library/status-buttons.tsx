'use client'

import { MOVIE_STATUSES, TV_STATUSES, type UserTitleStatus } from '@seenly/shared'
import { useTranslations } from 'next-intl'

import { useState } from 'react'

import type { Kind } from '@/entities/title/api/tmdb'
import { useRouter } from '@/shared/i18n/navigation'
import { Button } from '@/shared/ui/button/button'

import { useTrackerChange } from './tracker'

import './status-buttons.scss'

export type Membership = UserTitleStatus | null

type Props = {
  id: number
  kind: Kind
  status: Membership
  signedIn: boolean
}

export function StatusButtons({ id, kind, status, signedIn }: Props) {
  const t = useTranslations('lists')
  const router = useRouter()
  const [selected, setSelected] = useState<Membership>(null)
  const { pending, failed, save } = useTrackerChange({ kind, id })
  const options = kind === 'tv' ? TV_STATUSES : MOVIE_STATUSES

  function choose(value: Membership) {
    if (!signedIn) return router.push('/login')
    setSelected(value)
    save({ action: 'status', status: value === status ? null : value })
  }

  return (
    <div
      role='group'
      aria-label={t('status')}
      className='list-actions'
      aria-busy={pending}
    >
      {options.map(value => {
        const active = status === value
        const label = t(value)
        return (
          <Button
            variant='custom'
            type='button'
            key={value}
            aria-pressed={active}
            aria-busy={pending && selected === value}
            disabled={pending}
            aria-label={label}
            title={active ? t('remove') : label}
            onClick={() => choose(value)}
          >
            {(value === 'WATCHED' || value === 'WANT') && (
              <svg
                viewBox='0 0 24 24'
                aria-hidden='true'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              >
                {value === 'WATCHED' ? (
                  <path d='m4 12 5 5L20 6' />
                ) : (
                  <path
                    d='M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z'
                    fill={active ? 'currentColor' : 'none'}
                  />
                )}
              </svg>
            )}
            <span>{label}</span>
          </Button>
        )
      })}
      {failed && <span role='alert'>{t('error')}</span>}
    </div>
  )
}
