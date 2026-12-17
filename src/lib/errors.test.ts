import { describe, expect, it } from "vitest";
import { z } from "zod";

import { AppError, toErrorResponse } from "@/lib/errors";

describe("toErrorResponse", () => {
  it("returns an actionable client error for invalid application input", async () => {
    const result = z.object({ companyName: z.string().min(2) }).safeParse({
      companyName: "",
    });
    if (result.success) throw new Error("Expected invalid test input.");

    const response = toErrorResponse(result.error);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: {
        code: "invalid_request",
        message: "Check the highlighted fields and try again.",
        details: { fields: ["companyName"] },
      },
    });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("prevents error payloads from being cached", () => {
    const response = toErrorResponse(
      new AppError("Workspace not found.", 404, "workspace_not_found"),
    );

    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("tells rate-limited clients when they may retry", () => {
    const response = toErrorResponse(
      new AppError("Too many requests.", 429, "rate_limited", {
        resetAt: Date.now() + 5_000,
      }),
    );

    expect(Number(response.headers.get("retry-after"))).toBeGreaterThanOrEqual(
      4,
    );
  });

  it("assigns a correlation identifier to every error response", () => {
    const response = toErrorResponse(
      new AppError("Workspace not found.", 404, "workspace_not_found"),
    );

    expect(response.headers.get("x-request-id")).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});
