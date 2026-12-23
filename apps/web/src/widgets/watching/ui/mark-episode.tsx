'use client'

import { useTranslations } from 'next-intl'
import { useMarkEpisode } from '../model/use-mark-episode'
import { ButtonIcon } from '@/shared/ui/button-icon/button-icon'

type Props = { id: number; name: string; season: number; episode: number }

export function MarkEpisode({ id, name, season, episode }: Props) {
  const t = useTranslations('lists')
  const { pending, failed, mark } = useMarkEpisode(id, season, episode)
  const label = t('episodeLabel', { season, episode })

  return <>
    <ButtonIcon
      icon='check'
      className='card-watching__mark'
      disabled={pending}
      title={t('seen')}
      aria-label={t('seen') + ' · ' + name + ' · ' + label}
      onClick={mark}
    />
    {failed && <span className='card-watching__error' role='alert'>{t('error')}</span>}
  </>
}
