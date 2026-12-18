# 001c — Show Santa's stops on the map and in a list

**Part 4 · one session**

## User need

As a visitor, I want to see where Santa starts, where he ends and the stops in between, on the world map and as a list, so I can follow the route in travel order.

## Starting state

- [Card 001b](001b-route-source.md) is accepted and merged on top of the bundled SVG world map from [001a](001a-world-map.md).
- The TypeScript route source provides an ordered array of positions shaped `{ stopId, name, lat, lon, at }`, where `at` is in UTC milliseconds, plus the loading and source text.

**You may change:** the stop list, the stop-marker layer and their integration with the existing route and map, plus Vitest, React Testing Library and Playwright tests and the configuration and run commands needed for those checks. Do not change the route contract, fixture, source text, fetching or base geography. Leave `docs/`, `requirements/`, `roles/` and `solution/` unchanged; only the team updates `FEATURES.md` after review.

## Acceptance criteria

1. A list titled **Santa's route** shows the stops in travel order, with name and arrival as day, month and time in UTC (for example **24 Dec 10:00 UTC**). Use the UTC day, English abbreviated month and zero-padded 24-hour time; for example, consecutive arrivals across UTC midnight show **24 Dec 23:59 UTC** and **25 Dec 00:01 UTC**, regardless of browser time zone. The first stop is **Start**, the last **End**, and stops in between are numbered 1, 2, 3, … . Render city names as text, not markup, and allow long names to wrap without horizontal scrolling on a narrow viewport.
2. The map shows one marker per stop in the same route as the list. Start and end markers look different from each other and from the stops in between through visible shapes or labels, not color alone.
3. Vitest and React Testing Library use a different set of stops from the built-in fixture to check list order, labels, UTC midnight, literal rendering of special characters in names, and correspondence with the map markers.
4. A Playwright test on localhost mocks failure of the Google route request and checks **Route: offline demo fixture (Google route unavailable).** and the fixture's stops in the list and on the map. All external requests are intercepted or blocked; no test uses the external network. The unit, component and browser tests and the production build pass.

## Check

Run the loop: `npm test`, `npm run build` and the documented Playwright command, then `/review` and `webapp-testing` on `127.0.0.1` normally and with `?route=offline`. Check that the source line, list and markers agree in both cases, the endpoints are distinguishable, and long names fit a narrow viewport. If the venue network blocks Google, record that the fallback was shown. Stop the server.

At acceptance, the team records evidence in `FEATURES.md` and verifies that it records the shared decisions Part 6 builds on: how a position of Santa is represented (stop, name, coordinates, arrival time), where the route and the offline route come from, and any new commands. Accept with evidence or redirect with the expected and actual result. The agent commits; a team member reviews and merges.

## Starter prompt

> Analyse card `requirements/001c-route-overview.md` for completeness, testability and conflicts with `FEATURES.md`; a short read-back is enough. Then develop only the list and map markers in TypeScript as an experienced software engineer, run the tests and build, and hand me the diff for senior review (`/review`) and the `webapp-testing` browser check. Include the shared decisions and commands I need for `FEATURES.md`. I'll accept with evidence or redirect.
