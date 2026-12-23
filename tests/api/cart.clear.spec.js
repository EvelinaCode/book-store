import { test, expect } from "../fixtures/userFixture.js";
import prisma from "../../src/config/prisma.js";
import { validBook } from "../data/bookData.js";

test.describe("DELETE /api/cart", () => {
  test("clears all items from the user's cart", async ({
    request,
    testUser,
  }) => {
    const books = await prisma.book.createManyAndReturn({
      data: [1, 2].map((number) => ({
        ...validBook,
        title: `${validBook.title} ${number}`,
        isbn: `978-${Date.now()}-${number}`,
      })),
    });

    try {
      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      const cart = await prisma.cart.create({
        data: {
          userId: user.id,
          items: {
            create: books.map((book) => ({
              bookId: book.id,
              quantity: 1,
            })),
          },
        },
      });

      const response = await request.delete("/api/cart", {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
        },
      });

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body.message).toBe("Cart cleared successfully");

      const cartItems = await prisma.cartItem.findMany({
        where: { cartId: cart.id },
      });

      expect(cartItems).toHaveLength(0);

      // The cart itself should still exist
      const existingCart = await prisma.cart.findUnique({
        where: { userId: user.id },
      });

      expect(existingCart).not.toBeNull();
    } finally {
      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      await prisma.cart.deleteMany({
        where: { userId: user.id },
      });

      await prisma.book.deleteMany({
        where: {
          id: { in: books.map((book) => book.id) },
        },
      });
    }
  });

  test("successfully clears an empty cart", async ({ request, testUser }) => {
    const response = await request.delete("/api/cart", {
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.message).toBe("Cart cleared successfully");
  });

  test("rejects request without authentication", async ({ request }) => {
    const response = await request.delete("/api/cart");

    expect(response.status()).toBe(401);
  });
});
