import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useRoute } from '@/hooks/useRoute';
import type { Algorithm } from '@/lib/api';
import { useRouteStore } from '@/store';

export function RoutePanel() {
  const points = useRouteStore((s) => s.points);
  const clear = useRouteStore((s) => s.clear);
  const threats = useRouteStore((s) => s.threats);
  const mode = useRouteStore((s) => s.mode);
  const setMode = useRouteStore((s) => s.setMode);
  const algorithm = useRouteStore((s) => s.algorithm);
  const setAlgorithm = useRouteStore((s) => s.setAlgorithm);
  const { data: route, error, isFetching } = useRoute();

  const hint =
    mode === 'draw'
      ? 'Click to add zone corners, click the first one to finish'
      : points.length === 0
        ? 'Click the map to set the start'
        : points.length === 1
          ? 'Click the map to set the end'
          : 'Drag the markers to change the route';

  return (
    <div className="absolute top-4 left-4 w-72 space-y-3 rounded-lg bg-background/95 p-4 shadow-md">
      <h1 className="text-lg font-semibold">GraphMap</h1>
      <p className="text-sm text-muted-foreground">{hint}</p>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={algorithm}
        // Radix sends '' when the active item is clicked again: keep current choice
        onValueChange={(value) => value && setAlgorithm(value as Algorithm)}
        className="w-full"
      >
        <ToggleGroupItem value="alt" className="flex-1">
          ALT
        </ToggleGroupItem>
        <ToggleGroupItem value="dijkstra" className="flex-1">
          Dijkstra
        </ToggleGroupItem>
      </ToggleGroup>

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
          {threats.length > 0 && (
            <>
              <dt className="text-muted-foreground">Blocked nodes</dt>
              <dd className="text-right">{route.stats.blocked_nodes.toLocaleString()}</dd>
            </>
          )}
        </dl>
      )}

      <div className="flex items-center gap-2">
        <Button
          variant={mode === 'draw' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode(mode === 'draw' ? 'route' : 'draw')}
        >
          {mode === 'draw' ? 'Cancel zone' : 'Draw zone'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={clear}
          disabled={points.length === 0 && threats.length === 0}
        >
          Clear
        </Button>
        {isFetching && <span className="ml-auto text-xs text-muted-foreground">Routing…</span>}
      </div>
    </div>
  );
}
