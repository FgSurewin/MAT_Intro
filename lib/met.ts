// Server-side helpers for The Met Collection API.
// Note: /public/collection/v1/search was retired on 2026-10-01; v1.1/search is paginated.
const BASE = "https://collectionapi.metmuseum.org/public/collection";

export type MetObject = {
  objectID: number;
  isHighlight: boolean;
  isPublicDomain: boolean;
  primaryImage: string;
  primaryImageSmall: string;
  additionalImages: string[];
  department: string;
  objectName: string;
  title: string;
  culture: string;
  period: string;
  dynasty: string;
  artistDisplayName: string;
  artistDisplayBio: string;
  objectDate: string;
  medium: string;
  dimensions: string;
  creditLine: string;
  geographyType?: string;
  country?: string;
  classification: string;
  objectURL: string;
  GalleryNumber: string;
  tags?: { term: string }[] | null;
};

// Trimmed object we send to the browser.
export type MetLite = Pick<
  MetObject,
  | "objectID"
  | "isHighlight"
  | "primaryImage"
  | "primaryImageSmall"
  | "additionalImages"
  | "department"
  | "objectName"
  | "title"
  | "culture"
  | "period"
  | "dynasty"
  | "artistDisplayName"
  | "artistDisplayBio"
  | "objectDate"
  | "medium"
  | "dimensions"
  | "creditLine"
  | "classification"
  | "objectURL"
  | "GalleryNumber"
>;

export async function fetchMetObject(id: number): Promise<MetLite | null> {
  const res = await fetch(`${BASE}/v1/objects/${id}`, {
    next: { revalidate: 60 * 60 * 24 },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;
  const text = await res.text();
  if (!text.startsWith("{")) return null; // rate-limit page is HTML
  const o = JSON.parse(text) as MetObject;
  if (!o.objectID) return null;
  return {
    objectID: o.objectID,
    isHighlight: o.isHighlight,
    primaryImage: o.primaryImage,
    primaryImageSmall: o.primaryImageSmall,
    additionalImages: (o.additionalImages || []).slice(0, 6),
    department: o.department,
    objectName: o.objectName,
    title: o.title,
    culture: o.culture,
    period: o.period,
    dynasty: o.dynasty,
    artistDisplayName: o.artistDisplayName,
    artistDisplayBio: o.artistDisplayBio,
    objectDate: o.objectDate,
    medium: o.medium,
    dimensions: o.dimensions,
    creditLine: o.creditLine,
    classification: o.classification,
    objectURL: o.objectURL,
    GalleryNumber: o.GalleryNumber,
  };
}

export async function searchMet(q: string, onView: boolean, offset: number, limit: number) {
  const params = new URLSearchParams({ q, limit: String(limit), offset: String(offset) });
  if (onView) params.set("isOnView", "true");
  const res = await fetch(`${BASE}/v1.1/search?${params}`, {
    next: { revalidate: 60 * 60 * 6 },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return { total: 0, objectIDs: [] as number[] };
  const text = await res.text();
  if (!text.startsWith("{")) return { total: 0, objectIDs: [] as number[] };
  const j = JSON.parse(text) as { total: number | null; objectIDs: number[] | null };
  return { total: j.total ?? 0, objectIDs: j.objectIDs ?? [] };
}
