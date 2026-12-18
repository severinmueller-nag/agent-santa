# 004 — Show the ISS and alert on a close pass

**Optional extension · after the workshop or in a longer session · alternative to the [live Santa feed](optional-live-feed.md)**

## User need

As a visitor, I want to see a fictional International Space Station (ISS) on the same demo map and get an alert when it passes close to Santa.

## Starting state

- [Integration of 002 and 003](integrate-002-003.md) is accepted on top of [001c](001c-route-overview.md), [001b](001b-route-source.md) and [001a](001a-world-map.md). The TypeScript app has a bundled map, a loaded route and a demo clock. The position shape remains `{ stopId, name, lat, lon, at }`, with `at` in UTC milliseconds.
- The ISS track is synthetic and route-relative so the alert is repeatable with the Google sample and offline fixture. It is not a real ISS pass. Live ISS data and the presenter's real-data investigation are outside this card.

**You may change:** new TypeScript files for the ISS track, ground-distance calculation, marker and alert; the page and map wiring needed to display them; and their tests. Do not change route loading, playback, the shared position shape or the existing route and Santa markers.

## Acceptance criteria

1. At the second stop, stage the ISS 8° of latitude toward the equator at the same longitude, crossing the equator if needed; at exactly 0°, use 8° north. At the first and all other stops use the opposite point on Earth: negate latitude and shift longitude by 180°, wrapping it into the valid range. Timestamp each sample with that stop's arrival. Display the most recent track position at demo time, using the sample for the selected stop when arrivals tie. The map shows one marker named **ISS (fictional demo)** with a visibly different symbol from Santa.
2. Measure the great-circle ground distance between the displayed positions at the same demo time on a sphere with radius 6,371 km. At or below 1,000 km, display **Close pass (fictional ISS demo): ISS is N km from Santa** and announce it via an accessible alert. Compare the unrounded distance against the threshold; round only `N` to whole kilometres. The staged pass is about 890 km. Ignore altitude and do not call it a collision.
3. There is no alert at the first stop or at the third stop when present. Advancing from the second to the third clears the alert without a reload. For a two-stop route, the first is the clear state and the second is the close-pass state; reloading the same route returns to clear, with no added playback controls.
4. Offline-fixture tests check the opposite-side and staged positions, the threshold including exactly 1,000 km, announcement and clearing, and the two-stop case. The ISS adds no external requests, and the existing route, playback and marker checks still pass.

## Check

Run `npm test` and `npm run build`, then request `/review`. Use `webapp-testing` at `127.0.0.1` to advance from the first to the second and third stops with `?route=offline`, checking that the alert appears and clears and the two markers are distinct. If Google mode is available, repeat there and use the two-stop check if needed. Stop the server. Accept with evidence in `FEATURES.md`, or redirect. The agent commits; a team member reviews and merges.

## Starter prompt

> Analyse card `requirements/004-iss-close-pass.md` for completeness, testability and conflicts with `FEATURES.md`. Develop the fictional ISS close-pass demo in TypeScript within the owned files, with no new network calls. Run the tests and build, and hand me the diff for `/review` and the `webapp-testing` browser check. I'll accept with evidence or redirect.
