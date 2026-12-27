import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createThreat, deleteThreat, fetchThreats, type Zone } from '@/lib/api';
import { useRouteStore } from '@/store';

/** Zones saved on the server. */
export function useSavedZones() {
  return useQuery({ queryKey: ['threats'], queryFn: fetchThreats });
}

// The server adds saved zones to every route, so cached routes are outdated too
function refresh(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['threats'] }),
    queryClient.invalidateQueries({ queryKey: ['route'] }),
  ]);
}

/** Save the zones drawn on the map, then remove them from the drawing. */
export function useSaveZones() {
  const queryClient = useQueryClient();
  const setThreats = useRouteStore((s) => s.setThreats);

  return useMutation({
    mutationFn: (zones: Zone[]) => Promise.all(zones.map(createThreat)),
    onSuccess: async () => {
      setThreats([]);
      await refresh(queryClient);
    },
  });
}

export function useDeleteZone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteThreat,
    onSuccess: () => refresh(queryClient),
  });
}
