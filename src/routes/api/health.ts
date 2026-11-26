import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { apiBaseLimit } = await import("@/server/http");
        const limited = apiBaseLimit(request);
        if (limited) return limited;
        return Response.json({
          status: "ok",
          version: process.env["APP_VERSION"] ?? "1.0.0",
          time: new Date().toISOString(),
        });
      },
    },
  },
});