import { beforeEach, describe, expect, it, vi } from "vitest";

const repositoryMock = vi.hoisted(() => ({
  findAllUsers: vi.fn(),
  updateUserStatus: vi.fn(),
}));

vi.mock("../src/repositories/userRepository.js", () => ({
  findAllUsers: repositoryMock.findAllUsers,
  updateUserStatus: repositoryMock.updateUserStatus,
}));

import {
  getAllUsers,
  updateUserActiveStatus,
} from "../src/services/adminService.js";

describe("getAllUsers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return all users from repository", async () => {
    const expectedUsers = [
      {
        id: 1,
        email: "user@example.com",
        role: "USER",
        isActive: true,
        createdAt: new Date("2026-01-01"),
      },
    ];

    repositoryMock.findAllUsers.mockResolvedValue(expectedUsers);

    const result = await getAllUsers();

    expect(result).toEqual(expectedUsers);
    expect(repositoryMock.findAllUsers).toHaveBeenCalledTimes(1);
  });
});

describe("updateUserActiveStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should update user active status", async () => {
    const updatedUser = {
      id: 1,
      email: "user@example.com",
      role: "USER",
      isActive: false,
    };

    repositoryMock.updateUserStatus.mockResolvedValue(updatedUser);

    const result = await updateUserActiveStatus(1, false);

    expect(result).toEqual(updatedUser);
    expect(repositoryMock.updateUserStatus).toHaveBeenCalledWith(1, false);
  });

  it("should throw 404 when user does not exist", async () => {
    repositoryMock.updateUserStatus.mockResolvedValue(null);

    await expect(updateUserActiveStatus(999, false)).rejects.toMatchObject({
      message: "User not found",
      statusCode: 404,
    });
  });
});
