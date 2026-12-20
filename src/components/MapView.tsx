import 'maplibre-gl/dist/maplibre-gl.css';
import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import Map, { NavigationControl, ScaleControl } from 'react-map-gl/maplibre';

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

export function MapView() {
  return (
    <Map
      // Use the same MapLibre instance we configured above. Without this,
      // react-map-gl loads its own copy, which still has the default worker URL.
      mapLib={maplibregl}
      initialViewState={INITIAL_VIEW}
      mapStyle={MAP_STYLE}
      maxBounds={MAX_BOUNDS}
      style={{ width: '100%', height: '100%' }}
    >
      <NavigationControl position="top-right" />
      <ScaleControl position="bottom-right" />
    </Map>
  );
}
