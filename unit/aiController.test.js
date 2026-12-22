import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getRecommendations: vi.fn(),
}));

vi.mock("../src/services/aiService.js", () => ({
  getRecommendations: mocks.getRecommendations,
}));

import { recommendBooks } from "../src/controllers/aiController.js";

describe("recommendBooks", () => {
  let req;
  let res;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      body: {
        message: "I like fantasy books",
      },
    };

    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
  });

  it("should return recommendations with status 200", async () => {
    const expectedResult = {
      recommendations: [
        {
          book: {
            id: "book-1",
            title: "The Hobbit",
          },
          reason: "A great fantasy adventure.",
        },
      ],
    };

    mocks.getRecommendations.mockResolvedValue(expectedResult);

    await recommendBooks(req, res);

    expect(mocks.getRecommendations).toHaveBeenCalledWith(
      "I like fantasy books",
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expectedResult);
  });

  it("should propagate service errors", async () => {
    const error = new Error("AI service failed");

    mocks.getRecommendations.mockRejectedValue(error);

    await expect(recommendBooks(req, res)).rejects.toThrow("AI service failed");
  });
});
