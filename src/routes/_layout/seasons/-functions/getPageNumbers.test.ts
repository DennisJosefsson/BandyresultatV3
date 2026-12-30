import { expect, test } from 'vitest'
import { getPageNumbers } from './getPageNumbers'

test('shows every page when there are few', () => {
  expect(getPageNumbers(2, 5)).toEqual([1, 2, 3, 4, 5])
})

test('leaves out pages far from the current one', () => {
  expect(getPageNumbers(1, 11)).toEqual([1, 2, 3, 4, 5, null, 11])
  expect(getPageNumbers(4, 11)).toEqual([1, 2, 3, 4, 5, null, 11])
  expect(getPageNumbers(5, 11)).toEqual([1, null, 4, 5, 6, null, 11])
  expect(getPageNumbers(8, 11)).toEqual([1, null, 7, 8, 9, 10, 11])
  expect(getPageNumbers(11, 11)).toEqual([1, null, 7, 8, 9, 10, 11])
})
