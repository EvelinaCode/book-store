import { test, expect } from "../fixtures/userFixture.js";
import prisma from "../../src/config/prisma.js";
import { validBook } from "../data/bookData.js";

test.describe("PATCH /api/cart/items/:bookId", () => {
  test("updates the quantity of an item in the user's cart", async ({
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

      const response = await request.patch(`/api/cart/items/${book.id}`, {
        data: { quantity: 4 },
        headers: {
          Authorization: `Bearer ${testUser.token}`,
        },
      });

      expect(response.status()).toBe(200);

      const body = await response.json();

      expect(body.bookId).toBe(book.id);
      expect(body.quantity).toBe(4);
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
      const response = await request.patch(`/api/cart/items/${book.id}`, {
        data: { quantity: 3 },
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
  test("rejects quantity greater than available stock", async ({
    request,
    testUser,
  }) => {
    const book = await prisma.book.create({
      data: {
        ...validBook,
        stock: 5,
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

      const response = await request.patch(`/api/cart/items/${book.id}`, {
        data: { quantity: 6 },
        headers: {
          Authorization: `Bearer ${testUser.token}`,
        },
      });

      expect(response.status()).toBe(400);

      const body = await response.json();
      expect(body.error).toBe("Not enough stock available");

      const cartItem = await prisma.cartItem.findFirst({
        where: {
          cart: { userId: user.id },
          bookId: book.id,
        },
      });

      expect(cartItem.quantity).toBe(2);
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
  test("rejects request without authentication", async ({ request }) => {
    const response = await request.patch("/api/cart/items/1", {
      data: { quantity: 2 },
    });

    expect(response.status()).toBe(401);
  });
  test("rejects quantity of zero", async ({ request, testUser }) => {
    const response = await request.patch("/api/cart/items/1", {
      data: { quantity: 0 },
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(400);
  });
  test("rejects non-integer quantity", async ({ request, testUser }) => {
    const response = await request.patch("/api/cart/items/1", {
      data: { quantity: 1.5 },
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(400);
  });
});
