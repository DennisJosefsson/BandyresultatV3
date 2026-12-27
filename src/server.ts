import handler from '@tanstack/react-start/server-entry'
import { runWithRequestPool } from './db/requestPool'

type Env = {
  HYPERDRIVE: { connectionString: string }
}

export default {
  fetch(request: Request, env: Env) {
    return runWithRequestPool(env.HYPERDRIVE.connectionString, () => handler.fetch(request))
  },
}
