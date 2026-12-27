import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { getToday } from './getToday'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test.each([
  // Winter time is UTC+1, summer time UTC+2.
  ['2026-12-27T22:59:00Z', '2026-12-27'],
  ['2026-12-27T23:30:00Z', '2026-12-28'],
  ['2026-07-01T21:59:00Z', '2026-07-01'],
  ['2026-07-01T22:30:00Z', '2026-07-02'],
  ['2026-12-31T23:30:00Z', '2027-01-01'],
])('at %s it is %s in Sweden', (now, today) => {
  vi.setSystemTime(new Date(now))
  expect(getToday()).toBe(today)
})
