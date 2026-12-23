import { useEffect, useRef } from 'react';
import { useMap } from 'react-map-gl/maplibre';
import { TerraDrawPolygonMode, TerraDraw } from 'terra-draw';
import { TerraDrawMapLibreGLAdapter } from 'terra-draw-maplibre-gl-adapter';

import type { Zone } from '@/lib/api';
import { useRouteStore } from '@/store';

const ZONE_COLOR = '#dc2626';

/**
 * Lets the user draw threat polygons on the map with Terra Draw.
 * Renders nothing itself: Terra Draw adds its own layers to the map.
 * Must be a child of <Map>, so that useMap() can find the map.
 */
export function ThreatDraw() {
  const { current: map } = useMap();
  const drawRef = useRef<TerraDraw | null>(null);

  const mode = useRouteStore((s) => s.mode);
  const threats = useRouteStore((s) => s.threats);
  const setThreats = useRouteStore((s) => s.setThreats);
  const setMode = useRouteStore((s) => s.setMode);

  // Create Terra Draw once the map exists, remove it when the map goes away
  useEffect(() => {
    if (!map) return;
    const maplibre = map.getMap();

    const draw = new TerraDraw({
      adapter: new TerraDrawMapLibreGLAdapter({ map: maplibre }),
      modes: [
        new TerraDrawPolygonMode({
          styles: {
            fillColor: ZONE_COLOR,
            fillOpacity: 0.2,
            outlineColor: ZONE_COLOR,
            outlineWidth: 2,
          },
        }),
      ],
    });

    // A polygon is done (closed by clicking its first point or double click)
    draw.on('finish', () => {
      const zones: Zone[] = draw
        .getSnapshot()
        .filter((f) => f.geometry.type === 'Polygon')
        .map((f) => f.geometry.coordinates[0] as Zone);

      setThreats(zones);
      setMode('route');
    });

    // Terra Draw adds its own layers, which MapLibre allows only after the style has loaded
    const start = () => {
      draw.start();
      drawRef.current = draw;
    };
    if (maplibre.isStyleLoaded()) start();
    else maplibre.once('load', start);

    return () => {
      maplibre.off('load', start);
      if (draw.enabled) draw.stop();
      drawRef.current = null;
    };
  }, [map, setThreats, setMode]);

  // Store mode -> Terra Draw mode. 'static' is built in: shows shapes, ignores clicks.
  useEffect(() => {
    drawRef.current?.setMode(mode === 'draw' ? 'polygon' : 'static');
  }, [mode]);

  // "Clear" in the panel empties the store; remove the drawn shapes too
  useEffect(() => {
    if (threats.length === 0) drawRef.current?.clear();
  }, [threats]);

  return null;
}
