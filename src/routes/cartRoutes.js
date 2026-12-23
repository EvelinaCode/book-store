import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  addCartItemSchema,
  updateCartItemSchema,
} from "../validators/cartSchemas.js";
import {
  addItemToCart,
  getCart,
  updateCartItem,
} from "../controllers/cartController.js";
const router = express.Router();

router.get("/", authenticateToken, asyncHandler(getCart));
router.post(
  "/items",
  authenticateToken,
  validate(addCartItemSchema),
  asyncHandler(addItemToCart),
);
router.patch(
  "/items/:bookId",
  authenticateToken,
  validate(updateCartItemSchema),
  asyncHandler(updateCartItem),
);
export default router;
