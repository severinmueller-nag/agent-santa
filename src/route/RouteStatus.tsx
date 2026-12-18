import { useEffect, useState } from 'react'
import { GOOGLE_ROUTE_URL, isForcedOffline, loadRoute, offlineRoute, type LoadedRoute } from './routeSource'

export type RouteState = { status: 'loading' } | { status: 'ready'; route: LoadedRoute }

/** Loads the route once on mount; `?route=offline` uses the fixture without any request. */
export function useRoute(search = window.location.search): RouteState {
  const [forced] = useState(() => isForcedOffline(search))
  const [state, setState] = useState<RouteState>(() =>
    forced ? { status: 'ready', route: offlineRoute() } : { status: 'loading' },
  )

  useEffect(() => {
    if (forced) return
    const controller = new AbortController()
    loadRoute({ signal: controller.signal }).then((route) => {
      if (!controller.signal.aborted) setState({ status: 'ready', route })
    })
    return () => controller.abort()
  }, [forced])

  return state
}

export function RouteStatus({ state }: { state: RouteState }) {
  const tone = state.status === 'loading' ? 'loading' : state.route.source
  return (
    <p className={`route-status route-status--${tone}`} role="status" aria-busy={state.status === 'loading'}>
      <span className="route-status__dot" aria-hidden="true" />
      <span className="route-status__text">
        <RouteStatusText state={state} />
      </span>
    </p>
  )
}

function RouteStatusText({ state }: { state: RouteState }) {
  if (state.status === 'loading') return <>Loading Santa's route…</>
  const { route } = state
  if (route.source === 'offline') return <>Route: offline demo fixture (Google route unavailable).</>
  return (
    <>
      Route:{' '}
      <a className="route-status__link" href={GOOGLE_ROUTE_URL} target="_blank" rel="noreferrer">
        Google Santa Tracker
      </a>
      , 2019 snapshot ({route.stops.length} of {route.validCount} stops). Not live.
    </>
  )
}
