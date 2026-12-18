import { RouteStatus, useRoute } from './route/RouteStatus'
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
      <figure className="map-card">
        <WorldMap />
        <figcaption className="map-card__caption">
          Map data: Natural Earth via world-atlas, bundled with the app.
        </figcaption>
      </figure>
    </main>
  )
}
