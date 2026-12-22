'use client'

import { useTranslations } from 'next-intl'
import { useTrackerChange } from '@/features/library/tracker'
import { ButtonIcon } from '@/shared/ui/button-icon/button-icon'

type Props = { id: number; name: string; season: number; episode: number }

export function MarkEpisode({ id, name, season, episode }: Props) {
  const t = useTranslations('lists')
  const { pending, failed, save } = useTrackerChange({ kind: 'tv', id }, '/title/tv/' + id)
  const label = t('episodeLabel', { season, episode })

  return <>
    <ButtonIcon
      icon='check'
      className='card-watching__mark'
      disabled={pending}
      title={t('seen')}
      aria-label={t('seen') + ' · ' + name + ' · ' + label}
      onClick={() => save({ action: 'episode', season, episode, state: 'seen' })}
    />
    {failed && <span className='card-watching__error' role='alert'>{t('error')}</span>}
  </>
}
