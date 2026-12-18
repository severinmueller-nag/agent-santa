import { formatArrivalUtc, type LabeledStop } from './stopLabels'

export function RouteList({ stops }: { stops: readonly LabeledStop[] }) {
  return (
    <section className="route-list" aria-labelledby="route-list-title">
      <h2 id="route-list-title" className="route-list__title">
        Santa's route
      </h2>
      <ol className="route-list__stops">
        {stops.map((stop, index) => (
          <li key={`${index}-${stop.stopId}`} className={`route-list__stop route-list__stop--${stop.role}`} data-stop-id={stop.stopId}>
            <span className="route-list__label">{stop.label}</span>
            <span className="route-list__details">
              <span className="route-list__name">{stop.name}</span>
              <time className="route-list__time" dateTime={new Date(stop.at).toISOString()}>
                {formatArrivalUtc(stop.at)}
              </time>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
