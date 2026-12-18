import { afterEach, describe, expect, test, vi } from 'vitest'
import { formatArrivalUtc, labelStops } from './stopLabels'
import { OVERVIEW_STOPS } from './testRoutes'

describe('formatArrivalUtc', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test('shows UTC day, abbreviated month and zero-padded 24-hour time', () => {
    expect(formatArrivalUtc(Date.UTC(2019, 11, 24, 10, 0))).toBe('24 Dec 10:00 UTC')
    expect(formatArrivalUtc(Date.UTC(2019, 0, 3, 7, 5))).toBe('3 Jan 07:05 UTC')
  })

  test('crosses UTC midnight on the UTC day, whatever the local time zone', () => {
    vi.stubEnv('TZ', 'Pacific/Kiritimati')
    expect(new Date(Date.UTC(2019, 11, 24, 23, 59)).getDate()).toBe(25)

    expect(formatArrivalUtc(Date.UTC(2019, 11, 24, 23, 59))).toBe('24 Dec 23:59 UTC')
    expect(formatArrivalUtc(Date.UTC(2019, 11, 25, 0, 1))).toBe('25 Dec 00:01 UTC')
  })
})

describe('labelStops', () => {
  test('labels Start, numbered stops and End in travel order', () => {
    expect(labelStops(OVERVIEW_STOPS).map(({ label, role }) => [label, role])).toEqual([
      ['Start', 'start'],
      ['1', 'stop'],
      ['2', 'stop'],
      ['End', 'end'],
    ])
  })

  test('a two-stop route has only Start and End', () => {
    expect(labelStops(OVERVIEW_STOPS.slice(0, 2)).map(({ label }) => label)).toEqual(['Start', 'End'])
  })
})
