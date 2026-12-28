import { describe, expect, test } from 'vitest'
import { matchesSearch } from './matchesSearch'

describe('matchesSearch', () => {
  test('finds text in any of the values, whatever the case', () => {
    expect(matchesSearch('ÅBY', ['Tjureda', 'Åby/Tjureda IF'])).toBe(true)
    expect(matchesSearch('aby', ['Åby/Tjureda IF'])).toBe(false)
  })

  test('ignores spaces around the text', () => {
    expect(matchesSearch(' edsbyn ', ['Edsbyns IF'])).toBe(true)
  })

  test('matches everything when the text is empty', () => {
    expect(matchesSearch('  ', ['Edsbyns IF'])).toBe(true)
  })

  test('skips missing values', () => {
    expect(matchesSearch('gävle', [null, undefined, 'Gävle'])).toBe(true)
    expect(matchesSearch('gävle', [null, undefined])).toBe(false)
  })
})
