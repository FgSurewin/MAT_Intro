import WorksList from "@/components/WorksList";

export default function WorksPage() {
  return (
    <main className="page">
      <h1 className="page-title">精选 40 件</h1>
      <p className="page-sub">每一件都有由来、价值、故事,以及站在它面前该怎么看。</p>
      <WorksList />
    </main>
  );
}
