import type { Route } from "../types";
import { chinaRoute } from "./china";
import { paintingRoute } from "./painting";

export const ROUTES: Route[] = [chinaRoute, paintingRoute];

export const ROUTES_BY_ID = new Map(ROUTES.map((r) => [r.id, r]));
