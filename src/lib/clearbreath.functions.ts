import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { CITIES, getCityById } from "@/domain/data/cities";
import { locationRefSchema } from "@/shared/schemas";

export const getDashboardBootstrap = createServerFn({ method: "GET" }).handler(async () => {
  const city = getCityById("delhi");
  if (!city) throw new Error("The default city is unavailable");

  const { getClearBreathServices } = await import("@/server/clearbreath.server");
  const { airService } = getClearBreathServices();
  const [air, cities] = await Promise.all([
    airService.getAirReport({ lat: city.lat, lon: city.lon, label: city.name, cityId: city.id }),
    Promise.resolve(CITIES.map(({ id, name, state, lat, lon, ncr }) => ({ id, name, state, lat, lon, ncr }))),
  ]);

  return { air, cities };
});

export const getAirReport = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ location: locationRefSchema }).parse(input))
  .handler(async ({ data }) => {
    const { getClearBreathServices } = await import("@/server/clearbreath.server");
    const { airService } = getClearBreathServices();
    if ("cityId" in data.location) {
      const city = getCityById(data.location.cityId);
      if (!city) {
        const { AppError } = await import("@/server/errors");
        throw new AppError("OUT_OF_COVERAGE", 422, `Unknown city: ${data.location.cityId}`);
      }
      return airService.getAirReport({ lat: city.lat, lon: city.lon, label: city.name, cityId: city.id });
    }

    const { lat, lon } = data.location;
    if (lat < 6 || lat > 37.5 || lon < 68 || lon > 97.5) {
      const { AppError } = await import("@/server/errors");
      throw new AppError("OUT_OF_COVERAGE", 422, "Coordinates are outside the supported coverage area (India).");
    }
    return airService.getAirReport({ lat, lon, label: `${lat.toFixed(4)}, ${lon.toFixed(4)}` });
  });