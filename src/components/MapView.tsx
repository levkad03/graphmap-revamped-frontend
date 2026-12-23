import 'maplibre-gl/dist/maplibre-gl.css';
import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import Map, { Layer, Marker, NavigationControl, ScaleControl, Source } from 'react-map-gl/maplibre';

import { ThreatDraw } from '@/components/ThreatDraw';
import { useRoute } from '@/hooks/useRoute';
import { useRouteStore } from '@/store';

/// MapLibre looks for its worker file next to its own JS file, but Vite moves
// MapLibre into its own bundle, so the worker is not found there.
// `?url` makes Vite serve (dev) or copy (build) the worker and gives its URL.
maplibregl.setWorkerUrl(workerUrl);

// Free vector tiles, no API key: https://openfreemap.org
const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';

// Whole Ukraine in view on a laptop screen
const INITIAL_VIEW = { longitude: 31.2, latitude: 48.6, zoom: 5.3 };

// Our graph only covers Ukraine, so do not let the map drift far away.
// [west, south, east, north]
const MAX_BOUNDS: [number, number, number, number] = [18, 42, 44, 54];

const MARKER_COLORS = ['#16a34a', '#dc2626']; // start green, end red

export function MapView() {
  const points = useRouteStore((s) => s.points);
  const addPoint = useRouteStore((s) => s.addPoint);
  const movePoint = useRouteStore((s) => s.movePoint);
  const mode = useRouteStore((s) => s.mode);
  const { data: route, error } = useRoute();

  return (
    <Map
      // Use the same MapLibre instance we configured above. Without this,
      // react-map-gl loads its own copy, which still has the default worker URL.
      mapLib={maplibregl}
      initialViewState={INITIAL_VIEW}
      mapStyle={MAP_STYLE}
      maxBounds={MAX_BOUNDS}
      style={{ width: '100%', height: '100%' }}
      cursor="crosshair"
      onClick={(e) => mode === 'route' && addPoint([e.lngLat.lng, e.lngLat.lat])}
    >
      <NavigationControl position="top-right" />
      <ScaleControl position="bottom-right" />

      <ThreatDraw />

      {route && !error && (
        <Source id="route" type="geojson" data={route.geometry}>
          <Layer
            id="route-line"
            type="line"
            layout={{ 'line-join': 'round', 'line-cap': 'round' }}
            paint={{ 'line-color': '#2563eb', 'line-width': 4 }}
          />
        </Source>
      )}

      {points.map(([lng, lat], i) => (
        <Marker
          key={i}
          longitude={lng}
          latitude={lat}
          color={MARKER_COLORS[i]}
          draggable
          onDragEnd={(e) => movePoint(i, [e.lngLat.lng, e.lngLat.lat])}
        />
      ))}
    </Map>
  );
}
