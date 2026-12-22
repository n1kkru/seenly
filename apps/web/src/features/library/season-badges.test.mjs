import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seasonBadges } from './season-badges.ts'

test('season badges count distinct episodes per season, including specials and saved scores', () => {
  const seasons = [0, 1, 2, 3].map(season_number => ({ season_number, episode_count: 2 }))
  const watch = (seasonNumber, episodeNumber) => ({ seasonNumber, episodeNumber })
  const watches = [watch(0, 1), watch(0, 4), watch(1, 1), watch(1, 1), watch(2, 2)]
  const badges = seasonBadges(seasons, watches, [{ seasonNumber: 2, rating: 9 }])
  assert.deepEqual(badges.map(item => item.complete), [true, false, false, false])
  assert.equal(badges[2].score, 9)
  assert.equal(badges[0].score, undefined)
})
