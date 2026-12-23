import { test, expect } from "../fixtures/userFixture.js";
import prisma from "../../src/config/prisma.js";
import { validBook } from "../data/bookData.js";

test.describe("DELETE /api/cart/items/:bookId", () => {
  test("removes an item from the user's cart", async ({
    request,
    testUser,
  }) => {
    const book = await prisma.book.create({
      data: {
        ...validBook,
        isbn: `978-${Date.now()}`,
      },
    });

    try {
      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      await prisma.cart.create({
        data: {
          userId: user.id,
          items: {
            create: {
              bookId: book.id,
              quantity: 2,
            },
          },
        },
      });

      const response = await request.delete(`/api/cart/items/${book.id}`, {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
        },
      });

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body.message).toBe("Cart item removed successfully");

      const cartItem = await prisma.cartItem.findFirst({
        where: {
          cart: { userId: user.id },
          bookId: book.id,
        },
      });

      expect(cartItem).toBeNull();
    } finally {
      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      await prisma.cart.deleteMany({
        where: { userId: user.id },
      });

      await prisma.book.delete({
        where: { id: book.id },
      });
    }
  });

  test("returns 404 when the book is not in the user's cart", async ({
    request,
    testUser,
  }) => {
    const book = await prisma.book.create({
      data: {
        ...validBook,
        isbn: `978-${Date.now()}`,
      },
    });

    try {
      const response = await request.delete(`/api/cart/items/${book.id}`, {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
        },
      });

      expect(response.status()).toBe(404);

      const body = await response.json();
      expect(body.error).toBe("Cart item not found");
    } finally {
      await prisma.book.delete({
        where: { id: book.id },
      });
    }
  });

  test("rejects request without authentication", async ({ request }) => {
    const response = await request.delete("/api/cart/items/1");

    expect(response.status()).toBe(401);
  });
});
