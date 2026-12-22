import { test, expect } from "../fixtures/userFixture.js";

test.describe("AI book recommendations API", () => {
  test("returns 401 when user is not authenticated", async ({ request }) => {
    const response = await request.post("/api/ai/recommendations", {
      data: {
        message: "I like mystery books",
      },
    });

    expect(response.status()).toBe(401);
  });

  test("returns 400 when message is missing", async ({ request, testUser }) => {
    const response = await request.post("/api/ai/recommendations", {
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
      data: {},
    });

    expect(response.status()).toBe(400);
  });

  test("returns 400 when message is empty", async ({ request, testUser }) => {
    const response = await request.post("/api/ai/recommendations", {
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
      data: {
        message: "   ",
      },
    });

    expect(response.status()).toBe(400);
  });

  test("returns 400 when message exceeds 1000 characters", async ({
    request,
    testUser,
  }) => {
    const response = await request.post("/api/ai/recommendations", {
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
      data: {
        message: "a".repeat(1001),
      },
    });

    expect(response.status()).toBe(400);
  });
});
