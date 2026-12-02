import {
  findAllUsers,
  updateUserStatus,
} from "../repositories/userRepository.js";

import AppError from "../errors/AppError.js";

export async function getAllUsers() {
  return findAllUsers();
}

export async function updateUserActiveStatus(id, isActive) {
  const user = await updateUserStatus(id, isActive);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
}
