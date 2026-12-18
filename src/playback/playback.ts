import type { RouteStop } from '../route/routeSource'

/** Playback position: an index into the route (in route order) and the demo clock in UTC milliseconds. */
export type PlaybackState = { index: number; time: number }

function assertStops(stops: readonly RouteStop[]) {
  if (stops.length === 0) throw new RangeError('Playback needs at least one stop')
}

/**
 * The most recently reached stop at a UTC demo time, without interpolation.
 * Before the first arrival this is the first stop; after the last arrival, the last stop.
 * When several stops share the reached arrival time, the last of them in route order wins.
 * `stops` must be in arrival order, as provided by the route source.
 */
export function stopAt(stops: readonly RouteStop[], time: number): RouteStop {
  assertStops(stops)
  let reached = stops[0]
  for (const stop of stops) {
    if (stop.at > time) break
    reached = stop
  }
  return reached
}

/** Playback starts at the first stop and its arrival time. */
export function startPlayback(stops: readonly RouteStop[]): PlaybackState {
  assertStops(stops)
  return { index: 0, time: stops[0].at }
}

export function canAdvance(stops: readonly RouteStop[], state: PlaybackState): boolean {
  return state.index < stops.length - 1
}

/** Moves to the next stop in route order and sets the clock to its arrival, even if that time is unchanged. */
export function nextStop(stops: readonly RouteStop[], state: PlaybackState): PlaybackState {
  if (!canAdvance(stops, state)) return state
  const index = state.index + 1
  return { index, time: stops[index].at }
}
