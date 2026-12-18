import type { LabeledStop, StopRole } from './stopLabels'

type Project = (lon: number, lat: number) => [number, number] | null

const DRAW_ORDER: Record<StopRole, number> = { stop: 0, end: 1, start: 2 }

/** One marker per stop: a square `S` for Start, a diamond `E` for End and numbered circles between. */
export function RouteMarkers({ stops, project }: { stops: readonly LabeledStop[]; project: Project }) {
  if (stops.length === 0) return null

  const markers = stops
    .map((stop, order) => ({ stop, order, point: project(stop.lon, stop.lat) }))
    .filter((marker): marker is typeof marker & { point: [number, number] } => marker.point !== null)
    .sort((a, b) => DRAW_ORDER[a.stop.role] - DRAW_ORDER[b.stop.role] || a.order - b.order)

  return (
    <g className="route-markers">
      {markers.map(({ stop, order, point: [x, y] }) => (
        <g
          key={`${order}-${stop.stopId}`}
          className={`route-marker route-marker--${stop.role}`}
          data-stop-id={stop.stopId}
          data-label={stop.label}
          data-order={order}
          transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}
        >
          <MarkerShape role={stop.role} />
          <text className="route-marker__label" textAnchor="middle" dominantBaseline="central" y={0.5}>
            {markerText(stop)}
          </text>
        </g>
      ))}
    </g>
  )
}

function markerText(stop: LabeledStop) {
  if (stop.role === 'start') return 'S'
  if (stop.role === 'end') return 'E'
  return stop.label
}

function MarkerShape({ role }: { role: StopRole }) {
  if (role === 'start') return <rect className="route-marker__shape" x={-10} y={-10} width={20} height={20} rx={4} />
  if (role === 'end') return <path className="route-marker__shape" d="M0 -13 L13 0 L0 13 L-13 0 Z" />
  return <circle className="route-marker__shape" r={9} />
}
