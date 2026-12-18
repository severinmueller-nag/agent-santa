import { useMemo } from 'react'
import { OFFLINE_ROUTE } from './route/offlineRoute'
import { RouteList } from './route/RouteList'
import { RouteStatus, useRoute } from './route/RouteStatus'
import { labelStops } from './route/stopLabels'
import { WorldMap } from './WorldMap'

// Card 003 sample position until playback is integrated: the first offline fixture stop.
const SANTA_SAMPLE_POSITION = OFFLINE_ROUTE[0]

export function App() {
  const route = useRoute()
  const stops = useMemo(() => (route.status === 'ready' ? labelStops(route.route.stops) : []), [route])

  return (
    <main className="app">
      <header className="app__header">
        <p className="app__eyebrow">Christmas Eve</p>
        <h1 className="app__title">Where's Santa?</h1>
        <p className="app__lede">The whole world, ready for one very busy night.</p>
      </header>
      <RouteStatus state={route} />
      <figure className="map-card">
        <WorldMap stops={stops} santa={SANTA_SAMPLE_POSITION} />
        <figcaption className={`map-card__caption${stops.length > 0 ? ' map-card__caption--with-legend' : ''}`}>
          {stops.length > 0 && (
            <span className="map-legend" aria-hidden="true">
              <span className="map-legend__item">
                <span className="map-legend__key map-legend__key--start">S</span> Start
              </span>
              <span className="map-legend__item">
                <span className="map-legend__key map-legend__key--stop">1</span> Stops in order
              </span>
              <span className="map-legend__item">
                <span className="map-legend__key map-legend__key--end">E</span> End
              </span>
            </span>
          )}
          <span className="map-card__credit">Map data: Natural Earth via world-atlas, bundled with the app.</span>
        </figcaption>
      </figure>
      {stops.length > 0 && <RouteList stops={stops} />}
    </main>
  )
}
