import { afterEach, describe, expect, test, vi } from 'vitest'
import { OFFLINE_ROUTE } from './offlineRoute'
import {
  GOOGLE_ROUTE_URL,
  isForcedOffline,
  loadRoute,
  sampleStops,
  toRouteStop,
  toValidStops,
  type RouteStop,
} from './routeSource'
import { jsonResponse, makeStops, toGoogleDestination } from './testRoutes'

const [first, second, third] = OFFLINE_ROUTE

describe('toRouteStop', () => {
  test('reads only id, city, arrival and location.lat/lng', () => {
    expect(toRouteStop(toGoogleDestination(first))).toStrictEqual({
      stopId: first.stopId,
      name: first.name,
      lat: first.lat,
      lon: first.lon,
      at: first.at,
    })
  })

  test('accepts coordinates on the latitude and longitude limits', () => {
    const edge = { ...first, lat: -90, lon: 180 }
    expect(toRouteStop(toGoogleDestination(edge))).toMatchObject({ lat: -90, lon: 180 })
  })

  test.each([
    ['null', null],
    ['a number', 42],
    ['a string', 'Snowdrift Workshop'],
    ['an array', [toGoogleDestination(first)]],
    ['a missing id', toGoogleDestination(first, { id: undefined })],
    ['a numeric id', toGoogleDestination(first, { id: 7 })],
    ['a whitespace-only id', toGoogleDestination(first, { id: '   ' })],
    ['a missing city', toGoogleDestination(first, { city: undefined })],
    ['an empty city', toGoogleDestination(first, { city: '' })],
    ['a missing location', toGoogleDestination(first, { location: undefined })],
    ['a missing latitude', toGoogleDestination(first, { location: { lng: 10 } })],
    ['a missing longitude', toGoogleDestination(first, { location: { lat: 10 } })],
    ['a string latitude', toGoogleDestination(first, { location: { lat: '10', lng: 10 } })],
    ['a NaN longitude', toGoogleDestination(first, { location: { lat: 10, lng: Number.NaN } })],
    ['an infinite latitude', toGoogleDestination(first, { location: { lat: Infinity, lng: 10 } })],
    ['latitude above 90', toGoogleDestination(first, { location: { lat: 90.1, lng: 10 } })],
    ['latitude below -90', toGoogleDestination(first, { location: { lat: -91, lng: 10 } })],
    ['longitude above 180', toGoogleDestination(first, { location: { lat: 10, lng: 180.5 } })],
    ['longitude below -180', toGoogleDestination(first, { location: { lat: 10, lng: -181 } })],
    ['a missing arrival', toGoogleDestination(first, { arrival: undefined })],
    ['a string arrival', toGoogleDestination(first, { arrival: String(first.at) })],
    ['a fractional arrival', toGoogleDestination(first, { arrival: first.at + 0.5 })],
    ['an arrival beyond the valid date range', toGoogleDestination(first, { arrival: 8.64e15 + 1 })],
  ])('skips %s', (_, destination) => {
    expect(toRouteStop(destination)).toBeNull()
  })
})

describe('toValidStops', () => {
  test('drops invalid entries and sorts the rest by arrival', () => {
    const stops = toValidStops([
      toGoogleDestination(third),
      'not a destination',
      toGoogleDestination(first),
      toGoogleDestination(second, { location: { lat: 'north', lng: 0 } }),
      toGoogleDestination(second),
    ])

    expect(stops.map((stop) => stop.stopId)).toEqual([first.stopId, second.stopId, third.stopId])
  })

  test('drops the final stop when it returns to the starting point after sorting', () => {
    const home: RouteStop = { ...first, stopId: 'home-again', at: third.at + 60_000 }
    const stops = toValidStops([toGoogleDestination(home), toGoogleDestination(second), toGoogleDestination(first)])

    expect(stops.map((stop) => stop.stopId)).toEqual([first.stopId, second.stopId])
  })

  test('keeps a final stop that matches the start in only one coordinate', () => {
    const nearHome: RouteStop = { ...first, stopId: 'near-home', lon: first.lon + 1, at: third.at }
    const stops = toValidStops([toGoogleDestination(first), toGoogleDestination(nearHome)])

    expect(stops).toHaveLength(2)
  })

  test('keeps a single stop', () => {
    expect(toValidStops([toGoogleDestination(first)])).toHaveLength(1)
  })
})

describe('sampleStops', () => {
  test('keeps the first, last and 10 evenly spaced stops by rounding 12 equally spaced indices', () => {
    const indices = Array.from({ length: 20 }, (_, i) => i)
    expect(sampleStops(indices)).toEqual([0, 2, 3, 5, 7, 9, 10, 12, 14, 16, 17, 19])
  })

  test('samples the 420-stop size of the real snapshot', () => {
    const indices = Array.from({ length: 420 }, (_, i) => i)
    expect(sampleStops(indices)).toEqual([0, 38, 76, 114, 152, 190, 229, 267, 305, 343, 381, 419])
  })

  test.each([2, 7, 11, 12])('keeps all %i stops when there are 12 or fewer', (count) => {
    const indices = Array.from({ length: count }, (_, i) => i)
    expect(sampleStops(indices)).toEqual(indices)
  })
})

