import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from './App'

afterEach(cleanup)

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
