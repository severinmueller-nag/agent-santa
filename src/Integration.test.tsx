import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { OFFLINE_ROUTE } from './route/offlineRoute'
import type { RouteStop } from './route/routeSource'
import { jsonResponse, OVERVIEW_STOPS, toGoogleDestination } from './route/testRoutes'
import { mapProjection } from './WorldMap'

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

function serveGoogleRoute(stops: readonly RouteStop[]) {
  const fetchMock = vi.fn(async () => jsonResponse({ destinations: stops.map((stop) => toGoogleDestination(stop)) }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const nextButton = () => screen.getByRole('button', { name: 'Next stop' }) as HTMLButtonElement
const santaMarkers = () => document.querySelectorAll<HTMLElement>('.santa-marker')
const demoTime = () => within(screen.getByRole('region', { name: 'Route playback' })).getByText(/UTC$/).textContent

function expectSantaAt(stop: RouteStop) {
  const [santa] = santaMarkers()
  expect(santaMarkers()).toHaveLength(1)
  expect(santa.getAttribute('aria-label')).toBe(`Santa at ${stop.name}`)
  expect(santa.dataset.stopId).toBe(stop.stopId)
  const [x] = mapProjection.project(stop.lon, stop.lat)!
  expect(santa.style.left).toBe(`${(x / mapProjection.width) * 100}%`)
}

test('shows no playback and no Santa marker while the route is loading', () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))

  render(<App />)

  expect(screen.getByRole('status').textContent).toBe("Loading Santa's route…")
  expect(screen.queryByRole('button', { name: 'Next stop' })).toBeNull()
  expect(santaMarkers()).toHaveLength(0)
})

test('hands the loaded route to playback and moves one Santa marker through every listed stop', async () => {
  const fetchMock = serveGoogleRoute(OVERVIEW_STOPS)

  render(<App />)

  await screen.findByText(/2019 snapshot \(4 of 4 stops\)/)
  const listed = within(screen.getByRole('region', { name: "Santa's route" }))
    .getAllByRole('listitem')
    .map((item) => item.dataset.stopId)
  expect(listed).toEqual(OVERVIEW_STOPS.map((stop) => stop.stopId))
  expect(document.querySelectorAll('.route-marker')).toHaveLength(OVERVIEW_STOPS.length)

  expect(demoTime()).toBe('24 Dec 09:05 UTC')
  expectSantaAt(OVERVIEW_STOPS[0])
  expect(nextButton().disabled).toBe(false)

  const expectedTimes = ['24 Dec 23:59 UTC', '25 Dec 00:01 UTC', '25 Dec 11:30 UTC']
  OVERVIEW_STOPS.slice(1).forEach((stop, index) => {
    fireEvent.click(nextButton())
    expectSantaAt(stop)
    expect(demoTime()).toBe(expectedTimes[index])
  })

  expect(nextButton().disabled).toBe(true)
  expect(document.querySelectorAll('.route-marker')).toHaveLength(OVERVIEW_STOPS.length)
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('a two-stop route disables Next stop after one activation', async () => {
  serveGoogleRoute(OVERVIEW_STOPS.slice(0, 2))

  render(<App />)

  await screen.findByText(/2019 snapshot \(2 of 2 stops\)/)
  expectSantaAt(OVERVIEW_STOPS[0])
  fireEvent.click(nextButton())

  expectSantaAt(OVERVIEW_STOPS[1])
  expect(nextButton().disabled).toBe(true)
})

test('?route=offline plays back the fixture without any request', () => {
  window.history.replaceState(null, '', '/?route=offline')
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)

  render(<App />)

  expect(demoTime()).toBe('24 Dec 10:00 UTC')
  expectSantaAt(OFFLINE_ROUTE[0])
  for (const stop of OFFLINE_ROUTE.slice(1)) {
    fireEvent.click(nextButton())
    expectSantaAt(stop)
  }

  expect(demoTime()).toBe('25 Dec 09:00 UTC')
  expect(nextButton().disabled).toBe(true)
  expect(fetchMock).not.toHaveBeenCalled()
})
