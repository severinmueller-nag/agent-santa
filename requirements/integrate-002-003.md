# Integrate and verify 002 + 003

**Part 6 · minutes 35–41 · one checkout**

## User need

As a visitor, I want Santa's marker to move along his route as I advance the demo clock.

## Starting state

- [Card 001c](001c-route-overview.md) and its prerequisites, [001a](001a-world-map.md) and [001b](001b-route-source.md), are accepted.
- The [002 playback](002-route-playback.md) and [003 marker](003-santa-marker.md) branches are committed against that baseline in separate worktrees. A team member brings in Session A's changes and then Session B's changes. Acceptance of both waits for this integrated check.

**You may change:** the page code connecting playback and the marker, tests for the connection, and conflict resolution required to combine the branches. Preserve accepted behavior and the shared position shape. Only the team records acceptance in `FEATURES.md`.

## Acceptance criteria

1. While the route is loading, playback is not available and no sample Santa marker is shown. Once the route resolves, the demo clock starts at the first stop's arrival and one Santa marker appears at that stop with the correct label. The **Next stop** button is available.
2. Each **Next stop** activation moves Santa to the next listed stop and updates the label without reloading. The final stop disables the button; a two-stop route reaches this state after one activation.
3. The 001c source line, list and static markers continue to describe the same loaded route. Santa's marker does not cover the current route stop. Playback works with both mocked Google data and `?route=offline`; forced offline still makes no Google request.
4. A network-free integration test covers the handoff from route loading to playback, one marker moving through the loaded stops, and the disabled button at the end.

## Check

Run `npm test` and `npm run build`. Inspect the combined diff against the pre-integration base, then request `/review`. Use `webapp-testing` on `127.0.0.1` normally and with `?route=offline`: observe the first stop, advance to the end and check the disabled button and unchanged route overview in both modes. If Google is blocked, record the fallback and use the mocked run as Google-path evidence. Capture the steps and results, stop the server, and record accepted 002 and 003 evidence in `FEATURES.md` or redirect with the expected and actual result. The agent commits; a team member reviews and merges.

**Checkpoint:** `checkpoint/part-6-tracking`. Verify it matches the accepted route contract before using it.

## Starter prompt

> Analyse `requirements/integrate-002-003.md` for completeness, testability and conflicts with `FEATURES.md`. Once both branches are available, integrate the loaded route, demo clock and Santa marker in TypeScript within the owned files. Run the tests and build and hand me the combined diff for `/review` and the `webapp-testing` browser check. I'll accept 002 and 003 with evidence or redirect.
