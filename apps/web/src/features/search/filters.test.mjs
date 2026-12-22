import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFilters, searchQuery } from './filters.ts'

test('search state survives nested title links with Cyrillic and special characters', () => {
  const params = { q: 'Шерлок + Holmes & Co?', year: '2010', type: 'tv', page: '2' }
  const query = new URLSearchParams(searchQuery(readFilters(params)))
  const title = new URLSearchParams({ from: query.toString() })
  const restored = Object.fromEntries(new URLSearchParams(title.get('from')))
  assert.deepEqual(searchQuery(readFilters(restored)), params)
})

test('filters reject duplicate parameters, omit defaults and bound page numbers', () => {
  assert.deepEqual(searchQuery(readFilters({ type: 'other', q: ['one', 'two'], year: '201', page: '-2' })), {})
  assert.deepEqual(searchQuery(readFilters({ q: '   ', page: '1', type: 'all' })), {})
  assert.equal(readFilters({ page: '999' }).page, 500)
  assert.equal(readFilters({ q: 'x'.repeat(220) }).q.length, 200)
})
