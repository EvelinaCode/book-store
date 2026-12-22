import { describe, it, expect } from "vitest";
import { recommendationSchema } from "../src/validators/aiSchemas.js";

describe("recommendationSchema", () => {
  it("accepts a valid message", () => {
    const result = recommendationSchema.safeParse({
      message: "I love mystery books",
    });

    expect(result.success).toBe(true);
  });

  it("trims whitespace from the message", () => {
    const result = recommendationSchema.safeParse({
      message: "  I love mystery books  ",
    });

    expect(result.success).toBe(true);
    expect(result.data.message).toBe("I love mystery books");
  });

  it("rejects an empty message", () => {
    const result = recommendationSchema.safeParse({
      message: "   ",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a message longer than 1000 characters", () => {
    const result = recommendationSchema.safeParse({
      message: "a".repeat(1001),
    });

    expect(result.success).toBe(false);
  });

  it("rejects a missing message", () => {
    const result = recommendationSchema.safeParse({});

    expect(result.success).toBe(false);
  });
});
