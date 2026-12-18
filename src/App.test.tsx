import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { OFFLINE_ROUTE } from './route/offlineRoute'
import { GOOGLE_ROUTE_URL } from './route/routeSource'
import { jsonResponse, makeStops, toGoogleDestination } from './route/testRoutes'

const pendingFetch = () => vi.fn(() => new Promise<Response>(() => {}))

beforeEach(() => {
  vi.stubGlobal('fetch', pendingFetch())
})

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

function respondWith(destinations: unknown[]) {
  const fetchMock = vi.fn(async () => jsonResponse({ destinations }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('shows the app name as the main heading', () => {
  render(<App />)

  expect(screen.getByRole('heading', { level: 1, name: "Where's Santa?" })).toBeInstanceOf(HTMLHeadingElement)
})

test('shows a labeled world map below the heading, drawn from bundled geography', () => {
  render(<App />)

  const heading = screen.getByRole('heading', { level: 1, name: "Where's Santa?" })
  const map = screen.getByRole('img', { name: /world map/i })

  expect(map).toBeInstanceOf(SVGSVGElement)
  expect(heading.compareDocumentPosition(map) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

  const countries = map.querySelectorAll('.world-map__country')
  expect(countries.length).toBeGreaterThan(100)
  expect(countries[0].getAttribute('d')).toMatch(/^M/)
  expect(map.querySelector('.world-map__outline')?.getAttribute('d')).toMatch(/^M/)
})

test('says the route is loading while the request is pending', () => {
  render(<App />)

  expect(screen.getByRole('status')).toHaveProperty('textContent', "Loading Santa's route…")
})

test('names the Google snapshot, links to it and counts sampled and valid stops', async () => {
  const stops = makeStops(OFFLINE_ROUTE, 30)
  const fetchMock = respondWith([...stops.map((stop) => toGoogleDestination(stop)), 'skip me'])

  render(<App />)

  expect(
    await screen.findByText(
      (_, element) =>
        element?.classList.contains('route-status__text') === true &&
        element.textContent === 'Route: Google Santa Tracker, 2019 snapshot (12 of 30 stops). Not live.',
    ),
  ).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Google Santa Tracker' }).getAttribute('href')).toBe(GOOGLE_ROUTE_URL)
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('uses the actual stop count for both numbers on a short route', async () => {
  const stops = makeStops(OFFLINE_ROUTE, 7)
  respondWith(stops.map((stop) => toGoogleDestination(stop)))

  render(<App />)

  expect(await screen.findByText(/2019 snapshot \(7 of 7 stops\)\. Not live\./)).toBeTruthy()
})

test('falls back to the offline fixture when the Google route is unavailable', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('Service Unavailable', { status: 503 })))

  render(<App />)

  expect(await screen.findByText('Route: offline demo fixture (Google route unavailable).')).toBeTruthy()
  expect(screen.queryByRole('link', { name: 'Google Santa Tracker' })).toBeNull()
})

test('?route=offline shows the offline fixture immediately without a request', () => {
  window.history.replaceState(null, '', '/?route=offline')
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)

  render(<App />)

  expect(screen.getByRole('status')).toHaveProperty(
    'textContent',
    'Route: offline demo fixture (Google route unavailable).',
  )
  expect(fetchMock).not.toHaveBeenCalled()
})
