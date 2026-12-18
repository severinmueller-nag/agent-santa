import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { OFFLINE_ROUTE } from '../route/offlineRoute'
import type { RouteStop } from '../route/routeSource'
import { NextStopControl } from './NextStopControl'
import { usePlayback } from './usePlayback'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function Harness({ stops }: { stops: readonly RouteStop[] }) {
  return <NextStopControl playback={usePlayback(stops)} />
}

const clock = () => screen.getByText(/UTC$/)
const nextButton = () => screen.getByRole('button', { name: 'Next stop' }) as HTMLButtonElement

test('advances the demo clock stop by stop from fixture times, not the computer clock', () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2031-07-04T15:45:00Z'))

  render(<Harness stops={OFFLINE_ROUTE} />)

  expect(clock().textContent).toBe('24 Dec 10:00 UTC')
  expect(clock().getAttribute('datetime')).toBe('2019-12-24T10:00:00.000Z')
  expect(screen.getByText('Snowdrift Workshop')).toBeTruthy()

  fireEvent.click(nextButton())
  expect(clock().textContent).toBe('24 Dec 11:30 UTC')
  expect(screen.getByText('Lantern Harbour')).toBeTruthy()

  for (let i = 2; i < OFFLINE_ROUTE.length; i += 1) fireEvent.click(nextButton())
  expect(clock().textContent).toBe('25 Dec 09:00 UTC')
  expect(screen.getByText('Evergreen Landing')).toBeTruthy()
  expect(nextButton().disabled).toBe(true)

  expect(fetch).not.toHaveBeenCalled()
})

test('is disabled at the last stop of a two-stop route', () => {
  render(<Harness stops={OFFLINE_ROUTE.slice(0, 2)} />)

  expect(nextButton().disabled).toBe(false)
  fireEvent.click(nextButton())

  expect(nextButton().disabled).toBe(true)
  expect(clock().textContent).toBe('24 Dec 11:30 UTC')
  fireEvent.click(nextButton())
  expect(screen.getByText('Lantern Harbour')).toBeTruthy()
})

test('steps through stops with equal arrival times without skipping one', () => {
  const at = Date.UTC(2019, 11, 24, 23, 59)
  const stops: RouteStop[] = [
    { stopId: 'x', name: 'Xmas Point', lat: 1, lon: 1, at: at - 60_000 },
    { stopId: 'y', name: 'Yule Bay', lat: 2, lon: 2, at },
    { stopId: 'z', name: 'Zest Harbour', lat: 3, lon: 3, at },
  ]
  render(<Harness stops={stops} />)

  fireEvent.click(nextButton())
  expect(screen.getByText('Yule Bay')).toBeTruthy()
  expect(clock().textContent).toBe('24 Dec 23:59 UTC')

  fireEvent.click(nextButton())
  expect(screen.getByText('Zest Harbour')).toBeTruthy()
  expect(clock().textContent).toBe('24 Dec 23:59 UTC')
  expect(nextButton().disabled).toBe(true)
})
