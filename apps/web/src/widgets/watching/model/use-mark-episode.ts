import { useTrackerChange } from '@/features/library/tracker'

export function useMarkEpisode(id: number, season: number, episode: number) {
  const { pending, failed, save } = useTrackerChange({ kind: 'tv', id }, '/title/tv/' + id)
  const mark = () => save({ action: 'episode', season, episode, state: 'seen' })
  return { pending, failed, mark }
}
