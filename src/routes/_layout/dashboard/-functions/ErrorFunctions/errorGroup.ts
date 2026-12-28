import { sql } from 'drizzle-orm'
import { errors } from '@/db/schema'

/**
 * What an error is grouped by: its message without the parts that differ each
 * time. Browsers word a failed file load differently and name the file, and
 * failed queries end with their parameters. Older rows can end with
 * "och Ingen cause".
 */
export const errorGroup = sql<string>`case
  when ${errors.message} ~* 'dynamically imported module|importing a module script failed'
    then 'Kunde inte ladda en JavaScript-fil'
  else coalesce(
    regexp_replace(regexp_replace(${errors.message}, '\\nparams:.*$', ''), ' och Ingen cause$', ''),
    'Inget meddelande'
  )
end`

/** Older rows have no createdAt, and their date is in several formats. */
export const getLoggedAt = ({
  createdAt,
  date,
}: {
  createdAt: string | null
  date: string | null
}) => {
  const loggedAt = new Date(createdAt ?? date ?? '')

  return Number.isNaN(loggedAt.getTime()) ? null : loggedAt.toISOString()
}
