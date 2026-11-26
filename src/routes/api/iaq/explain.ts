import { createFileRoute } from "@tanstack/react-router";
import { iaqExplainRequestSchema } from "@/shared/schemas";

export const Route = createFileRoute("/api/iaq/explain")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { apiBaseLimit, rateLimitResponse, readJsonBody, apiErrorResponse } = await import("@/server/http");
        const limited =
          apiBaseLimit(request) ??
          rateLimitResponse(request, "iaq-minute", 10, 60_000) ??
          rateLimitResponse(request, "iaq-day", 100, 24 * 60 * 60 * 1000);
        if (limited) return limited;

        try {
          const body = await readJsonBody(request, iaqExplainRequestSchema);
          const { getClearBreathServices } = await import("@/server/clearbreath.server");
          const { iaqService } = getClearBreathServices();
          return Response.json(await iaqService.explainIaq(body));
        } catch (error: unknown) {
          return apiErrorResponse(error);
        }
      },
    },
  },
});