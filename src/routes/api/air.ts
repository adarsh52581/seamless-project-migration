import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getCityById } from "@/domain/data/cities";

const coordinatesSchema = z.object({
  lat: z.coerce.number().finite(),
  lon: z.coerce.number().finite(),
});
const cityIdSchema = z.string().min(1);

const LAT_MIN = 6;
const LAT_MAX = 37.5;
const LON_MIN = 68;
const LON_MAX = 97.5;

export const Route = createFileRoute("/api/air")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { apiBaseLimit, rateLimitResponse, apiErrorResponse } = await import("@/server/http");
        const limited = apiBaseLimit(request) ?? rateLimitResponse(request, "air-minute", 60, 60_000);
        if (limited) return limited;

        try {
          const query = new URL(request.url).searchParams;
          const cityId = query.get("cityId");
          if (cityId !== null) {
            const parsedId = cityIdSchema.safeParse(cityId);
            if (!parsedId.success) {
              const { AppError } = await import("@/server/errors");
              throw new AppError("VALIDATION", 400, "Invalid cityId parameter");
            }
            const city = getCityById(parsedId.data);
            if (!city) {
              const { AppError } = await import("@/server/errors");
              throw new AppError("OUT_OF_COVERAGE", 422, `Unknown city: ${parsedId.data}`);
            }
            const { getClearBreathServices } = await import("@/server/clearbreath.server");
            const { airService } = getClearBreathServices();
            return Response.json(await airService.getAirReport({
              lat: city.lat,
              lon: city.lon,
              label: city.name,
              cityId: city.id,
            }));
          }

          const latValue = query.get("lat");
          const lonValue = query.get("lon");
          if (latValue === null || lonValue === null) {
            const { AppError } = await import("@/server/errors");
            throw new AppError("VALIDATION", 400, "Provide either cityId or lat and lon query parameters.");
          }
          const parsed = coordinatesSchema.safeParse({ lat: latValue, lon: lonValue });
          if (!parsed.success) {
            const { AppError } = await import("@/server/errors");
            throw new AppError("VALIDATION", 400, "lat and lon must be valid numbers");
          }
          const { lat, lon } = parsed.data;
          if (lat < LAT_MIN || lat > LAT_MAX || lon < LON_MIN || lon > LON_MAX) {
            const { AppError } = await import("@/server/errors");
            throw new AppError(
              "OUT_OF_COVERAGE",
              422,
              "Coordinates are outside the supported coverage area (India).",
            );
          }
          const { getClearBreathServices } = await import("@/server/clearbreath.server");
          const { airService } = getClearBreathServices();
          return Response.json(await airService.getAirReport({
            lat,
            lon,
            label: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
          }));
        } catch (error: unknown) {
          return apiErrorResponse(error);
        }
      },
    },
  },
});