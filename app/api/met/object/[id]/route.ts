import { fetchMetObject } from "@/lib/met";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) {
    return Response.json({ error: "bad id" }, { status: 400 });
  }
  const obj = await fetchMetObject(n);
  if (!obj) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(obj, {
    headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
  });
}
