import { MapView } from '@/components/MapView';
import { RoutePanel } from '@/components/RoutePanel';

export default function App() {
  return (
    <div className="relative h-screen w-screen">
      <MapView />
      <RoutePanel />
    </div>
  );
}
