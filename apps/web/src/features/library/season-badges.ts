type Season = { season_number: number; episode_count?: number }
type Watch = { seasonNumber: number; episodeNumber: number }
type Rating = { seasonNumber: number; rating: number }

export function seasonBadges(seasons: Season[], watches: Watch[], ratings: Rating[]) {
  const seen = new Map<number, Set<number>>()
  for (const { seasonNumber, episodeNumber } of watches) {
    if (!seen.has(seasonNumber)) seen.set(seasonNumber, new Set())
    seen.get(seasonNumber)!.add(episodeNumber)
  }
  const scores = new Map(ratings.map(row => [row.seasonNumber, row.rating]))
  return seasons.map(({ season_number: number, episode_count: total }) => ({
    score: scores.get(number),
    complete: Boolean(total && seen.get(number)?.size === total),
  }))
}
