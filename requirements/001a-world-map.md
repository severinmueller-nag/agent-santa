# 001a — Show a world map

**Part 4 · one session**

## User need

As a visitor, I want to see a world map below **Where's Santa?**, so I have a geographic reference for the route that will follow.

## Starting state

- [Card 000](000-where-is-santa.md) is accepted and merged: a Node.js, React and Vite app showing **Where's Santa?**.
- The app uses TypeScript, Vitest and React Testing Library.

**You may change:** the map component and its tests, locally bundled map assets, the page layout needed to mount the map, and the dependencies and build configuration needed to bundle it. Do not add route loading, a stop list or markers. Leave `docs/`, `requirements/`, `roles/` and `solution/` unchanged.

## Acceptance criteria

1. The page shows a world map below the **Where's Santa?** heading. A React Testing Library test renders the page and finds the labeled SVG map below the heading.
2. The map uses `d3-geo` and `world-atlas` with bundled geography. It needs no API key or account and makes no tile, CDN or other external requests. With external requests blocked, the map still shows the world outline.
3. The Vitest suite and production build pass without network access after dependencies are installed.

## Check

Run the loop: `npm test` and `npm run build`, `/review`, then `webapp-testing` on `127.0.0.1`. Open the page normally and with `?route=offline`; confirm the heading and map appear in both cases and neither makes an external request. Confirm that the map fits a narrow viewport and stop the server. Accept with evidence in `FEATURES.md`, or redirect with the expected and actual result. The agent commits; a team member reviews and merges.

## Starter prompt

> Analyse card `requirements/001a-world-map.md` for completeness, testability and conflicts with `FEATURES.md`; a short read-back is enough. Then build only the bundled world map in TypeScript as an experienced software engineer, run the tests and build, and hand me the diff for senior review (`/review`) and the `webapp-testing` browser check. I'll accept with evidence in `FEATURES.md` or redirect.
