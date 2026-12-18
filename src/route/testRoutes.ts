import type { RouteStop } from './routeSource'

/** Turns route stops back into the Google response shape, with extra fields the app must ignore. */
export function toGoogleDestination(stop: RouteStop, extra: Record<string, unknown> = {}) {
  return {
    id: stop.stopId,
    city: stop.name,
    arrival: stop.at,
    departure: stop.at + 60_000,
    population: 1234,
    region: 'Demo region',
    location: { lat: stop.lat, lng: stop.lon, altitude: 0 },
    ...extra,
  }
}

/** Builds `count` stops from the offline fixture, one minute apart, all at distinct locations. */
export function makeStops(base: readonly RouteStop[], count: number): RouteStop[] {
  return Array.from({ length: count }, (_, i) => {
    const template = base[i % base.length]
    return {
      stopId: `stop-${i}`,
      name: `${template.name} ${i}`,
      lat: template.lat,
      lon: Math.max(-180, template.lon - Math.floor(i / base.length)),
      at: Date.UTC(2019, 11, 24, 10, 0) + i * 60_000,
    }
  })
}

export function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' }, ...init })
}

// A route deliberately different from the built-in offline fixture, crossing UTC midnight
// and with a name that looks like markup.
export const OVERVIEW_STOPS: RouteStop[] = [
  { stopId: 'ov-reykjavik', name: 'Reykjavík', lat: 64.15, lon: -21.94, at: Date.UTC(2019, 11, 24, 9, 5) },
  { stopId: 'ov-markup', name: '<b>Zürich & "Co"</b>', lat: 47.37, lon: 8.54, at: Date.UTC(2019, 11, 24, 23, 59) },
  {
    stopId: 'ov-long',
    name: 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch',
    lat: 53.22,
    lon: -4.2,
    at: Date.UTC(2019, 11, 25, 0, 1),
  },
  { stopId: 'ov-honolulu', name: 'Honolulu', lat: 21.31, lon: -157.86, at: Date.UTC(2019, 11, 25, 11, 30) },
]
