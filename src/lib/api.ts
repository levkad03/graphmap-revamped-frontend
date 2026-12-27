// Client for the graphmap-core HTTP service (POST /route).
import type { LineString } from 'geojson';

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

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

/** A threat zone: polygon ring as [lng, lat] points. */
export type Zone = LngLat[];

/** A zone stored on the server, shared by everyone. */
export interface SavedZone {
  id: string;
  name: string | null;
  zone: Zone;
}

/** Zone as the API sends it: vertices in [lat, lon] order. */
interface ThreatDto {
  id: string;
  name: string | null;
  polygon: [number, number][];
}

// The API takes [lat, lon], the map gives [lng, lat]
const toLatLon = ([lng, lat]: LngLat) => [lat, lng];
const toLngLat = ([lat, lng]: [number, number]): LngLat => [lng, lat];

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: init.body ? { 'content-type': 'application/json' } : undefined,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(
      body?.error ?? 'http_error',
      body?.message ?? `Server responded with ${res.status}`,
    );
  }

  // 204 No Content (DELETE) has no body
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function fetchRoute(
  points: LngLat[],
  threats: Zone[],
  algorithm: Algorithm,
  signal?: AbortSignal,
): Promise<RouteResponse> {
  return request('/route', {
    method: 'POST',
    body: JSON.stringify({
      points: points.map(toLatLon),
      threats: threats.map((zone) => zone.map(toLatLon)),
      algorithm,
    }),
    signal,
  });
}

export async function fetchThreats(): Promise<SavedZone[]> {
  const threats = await request<ThreatDto[]>('/threats');
  return threats.map((t) => ({ id: t.id, name: t.name, zone: t.polygon.map(toLngLat) }));
}

export async function createThreat(zone: Zone): Promise<ThreatDto> {
  return request('/threats', {
    method: 'POST',
    body: JSON.stringify({ polygon: zone.map(toLatLon) }),
  });
}

export function deleteThreat(id: string): Promise<void> {
  return request(`/threats/${id}`, { method: 'DELETE' });
}
