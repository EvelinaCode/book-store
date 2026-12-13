import { test, expect } from "../fixtures/userFixture.js";
import prisma from "../../src/config/prisma.js";
import { validBook } from "../data/bookData.js";

test.describe("POST /api/cart/items", () => {
  test("adds a book to the user's cart", async ({ request, testUser }) => {
    const book = await prisma.book.create({
      data: {
        ...validBook,
        isbn: `978-${Date.now()}`,
      },
    });

    try {
      const response = await request.post("/api/cart/items", {
        data: {
          bookId: book.id,
          quantity: 2,
        },
        headers: {
          Authorization: `Bearer ${testUser.token}`,
        },
      });

      expect(response.status()).toBe(201);

      const cartItem = await response.json();

      expect(cartItem.bookId).toBe(book.id);
      expect(cartItem.quantity).toBe(2);
    } finally {
      await prisma.cart.deleteMany({
        where: {
          userId: (
            await prisma.user.findUnique({
              where: { email: testUser.email },
            })
          ).id,
        },
      });

      await prisma.book.delete({
        where: { id: book.id },
      });
    }
  });

  test("increases quantity when the same book is added again", async ({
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
      const headers = {
        Authorization: `Bearer ${testUser.token}`,
      };

      const firstResponse = await request.post("/api/cart/items", {
        data: {
          bookId: book.id,
          quantity: 2,
        },
        headers,
      });

      expect(firstResponse.status()).toBe(201);

      const secondResponse = await request.post("/api/cart/items", {
        data: {
          bookId: book.id,
          quantity: 3,
        },
        headers,
      });

      expect(secondResponse.status()).toBe(201);

      const cartItem = await secondResponse.json();

      expect(cartItem.bookId).toBe(book.id);
      expect(cartItem.quantity).toBe(5);

      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      const cartItemsCount = await prisma.cartItem.count({
        where: { cart: { userId: user.id } },
      });

      expect(cartItemsCount).toBe(1);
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

  test("rejects adding an item without authentication", async ({ request }) => {
    const response = await request.post("/api/cart/items", {
      data: {
        bookId: 1,
        quantity: 1,
      },
    });

    expect(response.status()).toBe(401);
  });

  test("rejects adding more books than available stock", async ({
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
      const response = await request.post("/api/cart/items", {
        data: {
          bookId: book.id,
          quantity: 6,
        },
        headers: {
          Authorization: `Bearer ${testUser.token}`,
        },
      });

      expect(response.status()).toBe(400);

      const body = await response.json();
      expect(body.error).toBe("Not enough stock available");
    } finally {
      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      await prisma.cart.deleteMany({
        where: { userId: user.id },
      });

      await prisma.book.delete({ where: { id: book.id } });
    }
  });

  test("rejects increasing quantity beyond available stock", async ({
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
      const headers = {
        Authorization: `Bearer ${testUser.token}`,
      };

      const firstResponse = await request.post("/api/cart/items", {
        data: { bookId: book.id, quantity: 3 },
        headers,
      });

      expect(firstResponse.status()).toBe(201);

      const secondResponse = await request.post("/api/cart/items", {
        data: { bookId: book.id, quantity: 3 },
        headers,
      });

      expect(secondResponse.status()).toBe(400);

      const body = await secondResponse.json();
      expect(body.error).toBe("Not enough stock available");

      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      const cartItem = await prisma.cartItem.findUnique({
        where: {
          cartId_bookId: {
            cartId: (
              await prisma.cart.findUnique({
                where: { userId: user.id },
              })
            ).id,
            bookId: book.id,
          },
        },
      });

      expect(cartItem.quantity).toBe(3);
    } finally {
      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      await prisma.cart.deleteMany({
        where: { userId: user.id },
      });

      await prisma.book.delete({ where: { id: book.id } });
    }
  });

  test("rejects request when bookId is missing", async ({
    request,
    testUser,
  }) => {
    const response = await request.post("/api/cart/items", {
      data: { quantity: 1 },
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(400);
  });

  test("rejects request when bookId is negative", async ({
    request,
    testUser,
  }) => {
    const response = await request.post("/api/cart/items", {
      data: { bookId: -1, quantity: 1 },
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(400);
  });

  test("rejects request when quantity is missing", async ({
    request,
    testUser,
  }) => {
    const response = await request.post("/api/cart/items", {
      data: { bookId: 1 },
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(400);
  });

  test("rejects request when quantity is zero", async ({
    request,
    testUser,
  }) => {
    const response = await request.post("/api/cart/items", {
      data: { bookId: 1, quantity: 0 },
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(400);
  });

  test("rejects request when quantity is not an integer", async ({
    request,
    testUser,
  }) => {
    const response = await request.post("/api/cart/items", {
      data: { bookId: 1, quantity: 1.5 },
      headers: {
        Authorization: `Bearer ${testUser.token}`,
      },
    });

    expect(response.status()).toBe(400);
  });
});
