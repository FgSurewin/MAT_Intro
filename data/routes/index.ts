import type { Route } from "../types";
import { chinaRoute } from "./china";
import { paintingRoute } from "./painting";
import { egyptRoute } from "./egypt";
import { greekRomanRoute } from "./greekroman";

export const ROUTES: Route[] = [chinaRoute, paintingRoute, egyptRoute, greekRomanRoute];

export const ROUTES_BY_ID = new Map(ROUTES.map((r) => [r.id, r]));
