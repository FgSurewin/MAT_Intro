import { notFound } from "next/navigation";
import TourStop from "@/components/TourStop";
import { ROUTES, ROUTES_BY_ID } from "@/data/routes";
import { stopsOf } from "@/lib/tour";

export const generateStaticParams = () => ROUTES.flatMap((r) => stopsOf(r).map((s) => ({ id: r.id, n: String(s.n) })));

export default async function TourStopPage({ params }: { params: Promise<{ id: string; n: string }> }) {
  const { id, n } = await params;
  const route = ROUTES_BY_ID.get(id);
  if (!route || !stopsOf(route).some((s) => String(s.n) === n)) notFound();
  return <TourStop key={`${id}-${n}`} id={id} n={Number(n)} />;
}
