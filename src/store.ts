import { create } from 'zustand';

import type { Algorithm, LngLat, Zone } from '@/lib/api';

/** What a click on the map does: place route or draw a threat zone. */
export type MapMode = 'route' | 'draw';

interface RouteState {
  /** Start, then end. At most two for now. */
  points: LngLat[];
  threats: Zone[];
  algorithm: Algorithm;
  mode: MapMode;
  addPoint: (point: LngLat) => void;
  movePoint: (index: number, point: LngLat) => void;
  clear: () => void;
  setThreats: (threats: Zone[]) => void;
  setMode: (mode: MapMode) => void;
  setAlgorithm: (algorithm: Algorithm) => void;
}

export const useRouteStore = create<RouteState>()((set) => ({
  points: [],
  threats: [],
  algorithm: 'alt',
  mode: 'route',

  // Ignore clicks once both start and end are set: drag markers to change them
  addPoint: (point) => set((s) => (s.points.length < 2 ? { points: [...s.points, point] } : s)),

  movePoint: (index, point) =>
    set((s) => ({
      points: s.points.map((p, i) => (i === index ? point : p)),
    })),

  // Clear everything: route points and threat zones
  clear: () => set({ points: [], threats: [] }),

  setThreats: (threats) => set({ threats }),
  setMode: (mode) => set({ mode }),
  setAlgorithm: (algorithm) => set({ algorithm }),
}));
