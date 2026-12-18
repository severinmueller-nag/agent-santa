# 003 — Show Santa on the map

**Part 6 · Session B · separate worktree · minutes 28–35**

## User need

As a visitor, I want to see Santa on the map as a little sled with Santa riding it and reindeer pulling it, with the name of his current stop, so I know where he is at a glance.

## Starting state

- [Card 001c](001c-route-overview.md) is accepted, including [001a](001a-world-map.md)'s bundled SVG map and [001b](001b-route-source.md)'s route source and fictional offline fixture.
- [Session A](002-route-playback.md) will supply positions with shape `{ stopId, name, lat, lon, at }`, with `at` in UTC milliseconds. Until integration, use the first stop from the offline fixture as the sample position. It is not necessarily a stop on the currently displayed Google route.

**You may change:** the TypeScript Santa marker component, the map and page integration needed to show the sample position, and related component or browser tests. Do not change playback, route loading, the position shape, the base map geometry or how the existing route list and markers are generated. Agree file ownership with Session A before editing.

## Acceptance criteria

1. With the sample position, the map shows exactly one Santa marker at the position's latitude and longitude using the same projection as the route markers. The marker is drawn as a small illustrated sled with Santa riding in it, pulled by reindeer, with no external image or font requests. It shows the stop name as visible text and has accessible name **Santa at <stop name>**; the illustration itself is decorative and hidden from assistive technology.
2. When supplied a different position, the marker moves and updates its visible label and accessible name without leaving a second Santa marker. Use React Testing Library to check both positions, their projected locations, and the names with no external requests.
3. The existing source line, list and route markers still behave as in 001c. At a coincident route stop, the Santa marker leaves that stop's symbol visibly uncovered (for example, an outline ring around it, with the sled drawn beside the stop rather than on top of it). Check overlap with `?route=offline`, where the sample is on the displayed route, and identify both symbols in the browser or a screenshot.

## Check

Run `npm test` and `npm run build`, then hand over the diff for `/review`. Use `webapp-testing` on `127.0.0.1` with and without `?route=offline` to check the marker, label and existing route; capture the overlap check and stop the server. The agent commits on Session B's branch. Record acceptance only after the [integrated check](integrate-002-003.md).

**Checkpoint:** `checkpoint/part-6-marker`. Verify it matches the accepted route contract before using it.

## Starter prompt

> Analyse card `requirements/003-santa-marker.md` for completeness, testability and conflicts with `FEATURES.md`. Develop only the Santa marker and its sample placement in TypeScript as an experienced software engineer. Run the tests and build and hand me the diff for `/review` and the `webapp-testing` browser check. I'll accept with evidence after integration or redirect.
