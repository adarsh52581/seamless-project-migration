import { createFileRoute } from "@tanstack/react-router";
import { planRequestSchema } from "@/shared/schemas";

export const Route = createFileRoute("/api/plan")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { apiBaseLimit, rateLimitResponse, readJsonBody, apiErrorResponse } = await import("@/server/http");
        const limited =
          apiBaseLimit(request) ??
          rateLimitResponse(request, "plan-minute", 10, 60_000) ??
          rateLimitResponse(request, "plan-day", 100, 24 * 60 * 60 * 1000);
        if (limited) return limited;

        try {
          const body = await readJsonBody(request, planRequestSchema);
          const { getClearBreathServices } = await import("@/server/clearbreath.server");
          const { planService } = getClearBreathServices();
          return Response.json(await planService.createPlan(body));
        } catch (error: unknown) {
          return apiErrorResponse(error);
        }
      },
    },
  },
});