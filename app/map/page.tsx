import MapView from "@/components/MapView";

export const metadata = { title: "地图 · 大都会导览" };

export default function MapPage() {
  return (
    <main className="page">
      <MapView />
    </main>
  );
}
