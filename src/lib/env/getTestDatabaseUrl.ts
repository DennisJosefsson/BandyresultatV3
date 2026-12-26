const LOCAL_HOSTS = ['localhost', '127.0.0.1']

/** Tests truncate tables, so they must never reach a remote database. */
export const getTestDatabaseUrl = (url: string | undefined) => {
  if (!url) {
    throw new Error('DB_TEST_URL is not set.')
  }

  const { hostname, searchParams } = new URL(url)
  // pg lets a "host" query parameter override the host in the URL.
  if (!LOCAL_HOSTS.includes(hostname) || searchParams.has('host')) {
    throw new Error('DB_TEST_URL must point to a local database.')
  }

  return url
}
