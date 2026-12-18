import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { OFFLINE_ROUTE } from '../route/offlineRoute'
import type { RouteStop } from '../route/routeSource'
import { App } from '../App'
import { mapProjection, WorldMap } from '../WorldMap'

afterEach(cleanup)

const [sample, other] = OFFLINE_ROUTE

function expectedPosition(stop: RouteStop) {
  const [x, y] = mapProjection.project(stop.lon, stop.lat)!
  return { left: `${(x / mapProjection.width) * 100}%`, top: `${(y / mapProjection.height) * 100}%` }
}

function santaMarkers() {
  return document.querySelectorAll<HTMLElement>('.santa-marker')
}

test('shows exactly one Santa marker at the projected position, labelled with the stop name', () => {
  render(<WorldMap santa={sample} />)

  const marker = screen.getByRole('img', { name: 'Santa at Snowdrift Workshop' })
  expect(santaMarkers()).toHaveLength(1)
  expect(marker.textContent).toContain('Snowdrift Workshop')
  expect({ left: marker.style.left, top: marker.style.top }).toEqual(expectedPosition(sample))
})

test('draws Santa riding a sled pulled by reindeer as a decorative, local illustration', () => {
  render(<WorldMap santa={sample} />)

  const marker = screen.getByRole('img', { name: 'Santa at Snowdrift Workshop' })
  const sled = marker.querySelector('svg.santa-marker__sled')!
  expect(sled.getAttribute('aria-hidden')).toBe('true')
  expect(sled.querySelector('.santa-sled__sleigh .santa-sled__body')).not.toBeNull()
  expect(sled.querySelector('.santa-sled__santa .santa-sled__hat')).not.toBeNull()
  expect(sled.querySelectorAll('.santa-sled__reindeer')).toHaveLength(2)
  expect(sled.querySelectorAll('.santa-sled__nose--lead')).toHaveLength(1)
  expect(sled.querySelector('image, use[href], foreignObject')).toBeNull()
})

test('moves to a new position and updates its label and name without a second marker', () => {
  const { rerender } = render(<WorldMap santa={sample} />)

  rerender(<WorldMap santa={other} />)

  const marker = screen.getByRole('img', { name: 'Santa at Lantern Harbour' })
  expect(santaMarkers()).toHaveLength(1)
  expect(screen.queryByRole('img', { name: 'Santa at Snowdrift Workshop' })).toBeNull()
  expect(marker.textContent).toContain('Lantern Harbour')
  expect(marker.textContent).not.toContain('Snowdrift Workshop')
  expect({ left: marker.style.left, top: marker.style.top }).toEqual(expectedPosition(other))
  expect(marker.style.left).not.toBe(expectedPosition(sample).left)
  expect(fetch).not.toHaveBeenCalled()
})

test('renders the stop name as text, not markup', () => {
  render(<WorldMap santa={{ ...sample, name: '<i>North & "Pole"</i>' }} />)

  const marker = screen.getByRole('img', { name: 'Santa at <i>North & "Pole"</i>' })
  expect(marker.querySelector('i')).toBeNull()
})

test('shows no Santa marker without a position', () => {
  render(<WorldMap />)

  expect(santaMarkers()).toHaveLength(0)
})

test('with ?route=offline Santa sits on the Start stop, which stays drawn under the ring', async () => {
  window.history.replaceState(null, '', '/?route=offline')
  vi.stubGlobal('fetch', vi.fn())
  const { App } = await import('../App')

  try {
    render(<App />)
    const santa = await screen.findByRole('img', { name: 'Santa at Snowdrift Workshop' })
    const start = document.querySelector<SVGGElement>('.route-marker--start')!

    await waitFor(() => expect(start.dataset.stopId).toBe(sample.stopId))
    const [x, y] = mapProjection.project(sample.lon, sample.lat)!
    expect(start.getAttribute('transform')).toBe(`translate(${x.toFixed(2)} ${y.toFixed(2)})`)
    expect(santa.style.left).toBe(expectedPosition(sample).left)
    expect(start.querySelector('rect')).not.toBeNull()
    expect(santa.querySelector('.santa-marker__ring')).not.toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  } finally {
    window.history.replaceState(null, '', '/')
  }
})
