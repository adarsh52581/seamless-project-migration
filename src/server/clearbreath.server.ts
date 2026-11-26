import { TypedCache } from "./cache.js";
import { createOpenAqAdapter } from "./adapters/openaq.js";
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

function createOpenAqGatewayFetch(): typeof fetch {
  return async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const sourceUrl =
      typeof input === "string"
        ? new URL(input)
        : input instanceof URL
          ? input
          : new URL(input.url);

    if (sourceUrl.origin !== "https://api.openaq.org") {
      throw new Error("Unexpected OpenAQ request host");
    }

    const lovableApiKey = process.env["LOVABLE_API_KEY"];
    const openAqConnectionKey = process.env["UDC_OPENAQ_API_KEY"];
    if (!lovableApiKey || !openAqConnectionKey) {
      throw new Error("OpenAQ connection is not configured");
    }

    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    headers.set("Authorization", `Bearer ${lovableApiKey}`);
    headers.set("X-Connection-Api-Key", openAqConnectionKey);
    headers.delete("X-API-Key");

    const gatewayUrl =
      `https://connector-gateway.lovable.dev/udc_openaq${sourceUrl.pathname}` +
      sourceUrl.search;
    return fetch(gatewayUrl, { ...init, headers });
  };
}

export function getClearBreathServices() {
  const ai = createLovableAiClient();
  const airService = createAirService({
    openaq: createOpenAqAdapter({ fetchFn: createOpenAqGatewayFetch() }),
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