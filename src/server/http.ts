import { AppError } from "./errors.js";

interface RateBucket {
  startedAt: number;
  count: number;
}

const rateBuckets = new Map<string, RateBucket>();

export function rateLimitResponse(
  request: Request,
  name: string,
  maxRequests: number,
  windowMs: number,
): Response | null {
  const address =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const key = `${name}:${address}`;
  const now = Date.now();
  const current = rateBuckets.get(key);

  if (!current || now - current.startedAt >= windowMs) {
    rateBuckets.set(key, { startedAt: now, count: 1 });
  } else {
    current.count += 1;
    if (current.count > maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - current.startedAt)) / 1000));
      return Response.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many requests. Please try again later.",
            retryAfterSeconds,
          },
        },
        { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
      );
    }
  }

  if (rateBuckets.size > 5000) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (now - bucket.startedAt > 24 * 60 * 60 * 1000) rateBuckets.delete(bucketKey);
    }
  }
  return null;
}

export async function readJsonBody<T>(request: Request, schema: { safeParse: (data: unknown) => { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } } }): Promise<T> {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    throw new AppError("UNSUPPORTED_MEDIA_TYPE", 415, "Content-Type must be application/json");
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > 256 * 1024) {
    throw new AppError("PAYLOAD_TOO_LARGE", 413, "Request entity exceeds 256kb limit");
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new AppError("VALIDATION", 400, "Invalid JSON request body");
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new AppError("VALIDATION", 400, "Invalid request body", {
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  return parsed.data;
}

export function apiErrorResponse(error: unknown): Response {
  if (error instanceof AppError) {
    return Response.json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.details === undefined ? {} : { details: error.details }),
        },
      },
      { status: error.status },
    );
  }

  console.error("ClearBreath request failed", error);
  return Response.json(
    { error: { code: "INTERNAL", message: "Internal server error" } },
    { status: 500 },
  );
}

export function apiBaseLimit(request: Request): Response | null {
  return rateLimitResponse(request, "api-base-minute", 120, 60_000);
}