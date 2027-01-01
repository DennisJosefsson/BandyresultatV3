import handler from '@tanstack/react-start/server-entry'
import { MAP_TILES_PATH } from './lib/utils/mapTilesPath'
import { runWithRequestPool } from './db/requestPool'

type Env = {
  HYPERDRIVE: { connectionString: string }
}

const TEST_HOST = 'dev.bandyresultat.se'

export default {
  async fetch(request: Request, env: Env) {
    const { hostname, pathname } = new URL(request.url)
    // Only there to be logged.
    if (pathname === MAP_TILES_PATH) return new Response(null, { status: 204 })

    const response = await runWithRequestPool(env.HYPERDRIVE.connectionString, () =>
      handler.fetch(request),
    )
    if (hostname !== TEST_HOST) return response

    // Keep the test site out of search engines.
    const testResponse = new Response(response.body, response)
    testResponse.headers.set('X-Robots-Tag', 'noindex')
    return testResponse
  },
}
