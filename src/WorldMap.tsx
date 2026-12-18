import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import worldTopology from 'world-atlas/countries-110m.json'
import { RouteMarkers } from './route/RouteMarkers'
import type { RouteStop } from './route/routeSource'
import type { LabeledStop } from './route/stopLabels'
import { SantaMarker, type MapProjection } from './santa/SantaMarker'

const WIDTH = 960
const HEIGHT = 500
const PADDING = 12

type CountriesTopology = Topology<{ countries: GeometryCollection; land: GeometryCollection }>

const topology = worldTopology as unknown as CountriesTopology
const countries = feature(topology, topology.objects.countries).features
const borders = mesh(topology, topology.objects.countries, (a, b) => a !== b)

const projection = geoNaturalEarth1().fitExtent(
  [
    [PADDING, PADDING],
    [WIDTH - PADDING, HEIGHT - PADDING],
  ],
  { type: 'Sphere' },
)
const path = geoPath(projection)

const spherePath = path({ type: 'Sphere' }) ?? ''
const graticulePath = path(geoGraticule10()) ?? ''
const countryPaths = countries.map((country, index) => ({
  key: String(country.id ?? index),
  d: path(country) ?? '',
}))
const borderPath = path(borders) ?? ''

/** The projection shared by route markers and Santa's marker. */
export const mapProjection: MapProjection = {
  project: (lon, lat) => projection([lon, lat]),
  width: WIDTH,
  height: HEIGHT,
}

export function WorldMap({ stops = [], santa }: { stops?: readonly LabeledStop[]; santa?: RouteStop }) {
  const description =
    stops.length > 0
      ? `A map of the world's countries with ${stops.length} markers for Santa's route stops, from Start to End. The same stops are listed under Santa's route.`
      : "A map of the world's countries, shown as a geographic reference."

  return (
    <div className="world-map-frame">
      <svg
        className="world-map"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-labelledby="world-map-title world-map-desc"
        preserveAspectRatio="xMidYMid meet"
      >
        <title id="world-map-title">World map</title>
        <desc id="world-map-desc">{description}</desc>
        <defs>
          <radialGradient id="world-map-ocean" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="var(--map-ocean-light)" />
            <stop offset="100%" stopColor="var(--map-ocean-dark)" />
          </radialGradient>
          <clipPath id="world-map-clip">
            <path d={spherePath} />
          </clipPath>
        </defs>
        <path className="world-map__sphere" d={spherePath} fill="url(#world-map-ocean)" />
        <g clipPath="url(#world-map-clip)">
          <path className="world-map__graticule" d={graticulePath} />
          <g className="world-map__countries">
            {countryPaths.map(({ key, d }) => (
              <path key={key} className="world-map__country" d={d} />
            ))}
          </g>
          <path className="world-map__borders" d={borderPath} />
        </g>
        <path className="world-map__outline" d={spherePath} />
        <RouteMarkers stops={stops} project={mapProjection.project} />
      </svg>
      {santa && <SantaMarker position={santa} map={mapProjection} />}
    </div>
  )
}
