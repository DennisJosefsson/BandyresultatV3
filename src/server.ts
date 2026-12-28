import handler from '@tanstack/react-start/server-entry'
import { runWithRequestPool } from './db/requestPool'

type Env = {
  HYPERDRIVE: { connectionString: string }
}

const TEST_HOST = 'dev.bandyresultat.se'

export default {
  async fetch(request: Request, env: Env) {
    const response = await runWithRequestPool(env.HYPERDRIVE.connectionString, () =>
      handler.fetch(request),
    )
    if (new URL(request.url).hostname !== TEST_HOST) return response

    // Keep the test site out of search engines.
    const testResponse = new Response(response.body, response)
    testResponse.headers.set('X-Robots-Tag', 'noindex')
    return testResponse
  },
}
