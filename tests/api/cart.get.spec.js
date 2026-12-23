import { test, expect } from "../fixtures/userFixture.js";
import prisma from "../../src/config/prisma.js";
import { validBook } from "../data/bookData.js";

test.describe("GET /api/cart", () => {
  test("returns the user's cart with book details", async ({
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

      const cart = await prisma.cart.create({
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

      const response = await request.get("/api/cart", {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
        },
      });

      expect(response.status()).toBe(200);

      const body = await response.json();

      expect(body.id).toBe(cart.id);
      expect(body.items).toHaveLength(1);
      expect(body.items[0].bookId).toBe(book.id);
      expect(body.items[0].quantity).toBe(2);
      expect(body.items[0].book.title).toBe(book.title);
      expect(body.items[0].book.author).toBe(book.author);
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
  test("returns an empty cart when the user has no cart", async ({
    request,
    testUser,
  }) => {
    const user = await prisma.user.findUnique({
      where: { email: testUser.email },
    });

    await prisma.cart.deleteMany({
      where: { userId: user.id },
    });

    const response = await request.get("/api/cart", {
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toEqual({
      items: [],
    });
  });
  test("rejects request without authentication", async ({ request }) => {
    const response = await request.get("/api/cart");

    expect(response.status()).toBe(401);
  });
});
