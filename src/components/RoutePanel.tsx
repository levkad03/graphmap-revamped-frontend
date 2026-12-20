import { Button } from '@/components/ui/button';
import { useRoute } from '@/hooks/useRoute';
import { useRouteStore } from '@/store';

export function RoutePanel() {
  const points = useRouteStore((s) => s.points);
  const clear = useRouteStore((s) => s.clear);
  const { data: route, error, isFetching } = useRoute();

  const hint =
    points.length === 0
      ? 'Click the map to set the start'
      : points.length === 1
        ? 'Click the map to set the end'
        : 'Drag the markers to change the route';

  return (
    <div className="absolute top-4 left-4 w-72 space-y-3 rounded-lg bg-background/95 p-4 shadow-md">
      <h1 className="text-lg font-semibold">GraphMap</h1>
      <p className="text-sm text-muted-foreground">{hint}</p>

      {error && (
        <p className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">{error.message}</p>
      )}

      {route && !error && (
        <dl className="grid grid-cols-2 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Distance</dt>
          <dd className="text-right font-medium">{route.distance_km.toFixed(1)} km</dd>
          <dt className="text-muted-foreground">Search time</dt>
          <dd className="text-right">{route.stats.time_ms.toFixed(2)} ms</dd>
          <dt className="text-muted-foreground">Nodes settled</dt>
          <dd className="text-right">{route.stats.settled.toLocaleString()}</dd>
        </dl>
      )}

      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={clear} disabled={points.length === 0}>
          Clear
        </Button>
        {isFetching && <span className="text-xs text-muted-foreground">Routing…</span>}
      </div>
    </div>
  );
}
