# 001b — Load Santa's route

**Part 4 · one session**

## User need

As a visitor, I want the app to load Santa's route and tell me where it came from, so I know whether it is historical data or a fictional demo.

## Starting state

- [Card 001a](001a-world-map.md) is accepted and merged: a TypeScript app with a locally bundled SVG world map below **Where's Santa?** and no external map requests.
- [Google's route file](https://firebasestorage.googleapis.com/v0/b/santa-tracker-firebase.appspot.com/o/route%2Fsanta_en.json?alt=media&2018b) is a static **2019 snapshot**, not live. Its response is shaped like `{ destinations: [...] }`; the snapshot has 420 destinations, starting and ending at Santa's Village. The file is undocumented and its usage terms aren't published: fetch it at runtime, never copy it into the repository. Do not use Google's `info` endpoint; its `location` is the caller's network location, not Santa's.

**You may change:** route loading, mapping and sampling; the fictional offline fixture; loading and source text on the page; and related Vitest and React Testing Library tests. Do not add a stop list, markers or playback, or change the map geometry. Leave `docs/`, `requirements/`, `roles/` and `solution/` unchanged.

## Acceptance criteria

1. Read only `id`, `city`, `arrival` and `location.lat`/`lng` from each destination, ignoring other fields. Produce TypeScript positions shaped `{ stopId, name, lat, lon, at }`, where `at` is in UTC milliseconds (the snapshot covers 24–25 December 2019). Skip non-object entries, non-string or whitespace-only IDs or names, missing coordinates, coordinates that are not finite numbers or are outside latitude −90 to 90 or longitude −180 to 180, and arrivals that are not integer UTC milliseconds representing a valid date. Do not coerce strings to numbers. Sort valid stops by arrival, then drop the final stop if there is more than one stop and its latitude and longitude both match the first stop. `N` is the number of valid stops after dropping that return.
2. For `N` of 12 or more, the loaded route contains the first stop, the last stop and 10 evenly spaced stops in between, chosen by rounding each of the 12 equally spaced indices from `0` to `N - 1` to the nearest integer. For `N` of 2–11, keep every stop.
3. The only remote request is the Google route file. On a network error, an HTTP error, invalid data (including invalid JSON or a missing or non-array `destinations`), fewer than two valid stops after filtering and dropping the return, or after a single 5-second deadline covering the response and body, use a small fictional offline route with fixed UTC arrival times and distinct start and end locations. Do not retry. `?route=offline` skips the request and immediately uses that same fixture.
4. While loading, the page says **Loading Santa's route…**. Then the source line says **Route: Google Santa Tracker, 2019 snapshot (12 of N stops). Not live.** with a link to the source and `N` replaced by the valid stop count. For short routes, use the actual count for both numbers (for example **Route: Google Santa Tracker, 2019 snapshot (7 of 7 stops). Not live.**). On fallback or forced offline, it says **Route: offline demo fixture (Google route unavailable).**
5. Vitest tests use synthetic Google-shaped responses built from the offline fixture and cover mapping, skipped entries, arrival sorting, return removal, exact sampled stops and counts, and the fallback cases in criterion 3. React Testing Library tests check the loading and source text, the source link and forced offline without a request. Tests never use the network, and the tests and production build pass.

## Check

Run the loop: `npm test` and `npm run build`, `/review`, then `webapp-testing` on `127.0.0.1` with and without `?route=offline`. Confirm the source line in each case and that forced offline makes no Google request. If the venue network blocks Google, record that the fallback was shown; the mocked tests provide success-path evidence. Stop the server. Accept with evidence in `FEATURES.md`, or redirect with the expected and actual result. The agent commits; a team member reviews and merges.

## Starter prompt

> Analyse card `requirements/001b-route-source.md` for completeness, testability and conflicts with `FEATURES.md`; a short read-back is enough. Then develop only the route source and its status in TypeScript as an experienced software engineer, run the tests and build, and hand me the diff for senior review (`/review`) and the `webapp-testing` browser check. I'll accept with evidence in `FEATURES.md` or redirect.