test('?route=offline forces the offline fixture', () => {
  expect(isForcedOffline('?route=offline')).toBe(true)
  expect(isForcedOffline('?route=google')).toBe(false)
  expect(isForcedOffline('')).toBe(false)
})

describe('loadRoute', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  const offline = { source: 'offline', stops: OFFLINE_ROUTE }

  test('loads, maps and samples the Google route with the valid stop count', async () => {
    const stops = makeStops(OFFLINE_ROUTE, 20)
    const destinations = [
      ...[...stops].reverse().map((stop) => toGoogleDestination(stop)),
      toGoogleDestination({ ...stops[0], stopId: 'return', at: stops[19].at + 60_000 }),
      { id: 'broken' },
    ]
    const fetchImpl = vi.fn(async () => jsonResponse({ destinations }))

    const route = await loadRoute({ fetchImpl })

    expect(fetchImpl).toHaveBeenCalledTimes(1)
    expect(fetchImpl).toHaveBeenCalledWith(GOOGLE_ROUTE_URL, expect.objectContaining({ signal: expect.any(AbortSignal) }))
    expect(route.source).toBe('google')
    expect(route).toMatchObject({ validCount: 20 })
    expect(route.stops.map((stop) => stop.stopId)).toEqual(
      [0, 2, 3, 5, 7, 9, 10, 12, 14, 16, 17, 19].map((i) => `stop-${i}`),
    )
  })

  test('keeps every stop of a short route', async () => {
    const destinations = OFFLINE_ROUTE.map((stop) => toGoogleDestination(stop))
    const route = await loadRoute({ fetchImpl: async () => jsonResponse({ destinations }) })

    expect(route).toEqual({ source: 'google', stops: [...OFFLINE_ROUTE], validCount: OFFLINE_ROUTE.length })
  })

  test.each([
    ['a network error', async () => Promise.reject(new TypeError('Failed to fetch'))],
    ['an HTTP error', async () => jsonResponse({ destinations: [] }, { status: 503 })],
    ['invalid JSON', async () => new Response('{ not json', { status: 200 })],
    ['a body that is not an object', async () => jsonResponse([1, 2, 3])],
    ['missing destinations', async () => jsonResponse({ routes: [] })],
    ['non-array destinations', async () => jsonResponse({ destinations: { length: 2 } })],
    ['fewer than two valid stops', async () => jsonResponse({ destinations: [toGoogleDestination(first), null] })],
    [
      'only a stop and its return',
      async () =>
        jsonResponse({
          destinations: [toGoogleDestination(first), toGoogleDestination({ ...first, stopId: 'back', at: third.at })],
        }),
    ],
  ])('falls back to the offline fixture without retrying on %s', async (_, respond) => {
    const fetchImpl = vi.fn(respond)

    await expect(loadRoute({ fetchImpl })).resolves.toEqual(offline)
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  test('falls back when no response arrives within the 5-second deadline', async () => {
    vi.useFakeTimers()
    const fetchImpl = vi.fn((_url: string | URL | Request, init?: RequestInit) => {
      return new Promise<Response>((_, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
      })
    })

    const result = loadRoute({ fetchImpl })
    await vi.advanceTimersByTimeAsync(4999)
    expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(1)

    await expect(result).resolves.toEqual(offline)
    expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(true)
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  test('the same deadline covers a body that never finishes', async () => {
    vi.useFakeTimers()
    const stalledBody = new ReadableStream({ start() {} })
    const fetchImpl = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 3000))
      return new Response(stalledBody, { status: 200 })
    })

    const result = loadRoute({ fetchImpl })
    await vi.advanceTimersByTimeAsync(5000)

    await expect(result).resolves.toEqual(offline)
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  test('forced offline returns the fixture without a request', async () => {
    const fetchImpl = vi.fn()

    await expect(loadRoute({ forceOffline: true, fetchImpl })).resolves.toEqual(offline)
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})

test('the offline fixture has fixed UTC arrivals in order and distinct start and end locations', () => {
  const stops = toValidStops(OFFLINE_ROUTE.map((stop) => toGoogleDestination(stop)))
  expect(stops).toEqual([...OFFLINE_ROUTE])

  const start = OFFLINE_ROUTE[0]
  const end = OFFLINE_ROUTE[OFFLINE_ROUTE.length - 1]
  expect([start.lat, start.lon]).not.toEqual([end.lat, end.lon])
  expect(new Date(start.at).toISOString()).toBe('2019-12-24T10:00:00.000Z')
})
