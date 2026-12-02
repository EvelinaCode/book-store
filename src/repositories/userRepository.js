import prisma from "../config/prisma.js";

export function findUserByEmail(email) {
  return prisma.user.findUnique({
    where: { email },
  });
}

export function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      role: true,
      isActive: true,
    },
  });
}

export function createUser(data) {
  return prisma.user.create({
    data,
  });
}

export function findAllUsers() {
  return prisma.user.findMany({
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
}

export async function updateUserStatus(id, isActive) {
  try {
    return await prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  } catch (error) {
    if (error.code === "P2025") {
      return null;
    }

    throw error;
  }
}
