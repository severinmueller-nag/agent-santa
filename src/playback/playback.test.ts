import { describe, expect, test } from 'vitest'
import { OFFLINE_ROUTE } from '../route/offlineRoute'
import type { RouteStop } from '../route/routeSource'
import { canAdvance, nextStop, startPlayback, stopAt } from './playback'

const MINUTE = 60_000
const [first, second, , , , last] = OFFLINE_ROUTE

// Two stops share one arrival time, as the route source allows.
const SHARED_ARRIVAL: RouteStop[] = [
  { stopId: 'a', name: 'Alpha', lat: 10, lon: 10, at: Date.UTC(2019, 11, 24, 10, 0) },
  { stopId: 'b', name: 'Bravo', lat: 20, lon: 20, at: Date.UTC(2019, 11, 24, 11, 0) },
  { stopId: 'c', name: 'Charlie', lat: 30, lon: 30, at: Date.UTC(2019, 11, 24, 11, 0) },
  { stopId: 'd', name: 'Delta', lat: 40, lon: 40, at: Date.UTC(2019, 11, 24, 12, 0) },
]

describe('stopAt', () => {
  test('returns the stop whose arrival equals the demo time, in the shared position shape', () => {
    expect(stopAt(OFFLINE_ROUTE, second.at)).toStrictEqual(second)
    expect(stopAt(OFFLINE_ROUTE, last.at)).toBe(last)
  })

  test('keeps the most recently reached stop between arrivals, without interpolation', () => {
    expect(stopAt(OFFLINE_ROUTE, second.at - 1)).toBe(first)
    expect(stopAt(OFFLINE_ROUTE, second.at + 30 * MINUTE)).toBe(second)
  })

  test('returns the first stop before the route and the last stop after it', () => {
    expect(stopAt(OFFLINE_ROUTE, first.at - 1)).toBe(first)
    expect(stopAt(OFFLINE_ROUTE, Date.UTC(2000, 0, 1))).toBe(first)
    expect(stopAt(OFFLINE_ROUTE, last.at + 1)).toBe(last)
    expect(stopAt(OFFLINE_ROUTE, Date.UTC(2030, 0, 1))).toBe(last)
  })

  test('returns the last of several stops that share the reached arrival time', () => {
    const shared = SHARED_ARRIVAL[1].at
    expect(stopAt(SHARED_ARRIVAL, shared).stopId).toBe('c')
    expect(stopAt(SHARED_ARRIVAL, shared + MINUTE).stopId).toBe('c')
    expect(stopAt(SHARED_ARRIVAL, shared - 1).stopId).toBe('a')
  })

  test('rejects an empty route', () => {
    expect(() => stopAt([], 0)).toThrow(RangeError)
  })
})

describe('playback state', () => {
  test('starts at the first stop and its arrival time', () => {
    expect(startPlayback(OFFLINE_ROUTE)).toEqual({ index: 0, time: first.at })
  })

  test('each step selects the next stop in route order and sets the clock to its arrival', () => {
    const visited = [startPlayback(OFFLINE_ROUTE)]
    while (canAdvance(OFFLINE_ROUTE, visited[visited.length - 1])) {
      visited.push(nextStop(OFFLINE_ROUTE, visited[visited.length - 1]))
    }

    expect(visited).toEqual(OFFLINE_ROUTE.map((stop, index) => ({ index, time: stop.at })))
    expect(new Date(visited[3].time).toISOString()).toBe('2019-12-24T23:00:00.000Z')
  })

  test('advances through stops that share an arrival time without skipping one', () => {
    let state = startPlayback(SHARED_ARRIVAL)
    state = nextStop(SHARED_ARRIVAL, state)
    expect(state).toEqual({ index: 1, time: SHARED_ARRIVAL[1].at })

    state = nextStop(SHARED_ARRIVAL, state)
    expect(state).toEqual({ index: 2, time: SHARED_ARRIVAL[1].at })
    expect(SHARED_ARRIVAL[state.index].stopId).toBe('c')
  })

  test('stays at the last stop of a two-stop route', () => {
    const route = OFFLINE_ROUTE.slice(0, 2)
    const atEnd = nextStop(route, startPlayback(route))

    expect(atEnd).toEqual({ index: 1, time: second.at })
    expect(canAdvance(route, atEnd)).toBe(false)
    expect(nextStop(route, atEnd)).toBe(atEnd)
  })
})
