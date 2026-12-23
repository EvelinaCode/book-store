import { z } from "zod";

const addCartItemSchema = z.object({
  bookId: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().positive(),
});
export { addCartItemSchema, updateCartItemSchema };
