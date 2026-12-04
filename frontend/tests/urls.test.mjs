// Keyword URLs (src/config/urls.ts): every address that moved forwards to its new one, no old WordPress redirect ends on a moved
// address (that would be two hops), and no two pages share an address.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MOVED, PRODUCT_URL, productPath, productIdOf, verticalPath, verticalIdOf } from '../src/config/urls.ts'

const redirects = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).redirects.filter((r) => !r.has)

test('every moved address forwards to its keyword URL, with and without a trailing slash', () => {
  for (const [from, to] of MOVED) for (const src of [from, `${from}/`]) {
    const r = redirects.find((x) => x.source === src)
    assert.ok(r, `no redirect for ${src}`); assert.equal(r.destination, to); assert.equal(r.permanent, true)
  }
})

test('no redirect ends on an address that moved (one hop only)', () => {
  const old = new Set(MOVED.map(([f]) => f))
  assert.deepEqual(redirects.filter((r) => old.has(r.destination.split('#')[0])).map((r) => r.source), [])
})

test('addresses are unique and map back to their ids', () => {
  const urls = Object.values(PRODUCT_URL)
  assert.equal(new Set(urls).size, urls.length)
  assert.equal(productPath('et'), '/products/environmental-test-chambers')
  assert.equal(productIdOf('environmental-test-chambers'), 'et'); assert.equal(productIdOf('et'), 'et')
  assert.equal(verticalIdOf(verticalPath('testing').split('/').pop()), 'testing')
})
