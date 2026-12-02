import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { validate } from "../middleware/validate.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/authorizeRole.js";

import { updateUserStatusSchema } from "../validators/adminSchemas.js";

import {
  getAllUsers,
  updateUserStatus,
} from "../controllers/adminController.js";

const router = express.Router();

// Admin-only routes
router.get(
  "/users",
  authenticateToken,
  authorizeRole("ADMIN"),
  asyncHandler(getAllUsers),
);

router.patch(
  "/users/:id/status",
  authenticateToken,
  authorizeRole("ADMIN"),
  validate(updateUserStatusSchema),
  asyncHandler(updateUserStatus),
);

export default router;
