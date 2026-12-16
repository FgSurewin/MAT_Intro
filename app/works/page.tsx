import WorksList from "@/components/WorksList";
import { ALL_WORKS } from "@/data/works";

export const metadata = { title: "精选 · 大都会导览" };

export default function WorksPage() {
  return (
    <main>
      <h1 className="page-title wall-title">精选 {ALL_WORKS.length} 件</h1>
      <WorksList />
    </main>
  );
}
