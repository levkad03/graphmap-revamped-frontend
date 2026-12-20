import { MapView } from '@/components/MapView';

export default function App() {
  return (
    <div className="relative h-screen w-screen">
      <MapView />
      <div className="absolute top-4 left-4 rounded-lg bg-background/90 px-4 py-2 shadow-md">
        <h1 className="text-lg font-semibold">GraphMap</h1>
      </div>
    </div>
  );
}
