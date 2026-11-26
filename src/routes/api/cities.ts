import { createFileRoute } from "@tanstack/react-router";
import { CITIES } from "@/domain/data/cities";

export const Route = createFileRoute("/api/cities")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { apiBaseLimit } = await import("@/server/http");
        const limited = apiBaseLimit(request);
        if (limited) return limited;
        const cities = CITIES.map(({ id, name, state, lat, lon, ncr }) => ({
          id,
          name,
          state,
          lat,
          lon,
          ncr,
        }));
        return Response.json({ cities });
      },
    },
  },
});