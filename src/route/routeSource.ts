import { OFFLINE_ROUTE } from './offlineRoute'

export type RouteStop = {
  stopId: string
  name: string
  lat: number
  lon: number
  /** Arrival time in UTC milliseconds. */
  at: number
}

export type LoadedRoute =
  | { source: 'google'; stops: RouteStop[]; validCount: number }
  | { source: 'offline'; stops: RouteStop[] }

export const GOOGLE_ROUTE_URL =
  'https://firebasestorage.googleapis.com/v0/b/santa-tracker-firebase.appspot.com/o/route%2Fsanta_en.json?alt=media&2018b'

export const ROUTE_DEADLINE_MS = 5000
export const SAMPLE_SIZE = 12

const MIN_STOPS = 2

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

function isCoordinate(value: unknown, limit: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= -limit && value <= limit
}

function isArrival(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && !Number.isNaN(new Date(value).getTime())
}

/** Reads only `id`, `city`, `arrival` and `location.lat`/`lng`; skips anything invalid. */
export function toRouteStop(destination: unknown): RouteStop | null {
  if (!isRecord(destination)) return null
  const { id, city, arrival, location } = destination
  if (!isNonBlankString(id) || !isNonBlankString(city) || !isArrival(arrival) || !isRecord(location)) {
    return null
  }
  const { lat, lng } = location
  if (!isCoordinate(lat, 90) || !isCoordinate(lng, 180)) return null
  return { stopId: id, name: city, lat, lon: lng, at: arrival }
}

/** Valid stops sorted by arrival, without a final return to the starting point. */
export function toValidStops(destinations: readonly unknown[]): RouteStop[] {
  const stops = destinations
    .map(toRouteStop)
    .filter((stop): stop is RouteStop => stop !== null)
    .sort((a, b) => a.at - b.at)

  const first = stops[0]
  const last = stops[stops.length - 1]
  if (stops.length > 1 && last.lat === first.lat && last.lon === first.lon) {
    stops.pop()
  }
  return stops
}

/** Keeps the first, last and evenly spaced stops in between; short routes are kept whole. */
export function sampleStops<T>(stops: readonly T[], size = SAMPLE_SIZE): T[] {
  if (stops.length <= size) return [...stops]
  const step = (stops.length - 1) / (size - 1)
  return Array.from({ length: size }, (_, i) => stops[Math.round(i * step)])
}

export function offlineRoute(): LoadedRoute {
  return { source: 'offline', stops: OFFLINE_ROUTE.map((stop) => ({ ...stop })) }
}

export function isForcedOffline(search: string): boolean {
  return new URLSearchParams(search).get('route') === 'offline'
}

async function fetchGoogleRoute(fetchImpl: typeof fetch, signal: AbortSignal): Promise<LoadedRoute> {
  const response = await fetchImpl(GOOGLE_ROUTE_URL, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const body: unknown = await response.json()
  if (!isRecord(body) || !Array.isArray(body.destinations)) throw new Error('Unexpected route data')

  const stops = toValidStops(body.destinations)
  if (stops.length < MIN_STOPS) throw new Error('Too few valid stops')
  return { source: 'google', stops: sampleStops(stops), validCount: stops.length }
}

type LoadOptions = {
  forceOffline?: boolean
  fetchImpl?: typeof fetch
  signal?: AbortSignal
  deadlineMs?: number
}

/**
 * Loads Google's 2019 route snapshot once. Any failure, including missing the single
 * deadline for response and body, falls back to the offline fixture. There are no retries.
 */
export async function loadRoute({
  forceOffline = false,
  fetchImpl = globalThis.fetch,
  signal,
  deadlineMs = ROUTE_DEADLINE_MS,
}: LoadOptions = {}): Promise<LoadedRoute> {
  if (forceOffline) return offlineRoute()

  const controller = new AbortController()
  const abort = () => controller.abort()
  signal?.addEventListener('abort', abort)
  let timer: ReturnType<typeof setTimeout> | undefined

  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort()
      reject(new Error('Route request timed out'))
    }, deadlineMs)
  })

  try {
    return await Promise.race([fetchGoogleRoute(fetchImpl, controller.signal), deadline])
  } catch {
    return offlineRoute()
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
