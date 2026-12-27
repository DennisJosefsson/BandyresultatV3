/**
 * Today's date in Sweden as YYYY-MM-DD, whatever time zone the server or
 * browser uses. Call it when the date is needed, not when a module loads.
 */
export const getToday = () =>
  new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Europe/Stockholm',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
