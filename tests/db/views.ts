/** Views that other materialized views read from. Refresh these first. */
const BASE_VIEWS = ['mv_series_games', 'mv_series_tables_v2', 'mv_team_game_display']

export const inRefreshOrder = (views: Array<string>) => [
  ...BASE_VIEWS.filter((view) => views.includes(view)),
  ...views.filter((view) => !BASE_VIEWS.includes(view)),
]
