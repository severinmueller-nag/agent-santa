import type { RouteStop } from './routeSource'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Formats UTC milliseconds as e.g. `24 Dec 10:00 UTC`, independent of the browser time zone. */
export function formatArrivalUtc(at: number): string {
  const date = new Date(at)
  const hours = String(date.getUTCHours()).padStart(2, '0')
  const minutes = String(date.getUTCMinutes()).padStart(2, '0')
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${hours}:${minutes} UTC`
}

export type StopRole = 'start' | 'stop' | 'end'

export type LabeledStop = RouteStop & { role: StopRole; label: string }

/** Labels stops in travel order: `Start`, then 1, 2, 3, …, then `End`. */
export function labelStops(stops: readonly RouteStop[]): LabeledStop[] {
  const last = stops.length - 1
  return stops.map((stop, index) => {
    if (index === 0) return { ...stop, role: 'start', label: 'Start' }
    if (index === last) return { ...stop, role: 'end', label: 'End' }
    return { ...stop, role: 'stop', label: String(index) }
  })
}
