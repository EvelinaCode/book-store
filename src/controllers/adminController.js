import {
  getAllUsers as getAllUsersService,
  updateUserActiveStatus as updateUserActiveStatusService,
} from "../services/adminService.js";

import AppError from "../errors/AppError.js";

const getAllUsers = async (req, res) => {
  const users = await getAllUsersService();

  res.json(users);
};

const updateUserStatus = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid user ID", 400);
  }

  const updatedUser = await updateUserActiveStatusService(
    id,
    req.body.isActive,
  );

  res.json(updatedUser);
};

export { getAllUsers, updateUserStatus };
