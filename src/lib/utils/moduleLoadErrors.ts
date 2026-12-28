/**
 * Recovers from JavaScript and CSS files that cannot be loaded.
 *
 * File names contain a hash, and a deploy removes the files of the previous
 * release. A tab that was opened before the deploy then asks for files that no
 * longer exist. Reloading the page gives it the new release.
 */

const RELEASES_KEY = 'reloadedReleases'
const TIME_KEY = 'reloadedAt'
const MIN_TIME_BETWEEN_RELOADS = 60_000

type ModuleLoadErrorStatus = 'reloading' | 'failed'

// The router passes on the same error object that Vite reports, so errors can
// be recognised without comparing messages, which differ between browsers.
const statuses = new WeakMap<object, ModuleLoadErrorStatus>()

export function getModuleLoadErrorStatus(error: unknown): ModuleLoadErrorStatus | undefined {
  return typeof error === 'object' && error !== null ? statuses.get(error) : undefined
}

/**
 * Remembers the reload and returns true, unless this tab has already reloaded
 * because of an error in the same release, or has only just reloaded. Then the
 * reload did not help. The first rule prevents loops, however slow. The second
 * covers a new release that fails as well.
 */
function claimReload(release: string): boolean {
  try {
    const reloadedAt = Number(sessionStorage.getItem(TIME_KEY))
    if (Date.now() - reloadedAt < MIN_TIME_BETWEEN_RELOADS) return false

    const stored = sessionStorage.getItem(RELEASES_KEY)
    const releases = stored ? stored.split(' ') : []
    if (releases.includes(release)) return false
    sessionStorage.setItem(RELEASES_KEY, [...releases, release].join(' '))
    sessionStorage.setItem(TIME_KEY, String(Date.now()))
    return true
  } catch {
    // Without storage there is no way to know if the page has been reloaded.
    return false
  }
}

/**
 * TanStack Router also reloads the page, once for each error message. Mark this
 * message as used, so that it does not reload again after we have given up.
 */
function preventRouterReload(message: string) {
  try {
    sessionStorage.setItem(`tanstack_router_reload:${message}`, '1')
  } catch {
    // Without storage the router fails in the same way, and does not reload.
  }
}

/**
 * @param release Identifies the running release. Must change when any file does.
 */
export function handleModuleLoadErrors(
  release: string,
  reload = () => window.location.reload(),
): () => void {
  let isReloading = false

  // Do not call `preventDefault`: the import would then give `undefined`
  // instead of failing, and the router would crash on that.
  const onPreloadError = ({ payload }: VitePreloadErrorEvent) => {
    if (!isReloading && navigator.onLine && claimReload(release)) {
      isReloading = true
      reload()
    }
    if (!isReloading) preventRouterReload(payload.message)
    statuses.set(payload, isReloading ? 'reloading' : 'failed')
  }

  window.addEventListener('vite:preloadError', onPreloadError)
  return () => window.removeEventListener('vite:preloadError', onPreloadError)
}
