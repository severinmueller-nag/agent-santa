import { useCallback, useState } from 'react'
import type { RouteStop } from '../route/routeSource'
import { canAdvance, nextStop, startPlayback, type PlaybackState } from './playback'

export type Playback = {
  stop: RouteStop
  index: number
  /** Demo clock in UTC milliseconds; never the computer's clock. */
  time: number
  canAdvance: boolean
  next: () => void
}

/** Playback for a loaded route. A different `stops` array restarts at the first stop. */
export function usePlayback(stops: readonly RouteStop[]): Playback {
  const [current, setCurrent] = useState(() => ({ stops, state: startPlayback(stops) }))
  const state: PlaybackState = current.stops === stops ? current.state : startPlayback(stops)

  const next = useCallback(() => {
    setCurrent((previous) => {
      const base = previous.stops === stops ? previous.state : startPlayback(stops)
      return { stops, state: nextStop(stops, base) }
    })
  }, [stops])

  return {
    stop: stops[state.index],
    index: state.index,
    time: state.time,
    canAdvance: canAdvance(stops, state),
    next,
  }
}
