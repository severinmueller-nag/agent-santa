# 002 — Play back Santa's route with a demo clock

**Part 6 · Session A · separate worktree · minutes 28–35**

## User need

As a visitor, I want to step through Christmas Eve and see where Santa is at each moment, without waiting for the real date.

## Starting state

- [Card 001c](001c-route-overview.md) is accepted, including the bundled map from [001a](001a-world-map.md) and route source from [001b](001b-route-source.md). Start from their accepted TypeScript baseline.
- Session A and [Session B](003-santa-marker.md) share the position shape `{ stopId, name, lat, lon, at }`, with `at` in UTC milliseconds. Playback receives the loaded stops in arrival order, whether they came from the Google 2019 sample or the offline fixture. The route source allows as few as two stops and does not require distinct arrival times.

**You may change:** new TypeScript files for playback and the unmounted **Next stop** control, and their Vitest and React Testing Library tests. Do not mount the control or edit the page, map, route loading or position shape. Agree file ownership with Session B before editing.

## Acceptance criteria

1. For a supplied UTC demo time, playback returns the most recently reached stop in the shared position shape, including a stop whose arrival equals that time. Between arrivals there is no interpolation. Before the first arrival it returns the first stop; after the last arrival it returns the last stop. At a shared arrival time, a time-only lookup returns the last of those stops in route order.
2. Playback starts at the first stop and its arrival time. Each **Next stop** activation selects the next stop in route order and sets the demo time to that stop's arrival. Equal arrival times do not skip a stop: the control advances by route order even when the time stays the same. The button is disabled at the last stop, including on a two-stop route.
3. Playback uses route timestamps and the demo clock, not the computer's date or time. Vitest covers exact arrivals, between arrivals, before and after the route, and shared arrival times. A React Testing Library test covers advancing the clock and disabling the unmounted control without network access.

## Check

Run `npm test` and `npm run build`, then hand over the diff for `/review`. Check the expected selections and clock values against the fixture, including equal arrivals. The agent commits on Session A's branch. Defer the browser launch, human acceptance and `FEATURES.md` entry to [integration](integrate-002-003.md).

**Checkpoint:** `checkpoint/part-6-playback`. Verify it matches the accepted route contract before using it.

## Starter prompt

> Analyse card `requirements/002-route-playback.md` for completeness, testability and conflicts with `FEATURES.md`. Develop only the demo clock and unmounted control in TypeScript as an experienced software engineer. Use fixture time only, run the tests and build, and hand me the diff for `/review`. Defer the browser check and acceptance to integration.
