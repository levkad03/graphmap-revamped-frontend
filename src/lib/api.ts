// Client for the graphmap-core HTTP service (POST /route).
import type { LineString } from 'geojson';
import { LngLat } from 'react-map-gl/mapbox-legacy';

/** [lng, lat], the order MapLibre and GeoJSON use. */
export type LngLat = [number, number];

export type Algorithm = 'alt' | 'dijkstra';

export interface RouteResponse {
  distance_km: number;
  geometry: LineString;
  stats: {
    settled: number;
    blocked_nodes: number;
    time_ms: number;
  };
}

/** Error body the server sends with 4xx `{ error, message }`. */
export class ApiError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/** A threat zone: polygon ring as [lng, lat] points. */
export type Zone = LngLat[];

const toLatLon = ([lng, lat]: LngLat) => [lat, lng];

export async function fetchRoute(
  points: LngLat[],
  threats: Zone[],
  algorithm: Algorithm,
  signal?: AbortSignal,
): Promise<RouteResponse> {
  const res = await fetch(`${API_URL}/route`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    // The server takes [lat, lon], the map gives [lng, lat]
    body: JSON.stringify({
      points: points.map(toLatLon),
      threats: threats.map((zone) => zone.map(toLatLon)),
      algorithm,
    }),
    signal,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(
      body?.error ?? 'http_error',
      body?.message ?? `Server responded with ${res.status}`,
    );
  }

  return res.json();
}
