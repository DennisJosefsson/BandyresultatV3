import { env } from 'cloudflare:workers'

// The module above only exists in a Worker, so tests mock this file.
export const { LOGOS, IMAGES } = env
