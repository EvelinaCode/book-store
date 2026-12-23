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
  removeCartItem,
  clearCart,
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
router.delete(
  "/items/:bookId",
  authenticateToken,
  asyncHandler(removeCartItem),
);
router.delete("/", authenticateToken, asyncHandler(clearCart));
export default router;
