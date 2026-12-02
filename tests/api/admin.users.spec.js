import { test as adminTest, expect } from "../fixtures/adminFixture.js";
import {
  test as userTest,
  expect as userExpect,
} from "../fixtures/userFixture.js";

import prisma from "../../src/config/prisma.js";

// GET /api/admin/users

adminTest("admin can get all users", async ({ request, admin }) => {
  const response = await request.get("/api/admin/users", {
    headers: {
      Authorization: `Bearer ${admin.token}`,
    },
  });

  expect(response.status()).toBe(200);

  const users = await response.json();

  expect(Array.isArray(users)).toBe(true);
  expect(users.length).toBeGreaterThan(0);
  expect(users.some((user) => user.email === admin.email)).toBe(true);

  for (const user of users) {
    expect(user).not.toHaveProperty("password");
    expect(user).not.toHaveProperty("passwordHash");
  }
});

userTest("regular user cannot get all users", async ({ request, testUser }) => {
  const response = await request.get("/api/admin/users", {
    headers: {
      Authorization: `Bearer ${testUser.token}`,
    },
  });

  userExpect(response.status()).toBe(403);
});

// PATCH /api/admin/users/:id/status

adminTest("admin can deactivate a user", async ({ request, admin }) => {
  const email = `status-test-${Date.now()}@example.com`;

  try {
    const registerResponse = await request.post("/api/auth/register", {
      data: {
        name: "Status Test User",
        email,
        password: "CorrectPassword123",
      },
    });

    expect(registerResponse.status()).toBe(201);

    const registerBody = await registerResponse.json();

    const response = await request.patch(
      `/api/admin/users/${registerBody.id}/status`,
      {
        headers: {
          Authorization: `Bearer ${admin.token}`,
        },
        data: {
          isActive: false,
        },
      },
    );

    expect(response.status()).toBe(200);

    const updatedUser = await response.json();

    expect(updatedUser.id).toBe(registerBody.id);
    expect(updatedUser.isActive).toBe(false);
  } finally {
    await prisma.user.deleteMany({
      where: { email },
    });
  }
});

adminTest("admin can reactivate a user", async ({ request, admin }) => {
  const email = `reactivate-test-${Date.now()}@example.com`;

  try {
    const registerResponse = await request.post("/api/auth/register", {
      data: {
        name: "Reactivate Test User",
        email,
        password: "CorrectPassword123",
      },
    });

    expect(registerResponse.status()).toBe(201);

    const registerBody = await registerResponse.json();

    const response = await request.patch(
      `/api/admin/users/${registerBody.id}/status`,
      {
        headers: {
          Authorization: `Bearer ${admin.token}`,
        },
        data: {
          isActive: true,
        },
      },
    );

    expect(response.status()).toBe(200);

    const updatedUser = await response.json();

    expect(updatedUser.id).toBe(registerBody.id);
    expect(updatedUser.isActive).toBe(true);
  } finally {
    await prisma.user.deleteMany({
      where: { email },
    });
  }
});

userTest(
  "regular user cannot update another user's status",
  async ({ request, testUser, db }) => {
    const targetEmail = `target-user-${Date.now()}@example.com`;

    const target = await db.user.create({
      data: {
        name: "Target User",
        email: targetEmail,
        password: "CorrectPassword123",
      },
    });

    try {
      const response = await request.patch(
        `/api/admin/users/${target.id}/status`,
        {
          headers: {
            Authorization: `Bearer ${testUser.token}`,
          },
          data: {
            isActive: false,
          },
        },
      );

      expect(response.status()).toBe(403);
    } finally {
      await db.user.delete({
        where: { id: target.id },
      });
    }
  },
);

adminTest("rejects invalid isActive value", async ({ request, admin }) => {
  const response = await request.patch("/api/admin/users/1/status", {
    headers: {
      Authorization: `Bearer ${admin.token}`,
    },
    data: {
      isActive: "false",
    },
  });

  expect(response.status()).toBe(400);
});

adminTest(
  "rejects additional fields in update status request",
  async ({ request, admin }) => {
    const response = await request.patch("/api/admin/users/1/status", {
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
      data: {
        isActive: false,
        role: "ADMIN",
      },
    });

    expect(response.status()).toBe(400);
  },
);

adminTest("rejects invalid user ID", async ({ request, admin }) => {
  const response = await request.patch("/api/admin/users/abc/status", {
    headers: {
      Authorization: `Bearer ${admin.token}`,
    },
    data: {
      isActive: false,
    },
  });

  expect(response.status()).toBe(400);
});
adminTest(
  "returns 404 when user does not exist",
  async ({ request, admin }) => {
    const response = await request.patch("/api/admin/users/999999999/status", {
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
      data: {
        isActive: false,
      },
    });

    expect(response.status()).toBe(404);
  },
);
adminTest("unauthenticated user cannot get all users", async ({ request }) => {
  const response = await request.get("/api/admin/users");

  expect(response.status()).toBe(401);
});

adminTest(
  "deactivated user cannot access protected routes with an existing token",
  async ({ request, admin }) => {
    const email = `blocked-user-${Date.now()}@example.com`;
    const password = "CorrectPassword123";

    try {
      // Register user
      const registerResponse = await request.post("/api/auth/register", {
        data: {
          name: "Blocked User",
          email,
          password,
        },
      });

      expect(registerResponse.status()).toBe(201);

      const registeredUser = await registerResponse.json();

      // Login before deactivation
      const loginResponse = await request.post("/api/auth/login", {
        data: { email, password },
      });

      expect(loginResponse.status()).toBe(200);

      const { token } = await loginResponse.json();

      // Admin deactivates the user
      const deactivateResponse = await request.patch(
        `/api/admin/users/${registeredUser.id}/status`,
        {
          headers: {
            Authorization: `Bearer ${admin.token}`,
          },
          data: {
            isActive: false,
          },
        },
      );

      expect(deactivateResponse.status()).toBe(200);

      // User tries to access a protected route with the old token
      const meResponse = await request.get("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      expect(meResponse.status()).toBe(401);
    } finally {
      await prisma.user.deleteMany({
        where: { email },
      });
    }
  },
);
