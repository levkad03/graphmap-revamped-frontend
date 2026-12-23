import { useQuery } from '@tanstack/react-query';

import { fetchRoute } from '@/lib/api';
import { useRouteStore } from '@/store';

/** Route for the current points. Refetches whenever points, threats or algorithm change. */
export function useRoute() {
  const points = useRouteStore((s) => s.points);
  const algorithm = useRouteStore((s) => s.algorithm);
  const threats = useRouteStore((s) => s.threats);

  return useQuery({
    queryKey: ['route', points, threats, algorithm],
    queryFn: ({ signal }) => fetchRoute(points, threats, algorithm, signal),
    enabled: points.length >= 2,
    // Keep the old line on screen while a new route loads (e.g. after a drag),
    // but not after the points were cleared
    placeholderData: (previous) => (points.length >= 2 ? previous : undefined),
    // A route for the same points never changes, and errors are not flaky
    staleTime: Infinity,
    retry: false,
  });
}
