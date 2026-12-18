import { formatArrivalUtc } from '../route/stopLabels'
import type { Playback } from './usePlayback'
import './playback.css'

/** Demo clock readout with the Next stop button. Not mounted on the page yet; see card 002. */
export function NextStopControl({ playback }: { playback: Playback }) {
  const { stop, time, canAdvance, next } = playback

  return (
    <section className="playback" aria-label="Route playback">
      <div className="playback__readout" aria-live="polite">
        <p className="playback__clock">
          <span className="playback__caption">Demo time</span>
          <time className="playback__time" dateTime={new Date(time).toISOString()}>
            {formatArrivalUtc(time)}
          </time>
        </p>
        <p className="playback__stop">
          <span className="playback__caption">Santa is at</span>
          <span className="playback__name">{stop.name}</span>
        </p>
      </div>
      <button type="button" className="playback__next" onClick={next} disabled={!canAdvance}>
        Next stop
      </button>
    </section>
  )
}
