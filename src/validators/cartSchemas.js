import { z } from "zod";

const addCartItemSchema = z.object({
  bookId: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

export { addCartItemSchema };
