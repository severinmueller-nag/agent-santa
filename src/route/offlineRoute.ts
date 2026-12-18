import type { RouteStop } from './routeSource'

// Fictional demo route used when Google's route file is unavailable or `?route=offline` is set.
// Arrival times are fixed UTC instants so the demo looks the same everywhere.
export const OFFLINE_ROUTE: readonly RouteStop[] = [
  { stopId: 'demo-snowdrift-workshop', name: 'Snowdrift Workshop', lat: 84.5, lon: 15, at: Date.UTC(2019, 11, 24, 10, 0) },
  { stopId: 'demo-lantern-harbour', name: 'Lantern Harbour', lat: -41.2, lon: 174.8, at: Date.UTC(2019, 11, 24, 11, 30) },
  { stopId: 'demo-juniper-hollow', name: 'Juniper Hollow', lat: 35.7, lon: 139.7, at: Date.UTC(2019, 11, 24, 15, 0) },
  { stopId: 'demo-tinsel-crossing', name: 'Tinsel Crossing', lat: 48.9, lon: 2.35, at: Date.UTC(2019, 11, 24, 23, 0) },
  { stopId: 'demo-candlewick-bay', name: 'Candlewick Bay', lat: 40.7, lon: -74, at: Date.UTC(2019, 11, 25, 5, 0) },
  { stopId: 'demo-evergreen-landing', name: 'Evergreen Landing', lat: 61.2, lon: -149.9, at: Date.UTC(2019, 11, 25, 9, 0) },
]
