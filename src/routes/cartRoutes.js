import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { addCartItemSchema } from "../validators/cartSchemas.js";
import { addItemToCart } from "../controllers/cartController.js";

const router = express.Router();

router.post(
  "/items",
  authenticateToken,
  validate(addCartItemSchema),
  asyncHandler(addItemToCart),
);

export default router;
