import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  user: {
    findMany: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock("../src/config/prisma.js", () => ({
  default: prismaMock,
}));

import {
  findAllUsers,
  updateUserStatus,
} from "../src/repositories/userRepository.js";

describe("userRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("findAllUsers", () => {
    it("should return users without password fields", async () => {
      const mockUsers = [
        {
          id: 1,
          email: "user@example.com",
          role: "USER",
          isActive: true,
          createdAt: new Date("2026-01-01"),
        },
      ];

      prismaMock.user.findMany.mockResolvedValue(mockUsers);

      const result = await findAllUsers();

      expect(prismaMock.user.findMany).toHaveBeenCalledWith({
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: {
          id: "asc",
        },
      });

      expect(result).toEqual(mockUsers);
      expect(result[0]).not.toHaveProperty("password");
    });
  });

  describe("updateUserStatus", () => {
    it("should update user active status", async () => {
      const updatedUser = {
        id: 1,
        email: "user@example.com",
        role: "USER",
        isActive: false,
        createdAt: new Date("2026-01-01"),
      };

      prismaMock.user.update.mockResolvedValue(updatedUser);

      const result = await updateUserStatus(1, false);

      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { isActive: false },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

      expect(result).toEqual(updatedUser);
    });

    it("should return null when user does not exist", async () => {
      prismaMock.user.update.mockRejectedValue({ code: "P2025" });

      const result = await updateUserStatus(999, false);

      expect(result).toBeNull();
    });

    it("should rethrow unexpected database errors", async () => {
      const dbError = new Error("Database connection failed");

      prismaMock.user.update.mockRejectedValue(dbError);

      await expect(updateUserStatus(1, false)).rejects.toBe(dbError);
    });
  });
});
