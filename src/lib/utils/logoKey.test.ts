import { expect, test } from 'vitest'
import { logoKey } from './logoKey'

test('names a logo by size and id', () => {
  expect(logoKey({ logoId: 1, size: 32, dark: false })).toBe('32/1_32x32.png')
})

test('marks the dark version', () => {
  expect(logoKey({ logoId: 1, size: 32, dark: true })).toBe('32/1_dark_32x32.png')
})
