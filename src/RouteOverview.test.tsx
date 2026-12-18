import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { jsonResponse, OVERVIEW_STOPS, toGoogleDestination } from './route/testRoutes'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ destinations: OVERVIEW_STOPS.map((stop) => toGoogleDestination(stop)) })))
})

afterEach(cleanup)

async function renderRoute() {
  render(<App />)
  const section = await screen.findByRole('region', { name: "Santa's route" })
  return within(section).getAllByRole('listitem')
}

test("lists the stops in travel order with Start, numbers, End and UTC arrivals", async () => {
  const items = await renderRoute()

  expect(items.map((item) => item.textContent)).toEqual([
    'StartReykjavík24 Dec 09:05 UTC',
    '1<b>Zürich & "Co"</b>24 Dec 23:59 UTC',
    '2Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch25 Dec 00:01 UTC',
    'EndHonolulu25 Dec 11:30 UTC',
  ])
  expect(within(items[1]).getByText('24 Dec 23:59 UTC').getAttribute('datetime')).toBe('2019-12-24T23:59:00.000Z')
})

test('renders names as literal text, not markup', async () => {
  const items = await renderRoute()

  expect(within(items[1]).getByText('<b>Zürich & "Co"</b>')).toBeTruthy()
  expect(items[1].querySelector('b')).toBeNull()
})

test('the map has one marker per listed stop, in the same order, with distinct endpoint shapes', async () => {
  const items = await renderRoute()
  const map = screen.getByRole('img', { name: /world map/i })
  const markers = [...map.querySelectorAll<SVGGElement>('.route-marker')].sort(
    (a, b) => Number(a.dataset.order) - Number(b.dataset.order),
  )

  expect(markers.map((marker) => marker.dataset.stopId)).toEqual(items.map((item) => item.dataset.stopId))
  expect(markers.map((marker) => marker.dataset.label)).toEqual(['Start', '1', '2', 'End'])
  expect(markers.map((marker) => marker.textContent)).toEqual(['S', '1', '2', 'E'])
  expect(markers.map((marker) => marker.querySelector('.route-marker__shape')?.tagName)).toEqual([
    'rect',
    'circle',
    'circle',
    'path',
  ])
  expect(new Set(markers.map((marker) => marker.getAttribute('transform'))).size).toBe(4)
})
