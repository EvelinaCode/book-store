import { Router } from "express";
import { recommendBooks } from "../controllers/aiController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { validate } from "../middleware/validate.js";
import { recommendationSchema } from "../validators/aiSchemas.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
const router = Router();

router.post(
  "/recommendations",
  authenticateToken,
  validate(recommendationSchema),
  asyncHandler(recommendBooks),
);

export default router;
