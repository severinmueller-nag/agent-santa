import { useMemo } from 'react'
import { NextStopControl } from './playback/NextStopControl'
import { usePlayback } from './playback/usePlayback'
import { RouteList } from './route/RouteList'
import type { RouteStop } from './route/routeSource'
import { RouteStatus, useRoute } from './route/RouteStatus'
import { labelStops, type LabeledStop } from './route/stopLabels'
import { WorldMap } from './WorldMap'

export function App() {
  const route = useRoute()

  return (
    <main className="app">
      <header className="app__header">
        <p className="app__eyebrow">Christmas Eve</p>
        <h1 className="app__title">Where's Santa?</h1>
        <p className="app__lede">The whole world, ready for one very busy night.</p>
      </header>
      <RouteStatus state={route} />
      {route.status === 'ready' ? <TrackedRoute stops={route.route.stops} /> : <MapFigure stops={[]} />}
    </main>
  )
}

/** Mounted only once the route has loaded: playback drives Santa's marker along the listed stops. */
function TrackedRoute({ stops }: { stops: RouteStop[] }) {
  const playback = usePlayback(stops)
  const labeledStops = useMemo(() => labelStops(stops), [stops])

  return (
    <>
      <div className="app__playback">
        <NextStopControl playback={playback} />
      </div>
      <MapFigure stops={labeledStops} santa={playback.stop} />
      <RouteList stops={labeledStops} />
    </>
  )
}

function MapFigure({ stops, santa }: { stops: readonly LabeledStop[]; santa?: RouteStop }) {
  const hasRoute = stops.length > 0

  return (
    <figure className="map-card">
      <WorldMap stops={stops} santa={santa} />
      <figcaption className={`map-card__caption${hasRoute ? ' map-card__caption--with-legend' : ''}`}>
        {hasRoute && (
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
            {santa && (
              <span className="map-legend__item">
                <span className="map-legend__key map-legend__key--santa" /> Santa
              </span>
            )}
          </span>
        )}
        <span className="map-card__credit">Map data: Natural Earth via world-atlas, bundled with the app.</span>
      </figcaption>
    </figure>
  )
}
