import { notFound } from "next/navigation";
import TourOverview from "@/components/TourOverview";
import { ROUTES, ROUTES_BY_ID } from "@/data/routes";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => ROUTES.map((r) => ({ id: r.id }));

export async function generateMetadata({ params }: Props) {
  return { title: ROUTES_BY_ID.get((await params).id)?.title };
}

export default async function TourPage({ params }: Props) {
  const { id } = await params;
  if (!ROUTES_BY_ID.has(id)) notFound();
  return <TourOverview id={id} />;
}
