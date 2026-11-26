import { generateChatCompletion, GatewayError } from "@lovable.dev/ai-gateway";

import type { AiClient } from "./aiClient.js";
import { AppError } from "../errors.js";
import { logEvent } from "../log.js";

const MODEL = "google/gemini-3.6-flash";

export function createLovableAiClient(): AiClient {
  return {
    async generateJson({ system, user, schema, signal }) {
      try {
        const response = await generateChatCompletion(
          {
            model: MODEL,
            messages: [
              {
                role: "system",
                content: `${system}\n\nReturn JSON only. Match this JSON schema:\n${JSON.stringify(schema)}`,
              },
              { role: "user", content: user },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "clearbreath_response",
                strict: true,
                schema,
              },
            },
            temperature: 0.3,
            max_tokens: 4096,
          },
          { signal },
        );

        const text = response.choices[0]?.message.content;
        if (typeof text !== "string" || text.trim().length === 0) {
          throw new AppError("UPSTREAM_UNAVAILABLE", 502, "AI returned an empty response");
        }
        return text;
      } catch (error: unknown) {
        if (error instanceof AppError) throw error;
        if (error instanceof GatewayError) {
          logEvent("warn", "Lovable AI request failed", {
            code: error.code,
            status: error.httpStatus,
            outcome: error.outcome,
          });
          const isRateLimited = error.httpStatus === 429;
          throw new AppError(
            isRateLimited ? "RATE_LIMITED" : "UPSTREAM_UNAVAILABLE",
            isRateLimited ? 429 : 502,
            "AI explanations are temporarily unavailable",
          );
        }
        throw new AppError("UPSTREAM_UNAVAILABLE", 502, "AI explanations are temporarily unavailable");
      }
    },
  };
}