import { WORKS } from "@/data/works";
import { zoneForGallery } from "@/lib/galleries";

// A walking order through the must-see works: floor 1 north to south, then floor 2.
const ROUTE_ORDER = ["f1-dendur", "f1-egypt", "f1-arms", "f1-american", "f1-medieval", "f1-eurosculpt", "f1-greek", "f1-rock", "f2-asian", "f2-american", "f2-europaint", "f2-euro19", "f2-modern", "f2-islamic"];
const rank = (gallery: string) => ROUTE_ORDER.indexOf(zoneForGallery(gallery)?.id ?? "");

export const MUST_ROUTE = WORKS.filter((w) => w.mustSee).sort((a, b) => rank(a.gallery) - rank(b.gallery));
