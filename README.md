# graphmap-frontend

Web client for [graphmap-core](https://github.com/levkad03/graphmap-revamped-core): pick two points on a map of Ukraine, draw threat zones, and get the shortest road route that avoids them.

## Features

- Click the map to set start and end, drag the markers to change them. The route is recomputed on every change.
- **Draw zone**: draw a polygon, and the route goes around it. **Clear** removes points and zones.
- **ALT / Dijkstra** toggle. Distance stays the same, while `Nodes settled` shows how much less work ALT does.
- Panel shows distance, search time, settled nodes and blocked nodes, plus server errors (point off the road network, point inside a zone).

## Stack

- **Vite 8** + **React 19** + **TypeScript 7**, managed with **pnpm**
- **MapLibre GL** via `react-map-gl/maplibre`, tiles from [OpenFreeMap](https://openfreemap.org) (positron style)
- **Terra Draw** for drawing polygons
- **Zustand** for app state, **TanStack Query** for route requests (cached by points, zones and algorithm)
- **Tailwind CSS v4** + **shadcn/ui**
- **oxlint** and **oxfmt** (with import and Tailwind class sorting)

## Getting started

Needs Node 22+ and pnpm 11. Start the backend first (see the core README); by default it listens on `http://localhost:3000` and allows CORS from `http://localhost:5173`.

```sh
pnpm install
pnpm dev
```

Open http://localhost:5173.

| variable       | default                 |                          |
| -------------- | ----------------------- | ------------------------ |
| `VITE_API_URL` | `http://localhost:3000` | graphmap-server base URL |

Put it in `.env.local` or pass it inline. It is read at build time, so set it before `pnpm build`.

## Scripts

| command                             |                                                         |
| ----------------------------------- | ------------------------------------------------------- |
| `pnpm dev`                          | dev server with HMR                                     |
| `pnpm build`                        | type check (`tsc -b`) and production build into `dist/` |
| `pnpm preview`                      | serve the production build                              |
| `pnpm lint`                         | oxlint                                                  |
| `pnpm format` / `pnpm format:check` | oxfmt                                                   |

CI runs `format:check`, `lint` and `build` on every push and pull request.

## Layout

```
src/
  components/
    MapView.tsx      map, route line, markers
    ThreatDraw.tsx   Terra Draw setup, syncs drawn polygons to the store
    RoutePanel.tsx   side panel: hint, stats, buttons
    ui/              shadcn/ui components (generated, not formatted or linted)
  hooks/useRoute.ts  TanStack Query hook for POST /route
  lib/api.ts         API types and fetch helper
  store.ts           Zustand store: points, threats, algorithm, map mode
```

## Notes

- Coordinates are `[lon, lat]` everywhere in the app (MapLibre and GeoJSON order). They are converted to `[lat, lon]` only when sending a request to the API.
- MapLibre's worker is loaded with `setWorkerUrl` and the map gets `mapLib={maplibregl}`. Otherwise Vite's pre-bundling creates two MapLibre copies and the map fails with `Worker failed to load`.
- Terra Draw starts only after the map style has loaded; earlier MapLibre throws `Style is not done loading`.
