import { describe, expect, it } from "vitest";
import { createOpenAqAdapter } from "./openaq.js";

describe("OpenAQ adapter", () => {
  it("maps latest readings by sensor id and keeps the newest value per pollutant", async () => {
    const payload = {
      results: [
        {
          value: 4.9,
          datetime: { utc: "2026-11-26T04:15:00Z" },
          sensorsId: 12234778,
          locationsId: 6358,
        },
        {
          value: 62.1,
          datetime: { utc: "2026-11-26T03:45:00Z" },
          sensorsId: 17770,
          locationsId: 6358,
        },
        {
          value: 158,
          datetime: { utc: "2026-11-26T04:15:00Z" },
          sensorsId: 12234777,
          locationsId: 6358,
        },
      ],
    };
    const adapter = createOpenAqAdapter({
      fetchFn: async () =>
        new Response(JSON.stringify(payload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    });

    const latest = await adapter.getLatest(6358, [
      { id: 12234778, parameterName: "pm25" },
      { id: 17770, parameterName: "pm25" },
      { id: 12234777, parameterName: "pm10" },
    ]);

    expect(latest.pm25).toEqual({ value: 4.9, atUtc: "2026-11-26T04:15:00Z" });
    expect(latest.pm10).toEqual({ value: 158, atUtc: "2026-11-26T04:15:00Z" });
  });
});