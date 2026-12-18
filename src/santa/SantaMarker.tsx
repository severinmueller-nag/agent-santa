import type { RouteStop } from '../route/routeSource'
import { SantaSled } from './SantaSled'
import './santa.css'

export type MapProjection = {
  /** Projects longitude/latitude into map viewBox units, or null if the point cannot be drawn. */
  project: (lon: number, lat: number) => [number, number] | null
  width: number
  height: number
}

/**
 * Santa's current position, drawn as an HTML overlay on the map so it can carry its own accessible name.
 * The ring has a transparent centre and the sled is drawn beside it, so a route stop symbol stays visible.
 */
export function SantaMarker({ position, map }: { position: RouteStop; map: MapProjection }) {
  const point = map.project(position.lon, position.lat)
  if (!point) return null

  const left = (point[0] / map.width) * 100
  const top = (point[1] / map.height) * 100
  const horizontal = left < 20 ? 'start' : left > 80 ? 'end' : 'center'
  const vertical = top < 25 ? 'below' : 'above'

  return (
    <div
      className={`santa-marker santa-marker--label-${vertical} santa-marker--align-${horizontal}`}
      role="img"
      aria-label={`Santa at ${position.name}`}
      data-stop-id={position.stopId}
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      <span className="santa-marker__ring" />
      <span className="santa-marker__badge">
        <span className="santa-marker__sky">
          <SantaSled className="santa-marker__sled" />
        </span>
        <span className="santa-marker__label">
          <span className="santa-marker__name">{position.name}</span>
        </span>
      </span>
    </div>
  )
}
