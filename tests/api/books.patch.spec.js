import { test, expect } from "../fixtures/bookFixture.js";

test.describe("PATCH /api/books/:id", () => {
  test("updates only the provided field", async ({ request, book, admin }) => {
    const response = await request.patch(`/api/books/${book.id}`, {
      data: {
        priceAgorot: 9999,
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(200);

    const updatedBook = await response.json();

    expect(updatedBook.priceAgorot).toBe(9999);
    expect(updatedBook.title).toBe(book.title);
    expect(updatedBook.author).toBe(book.author);
    expect(updatedBook.category).toBe(book.category);
    expect(updatedBook.stock).toBe(book.stock);
    expect(updatedBook.isbn).toBe(book.isbn);
    expect(updatedBook.description).toBe(book.description);
  });

  test("updates ISBN", async ({ request, book, admin }) => {
    const newIsbn = "978-0132350997";

    const response = await request.patch(`/api/books/${book.id}`, {
      data: {
        isbn: newIsbn,
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(200);

    const updatedBook = await response.json();

    expect(updatedBook.isbn).toBe(newIsbn);
    expect(updatedBook.title).toBe(book.title);
    expect(updatedBook.priceAgorot).toBe(book.priceAgorot);
  });

  test("updates description", async ({ request, book, admin }) => {
    const newDescription = "Updated book description";

    const response = await request.patch(`/api/books/${book.id}`, {
      data: {
        description: newDescription,
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(200);

    const updatedBook = await response.json();

    expect(updatedBook.description).toBe(newDescription);
    expect(updatedBook.title).toBe(book.title);
    expect(updatedBook.isbn).toBe(book.isbn);
  });

  test("updates multiple fields", async ({ request, book, admin }) => {
    const response = await request.patch(`/api/books/${book.id}`, {
      data: {
        title: "Updated Title",
        priceAgorot: 4999,
        stock: 25,
        description: "Updated description",
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(200);

    const updatedBook = await response.json();

    expect(updatedBook.title).toBe("Updated Title");
    expect(updatedBook.priceAgorot).toBe(4999);
    expect(updatedBook.stock).toBe(25);
    expect(updatedBook.description).toBe("Updated description");

    expect(updatedBook.author).toBe(book.author);
    expect(updatedBook.category).toBe(book.category);
    expect(updatedBook.isbn).toBe(book.isbn);
  });

  test("returns 400 for negative priceAgorot", async ({
    request,
    book,
    admin,
  }) => {
    const response = await request.patch(`/api/books/${book.id}`, {
      data: {
        priceAgorot: -5,
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Validation failed");
    expect(body.details).toContain(
      "Price must be a non-negative integer in agorot",
    );
  });

  test("returns 400 when no fields are provided", async ({
    request,
    book,
    admin,
  }) => {
    const response = await request.patch(`/api/books/${book.id}`, {
      data: {},
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Validation failed");
    expect(body.details).toContain("Provide at least one field to update");
  });

  test("returns 400 when unknown field is provided", async ({
    request,
    book,
    admin,
  }) => {
    const response = await request.patch(`/api/books/${book.id}`, {
      data: {
        rating: 5,
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Validation failed");
    expect(body.details).toContain('Unrecognized key: "rating"');
  });

  test("returns 400 when ISBN is empty", async ({ request, book, admin }) => {
    const response = await request.patch(`/api/books/${book.id}`, {
      data: {
        isbn: "",
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Validation failed");
    expect(body.details).toContain("ISBN cannot be empty");
  });

  test("returns 400 when description is empty", async ({
    request,
    book,
    admin,
  }) => {
    const response = await request.patch(`/api/books/${book.id}`, {
      data: {
        description: "",
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Validation failed");
    expect(body.details).toContain("Description cannot be empty");
  });

  test("returns 409 when ISBN already exists", async ({
    request,
    book,
    admin,
  }) => {
    let secondBookId;

    const headers = {
      Authorization: `Bearer ${admin.token}`,
    };

    try {
      const createResponse = await request.post("/api/books", {
        data: {
          ...book,
          id: undefined,
          title: "Second Test Book",
          isbn: "978-0132350998",
        },
        headers,
      });

      expect(createResponse.status()).toBe(201);

      const secondBook = await createResponse.json();
      secondBookId = secondBook.id;

      const response = await request.patch(`/api/books/${book.id}`, {
        data: {
          isbn: secondBook.isbn,
        },
        headers,
      });

      expect(response.status()).toBe(409);

      const body = await response.json();

      expect(body.error).toBe("A book with this ISBN already exists");
    } finally {
      if (secondBookId) {
        await request.delete(`/api/books/${secondBookId}`, {
          headers,
        });
      }
    }
  });

  test("returns 404 for non-existing book", async ({ request, admin }) => {
    const response = await request.patch("/api/books/999999", {
      data: {
        priceAgorot: 5000,
      },
      headers: {
        Authorization: `Bearer ${admin.token}`,
      },
    });

    expect(response.status()).toBe(404);

    const body = await response.json();

    expect(body.error).toBe("Book not found");
  });
});
