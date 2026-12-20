import { create } from 'zustand';

import type { Algorithm, LngLat } from '@/lib/api';

interface RouteState {
  /** Start, then end. At most two for now. */
  points: LngLat[];
  algorithm: Algorithm;
  addPoint: (point: LngLat) => void;
  movePoint: (index: number, point: LngLat) => void;
  clear: () => void;
}

export const useRouteStore = create<RouteState>()((set) => ({
  points: [],
  algorithm: 'alt',

  // Ignore clicks once both start and end are set: drag markers to change them
  addPoint: (point) => set((s) => (s.points.length < 2 ? { points: [...s.points, point] } : s)),

  movePoint: (index, point) =>
    set((s) => ({
      points: s.points.map((p, i) => (i === index ? point : p)),
    })),

  clear: () => set({ points: [] }),
}));
