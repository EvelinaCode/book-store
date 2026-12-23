import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { addCartItemSchema } from "../validators/cartSchemas.js";
import { addItemToCart, getCart } from "../controllers/cartController.js";
const router = express.Router();

router.get("/", authenticateToken, asyncHandler(getCart));
router.post(
  "/items",
  authenticateToken,
  validate(addCartItemSchema),
  asyncHandler(addItemToCart),
);

export default router;
