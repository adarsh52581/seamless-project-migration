import { TypedCache } from "./cache.js";
import { createOpenAqAdapter } from "./adapters/openaq.js";
import { createGoogleAqAdapter } from "./adapters/googleAirQuality.js";
import { createOpenMeteoAdapter } from "./adapters/openMeteo.js";
import { createAirService } from "./services/airService.js";
import {
  createPlanService,
  type CachedPlanEntry,
} from "./services/planService.js";
import {
  createIaqService,
  type CachedIaqEntry,
} from "./services/iaqService.js";
import { createLovableAiClient } from "./ai/lovableGateway.js";
import type { AirReport } from "../shared/schemas.js";

const MODEL_NAME = "gemini-3.6-flash";
const airCache = new TypedCache<AirReport>(200);
const planCache = new TypedCache<CachedPlanEntry>(100);
const planLastGoodCache = new TypedCache<CachedPlanEntry>(100);
const iaqCache = new TypedCache<CachedIaqEntry>(100);
const iaqLastGoodCache = new TypedCache<CachedIaqEntry>(100);

export function getClearBreathServices() {
  const openAqKey = process.env["OPENAQ_API_KEY"] ?? "";
  const googleAirKey = process.env["GOOGLE_MAPS_API_KEY"] ?? "";
  const ai = createLovableAiClient();
  const airService = createAirService({
    openaq: createOpenAqAdapter({ apiKey: openAqKey }),
    ...(googleAirKey.trim() ? { google: createGoogleAqAdapter({ apiKey: googleAirKey }) } : {}),
    openMeteo: createOpenMeteoAdapter(),
    cache: airCache,
    clock: () => new Date().toISOString(),
  });
  const stage = process.env["GRAP_STAGE"]?.trim();

  return {
    airService,
    planService: createPlanService({
      airService,
      ai,
      cache: planCache,
      lastGoodCache: planLastGoodCache,
      config: stage ? { geminiModel: MODEL_NAME, grapStage: stage } : { geminiModel: MODEL_NAME },
      clock: () => new Date().toISOString(),
    }),
    iaqService: createIaqService({
      airService,
      ai,
      cache: iaqCache,
      lastGoodCache: iaqLastGoodCache,
      config: { geminiModel: MODEL_NAME },
      clock: () => new Date().toISOString(),
    }),
  };
}