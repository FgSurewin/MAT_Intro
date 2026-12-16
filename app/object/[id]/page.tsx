import { ALL_WORKS, WORKS_BY_ID } from "@/data/works";
import GuideView from "@/components/GuideView";
import MetObjectView from "@/components/MetObjectView";

export function generateStaticParams() {
  return ALL_WORKS.map((w) => ({ id: String(w.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const w = WORKS_BY_ID.get(Number(id));
  return { title: w ? `${w.title} · 大都会导览` : "展品 · 大都会导览" };
}

export default async function ObjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  const w = WORKS_BY_ID.get(n);
  return w ? <GuideView w={w} /> : <MetObjectView id={n} />;
}
