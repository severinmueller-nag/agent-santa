# Optional — Live Santa feed

**Optional extension · after the workshop or in a longer session · alternative to the [ISS demo](004-iss-close-pass.md)**

## User need

As a visitor, I want to opt in to a public Santa feed that shows the latest reported stop and progress, and return to the route demo if the feed is unavailable.

## Starting state

- [Integration of 002 and 003](integrate-002-003.md) is accepted on top of [001c](001c-route-overview.md), [001b](001b-route-source.md) and [001a](001a-world-map.md). The Google 2019 sample or offline fixture and the demo clock remain the default. The live feed never supplies the route list or static route markers.
- The only added external endpoint is the public, unauthenticated [n8n Santa Tracker `/api/info`](https://santa-tracker.n8n.io/api/info). It does not expose a full route. Its route indices are not Google stop IDs. Browser access depends on the endpoint allowing cross-origin requests; do not add a proxy, backend or credentials.
- The presenter observed `scheduled` and `connecting`, not an active journey response. Before development, confirm the active status value, the arrival field's wire format and the cursor type from documentation or a team-provided sample. Use local samples for tests; an unknown status is still an error, not proof Santa is moving.

**You may change:** new TypeScript live-feed adapter and polling files, the page's mode switch and feed status, wiring to the existing Santa marker, and their tests. Do not change the default route loader, list, static markers, map geometry, playback or position shape.

## Acceptance criteria

1. The app opens in demo mode and makes no n8n request, including with `?route=offline`. A labeled control lets the visitor turn live mode on and off. While live mode is on, only live responses drive the Santa marker; **Next stop** does not advance it. The route overview and its source line remain the demo's, and the feed status makes that distinction clear.
2. On opting in, request `/api/info` immediately, then poll no more often than every 30 seconds with at most one request in flight. Send the previous successful response's `route.cursor` as a URL-encoded `since` parameter, omitting it on the first request. The endpoint can return `visitedSince`; do not use it to reconstruct or match the demo route. Turning live mode off cancels the pending work, stops polling and restores demo playback. Late responses cannot change the demo after opt-out.
3. For a confirmed active response, show the feed status as text, the latest current stop as Santa's marker and name, the next stop's name (or **No next stop** when the feed reports none), and progress as `route.stop` of `route.totalStops`. Map `current.routeIndex` to a string `stopId`, `current.city` to `name`, `current.location.lat`/`lng` to `lat`/`lon`, and `current.arrival` to UTC milliseconds `at`. Do not match the live stop to a demo stop or treat it as interpolated coordinates.
4. For `scheduled`, show that the journey has not started and keep the preview marker stationary even if subsequent responses change. If the scheduled response contains no usable position, show the status without a live marker. For `connecting`, show that the feed is connecting and do not move Santa until a usable position arrives. These known statuses do not trigger fallback just because there is no current or next stop.
5. On a network error, a status other than HTTP 200, invalid JSON, a malformed active response, an unknown feed status, or a request that does not finish within one 5-second deadline covering the response and body, show **Live feed unavailable — showing the route demo** and restore demo mode. Do not retry until the visitor opts in again. Demo playback and the `?route=offline` behavior still work.
6. Vitest and React Testing Library exercise opt-in, position mapping, scheduled and connecting responses, cursor polling, opt-out, and fallback with recorded or synthetic responses and a stubbed `fetch`. Any Playwright check intercepts the live endpoint. No test reaches an external host.

## Check

Run `npm test` and `npm run build`, then request `/review`. Use `webapp-testing` on `127.0.0.1` to verify default mode and then use mocked responses for live status, opt-out and failure. Try the real feed only if the venue allows it; record the observed status and note when an active response or browser access could not be verified. Stop the server. Accept with evidence in `FEATURES.md`, or redirect. There is no checkpoint for this optional card.

## Starter prompt

> Analyse `requirements/optional-live-feed.md` for completeness, testability and conflicts with `FEATURES.md`. Confirm the outstanding feed contract before coding. Develop only the opt-in live mode in TypeScript, preserve the demo default, and use mocked responses for tests. Run the tests and build, and hand me the diff for `/review` and the `webapp-testing` browser check. I'll accept with evidence or redirect.
