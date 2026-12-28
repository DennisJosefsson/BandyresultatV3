// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { getModuleLoadErrorStatus, handleModuleLoadErrors } from './moduleLoadErrors'

const reload = vi.fn()
let stop = () => {}

/** Loads the page, with a new listener but the same session storage. */
function loadPage(release: string) {
  stop()
  stop = handleModuleLoadErrors(release, reload)
}

/** Does what Vite does when an import fails. */
function failImport(message = 'Importing a module script failed.') {
  const payload = new Error(message)
  const event = Object.assign(new Event('vite:preloadError', { cancelable: true }), { payload })
  window.dispatchEvent(event)
  return { error: payload, event }
}

const HOUR = 60 * 60 * 1000

beforeEach(() => {
  vi.useFakeTimers()
  sessionStorage.clear()
  reload.mockClear()
})

afterEach(() => {
  stop()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

test('reloads the page once when several files fail', () => {
  loadPage('release-1')
  const first = failImport()
  const second = failImport('Unable to preload CSS for /assets/map.css')

  expect(reload).toHaveBeenCalledTimes(1)
  expect(getModuleLoadErrorStatus(first.error)).toBe('reloading')
  expect(getModuleLoadErrorStatus(second.error)).toBe('reloading')
})

test('gives up when the same release fails after a reload', () => {
  loadPage('release-1')
  failImport()
  vi.advanceTimersByTime(HOUR)
  loadPage('release-1')
  const { error } = failImport('Another file')

  expect(reload).toHaveBeenCalledTimes(1)
  expect(getModuleLoadErrorStatus(error)).toBe('failed')
  // The router must not make a reload of its own.
  expect(sessionStorage.getItem('tanstack_router_reload:Another file')).toBe('1')
})

test('gives up when the new release fails right after the reload', () => {
  loadPage('release-1')
  failImport()
  loadPage('release-2')
  const { error } = failImport('Another file')

  expect(reload).toHaveBeenCalledTimes(1)
  expect(getModuleLoadErrorStatus(error)).toBe('failed')
})

test('reloads again when a later release fails with the same message', () => {
  loadPage('release-1')
  failImport()
  vi.advanceTimersByTime(HOUR)
  loadPage('release-2')
  failImport()

  expect(reload).toHaveBeenCalledTimes(2)
})

test('does not loop when the server switches between two releases', () => {
  for (let i = 0; i < 5; i++) {
    loadPage('release-1')
    failImport()
    vi.advanceTimersByTime(HOUR)
    loadPage('release-2')
    failImport()
    vi.advanceTimersByTime(HOUR)
  }

  expect(reload).toHaveBeenCalledTimes(2)
})

test('does not reload when the visitor is offline, and can still do it later', () => {
  const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  loadPage('release-1')
  const { error } = failImport()

  expect(reload).not.toHaveBeenCalled()
  expect(getModuleLoadErrorStatus(error)).toBe('failed')

  onLine.mockReturnValue(true)
  failImport()
  expect(reload).toHaveBeenCalledTimes(1)
})

test('does not reload when session storage is unavailable', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Blocked')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Blocked')
  })
  loadPage('release-1')
  const { error } = failImport()

  expect(reload).not.toHaveBeenCalled()
  expect(getModuleLoadErrorStatus(error)).toBe('failed')
})

test('lets the import fail, so that it never gives an undefined module', () => {
  loadPage('release-1')

  expect(failImport().event.defaultPrevented).toBe(false)
})

test('leaves other errors alone', () => {
  expect(getModuleLoadErrorStatus(new Error('Something else'))).toBeUndefined()
  expect(getModuleLoadErrorStatus(undefined)).toBeUndefined()
})
