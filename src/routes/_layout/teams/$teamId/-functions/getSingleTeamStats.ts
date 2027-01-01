import { catchError } from '@/lib/middlewares/errors/catchError'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { db } from '@/db'
import type { TeamSeasonStats } from '@/lib/types/team'
import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import {
  preparedTeamRecordsAway,
  preparedTeamRecordsHome,
  preparedTeamStats,
  preparedTeamStreaks,
} from './preparedQueries/teamseason/preparedTeamSeasonStats'

type TablesResponse =
  | {
      status: 404
      message: string
    }
  | {
      status: 200
      stats: TeamSeasonStats
    }
  | undefined

export const getSingleTeamStats = createServerFn({
  method: 'GET',
})
  .validator(
    zd
      .number('Lag-id måste vara en siffra.')
      .int('Lag-id måste vara ett heltal.')
      .positive(
        'Lag-id får ej vara ett minustal eller noll.',
      ),
  )
  .middleware([errorMiddleware])
  .handler(
    async ({ data: teamId }): Promise<TablesResponse> => {
      try {
        const team = await db.query.teams.findFirst({
          columns: { teamId: true },
          where: (teams, { eq }) => eq(teams.teamId, teamId),
        })
        if (!team) {
          return {
            status: 404,
            message: 'Laget finns inte.',
          }
        }

        const [
          [homeStats],
          [awayStats],
          [teamStreaks],
          [teamStats],
        ] = await Promise.all([
          preparedTeamRecordsHome.execute({ teamId }),
          preparedTeamRecordsAway.execute({ teamId }),
          preparedTeamStreaks.execute({ teamId }),
          preparedTeamStats.execute({ teamId }),
        ])

        return {
          status: 200,
          stats: {
            homeRecords: homeStats,
            awayRecords: awayStats,
            ...teamStreaks,
            ...teamStats,
          },
        }
      } catch (error) {
        catchError(error)
      }
    },
  )
