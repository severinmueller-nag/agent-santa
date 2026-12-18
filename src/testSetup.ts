import { afterEach, beforeEach, vi } from 'vitest'

// Tests never use the network: any unmocked fetch fails loudly.
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('Network access is disabled in tests'))),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})
