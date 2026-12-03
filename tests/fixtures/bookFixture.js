import { test as base, expect } from "./adminFixture.js";
import { validBook } from "../data/bookData.js";

export const test = base.extend({
  book: async ({ request, admin }, use) => {
    const response = await request.post("/api/books", {
      data: validBook,
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    if (response.status() !== 201) {
      throw new Error("Failed to create test book");
    }

    const book = await response.json();

    try {
      await use(book);
    } finally {
      await request.delete(`/api/books/${book.id}`, {
        headers: {
          Authorization: `Bearer ${admin.token}`,
        },
      });
    }
  },

  sortingBooks: async ({ request, admin }, use) => {
    const booksToCreate = [
      {
        title: "Alpha Sorting Book",
        author: "Test Author",
        category: "Sorting Test",
        priceAgorot: 1000,
        stock: 1,
        isbn: "978-0132350885",
      },
      {
        title: "Bravo Sorting Book",
        author: "Another Author",
        category: "Sorting Test",
        priceAgorot: 2000,
        stock: 1,
        isbn: "978-0132350886",
      },
      {
        title: "Charlie Sorting Book",
        author: "Test Author",
        category: "Sorting Test",
        priceAgorot: 3000,
        stock: 0,
        isbn: "978-0132350887",
      },
    ];

    const createdBooks = [];

    try {
      for (const bookData of booksToCreate) {
        const response = await request.post("/api/books", {
          data: bookData,
          headers: {
            Authorization: `Bearer ${admin.token}`,
          },
        });

        if (response.status() !== 201) {
          throw new Error("Failed to create sorting test book");
        }

        createdBooks.push(await response.json());
      }

      await use(createdBooks);
    } finally {
      await Promise.all(
        createdBooks.map((book) =>
          request.delete(`/api/books/${book.id}`, {
            headers: {
              Authorization: `Bearer ${admin.token}`,
            },
          }),
        ),
      );
    }
  },
});

export { expect };
