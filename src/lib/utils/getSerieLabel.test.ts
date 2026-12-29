import { expect, test } from 'vitest'
import { getSerieLabel } from './getSerieLabel'

test('gives mix games a label that visitors understand', () => {
  expect(getSerieLabel('Mix')).toBe('Kombinerad norr/söder')
})

test('keeps the name of other series', () => {
  expect(getSerieLabel('Allsvenskan Norra')).toBe('Allsvenskan Norra')
})
