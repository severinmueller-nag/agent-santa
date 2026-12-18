import { expect, test, type Page } from '@playwright/test'
import { OFFLINE_ROUTE } from '../src/route/offlineRoute'
import { GOOGLE_ROUTE_URL } from '../src/route/routeSource'

const LOCAL_ORIGIN = 'http://127.0.0.1:'
const LONG_NAME = 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch'

type GoogleResponse = { status: number; body?: string; json?: unknown }

/** Serves the app locally, answers Google's route URL with `google` and blocks every other external request. */
async function isolateNetwork(page: Page, google: GoogleResponse) {
  const externalRequests: string[] = []
  await page.context().route('**/*', async (route) => {
    const url = route.request().url()
    if (url.startsWith(LOCAL_ORIGIN)) return route.continue()
    externalRequests.push(url)
    if (url === GOOGLE_ROUTE_URL) return route.fulfill(google)
    return route.abort('blockedbyclient')
  })
  return externalRequests
}

test('falls back to the offline fixture in the list and on the map when Google fails', async ({ page }) => {
  const externalRequests = await isolateNetwork(page, { status: 503, body: 'Service Unavailable' })

  await page.goto('/')

  await expect(page.getByRole('status')).toHaveText('Route: offline demo fixture (Google route unavailable).')

  const items = page.getByRole('region', { name: "Santa's route" }).getByRole('listitem')
  await expect(items).toHaveCount(OFFLINE_ROUTE.length)
  await expect(items.locator('.route-list__name')).toHaveText(OFFLINE_ROUTE.map((stop) => stop.name))
  await expect(items.locator('.route-list__label')).toHaveText(['Start', '1', '2', '3', '4', 'End'])
  await expect(items.first()).toContainText('24 Dec 10:00 UTC')

  const markers = page.locator('svg.world-map .route-marker')
  await expect(markers).toHaveCount(OFFLINE_ROUTE.length)
  const markerStops = await markers.evaluateAll((nodes) =>
    nodes
      .map((node) => ({ order: Number(node.getAttribute('data-order')), id: node.getAttribute('data-stop-id') }))
      .sort((a, b) => a.order - b.order)
      .map((marker) => marker.id),
  )
  expect(markerStops).toEqual(OFFLINE_ROUTE.map((stop) => stop.stopId))
  await expect(page.locator('.route-marker--start rect')).toHaveCount(1)
  await expect(page.locator('.route-marker--end path')).toHaveCount(1)

  expect(externalRequests).toEqual([GOOGLE_ROUTE_URL])
})

test('long names wrap without horizontal scrolling on a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const destinations = OFFLINE_ROUTE.map((stop, index) => ({
    id: stop.stopId,
    city: index === 1 ? LONG_NAME : stop.name,
    arrival: stop.at,
    location: { lat: stop.lat, lng: stop.lon },
  }))
  await isolateNetwork(page, { status: 200, json: { destinations } })

  await page.goto('/')

  await expect(page.getByText(LONG_NAME)).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBe(0)
})
