import type { NextRequest } from "next/server";
import { searchMet } from "@/lib/met";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim().slice(0, 100);
  if (!q) return Response.json({ total: 0, objectIDs: [] });
  const onView = sp.get("onView") !== "0";
  const offset = Math.max(0, Number(sp.get("offset") || 0) | 0);
  const limit = Math.min(30, Math.max(1, Number(sp.get("limit") || 20) | 0));
  const r = await searchMet(q, onView, offset, limit);
  return Response.json(r, {
    headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" },
  });
}
