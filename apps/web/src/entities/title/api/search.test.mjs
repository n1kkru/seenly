import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isPublicTitle, rankedPage } from './search.ts'

test('popular titles move across pages without losing exact matches or repeating titles', async () => {
  const movie = { media_type: 'movie', id: 1, title: 'Звездные каникулы' }
  const show = { media_type: 'tv', id: 1, name: 'Звёздные врата', vote_count: 1900 }
  const film = { media_type: 'movie', id: 2, title: 'Звёздные войны', vote_count: 23000 }
  const load = async page => ({ results: page === 1 ? [movie, show] : [film, movie], pages: 2 })
  assert.deepEqual(await rankedPage('Звездные', 1, load), { results: [film, show], pages: 2 })
  assert.deepEqual(await rankedPage('Звездные', 2, load), { results: [movie], pages: 2 })
  assert.equal((await rankedPage('звездные ВРАТА', 1, load)).results[0], show)
})

test('adult flags and explicit parody names are excluded even when localized', () => {
  assert.equal(isPublicTitle({ adult: true }), false)
  assert.equal(isPublicTitle({ title: 'Звездные войны: Порнопародия', adult: false }), false)
  assert.equal(isPublicTitle({ original_name: 'Star Wars: A XXX Parody' }), false)
  assert.equal(isPublicTitle({ title: 'Звёздные войны: Пародия' }), true)
})
