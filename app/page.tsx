import MapView from "@/components/MapView";

export default function Home() {
  return (
    <main className="page">
      <h1 className="page-title">大都会私人导览</h1>
      <p className="page-sub">The Met Fifth Avenue · 40 件精选,一边走一边看</p>
      <MapView />
    </main>
  );
}
