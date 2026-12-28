const LOCAL_HOSTS = ['localhost', '127.0.0.1']

/**
 * Tests truncate tables and local development writes to them, so neither may
 * ever reach a remote database.
 */
export const getLocalDatabaseUrl = (name: string, url: string | undefined) => {
  if (!url) {
    throw new Error(`${name} is not set.`)
  }

  const { hostname, searchParams } = new URL(url)
  // pg lets a "host" query parameter override the host in the URL.
  if (!LOCAL_HOSTS.includes(hostname) || searchParams.has('host')) {
    throw new Error(`${name} must point to a local database.`)
  }

  return url
}
