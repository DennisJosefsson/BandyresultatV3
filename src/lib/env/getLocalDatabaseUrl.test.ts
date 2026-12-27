import { expect, test } from 'vitest'
import { getLocalDatabaseUrl } from './getLocalDatabaseUrl'

test.each([
  'postgresql://test:test@127.0.0.1:6666/test_1',
  'postgresql://test:test@localhost:6666/test_1',
])('accepts the local database %s', (url) => {
  expect(getLocalDatabaseUrl('DB_TEST_URL', url)).toBe(url)
})

test.each([
  'postgresql://user:pass@db.example.com:5432/app',
  'postgresql://user:pass@localhost.example.com:5432/app',
  'postgresql://user:pass@localhost/app?host=db.example.com',
])('rejects the remote database %s', (url) => {
  expect(() => getLocalDatabaseUrl('DB_TEST_URL', url)).toThrow('local database')
})

test('rejects a missing URL', () => {
  expect(() => getLocalDatabaseUrl('DB_TEST_URL', undefined)).toThrow('not set')
})
