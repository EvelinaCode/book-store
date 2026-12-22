import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getBooks: vi.fn(),
  createCompletion: vi.fn(),
  getAIClient: vi.fn(),
}));

vi.mock("../src/services/bookService.js", () => ({
  getBooks: mocks.getBooks,
}));

vi.mock("../src/config/openai.js", () => ({
  getAIClient: mocks.getAIClient,
}));

import { getRecommendations } from "../src/services/aiService.js";

describe("getRecommendations", () => {
  const books = [
    {
      id: "book-1",
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      category: "Fantasy",
      description: "A fantasy adventure",
      priceAgorot: 5000,
      stock: 3,
    },
    {
      id: "book-2",
      title: "The Silent Patient",
      author: "Alex Michaelides",
      category: "Thriller",
      description: "A psychological thriller",
      priceAgorot: 4000,
      stock: 2,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    process.env.OPENROUTER_MODEL = "google/gemini-2.5-flash-lite";

    mocks.getBooks.mockResolvedValue({
      data: books,
      pagination: {
        page: 1,
        limit: 100,
        total: 2,
        totalPages: 1,
      },
    });

    mocks.getAIClient.mockReturnValue({
      chat: {
        completions: {
          create: mocks.createCompletion,
        },
      },
    });
  });

  it("should return recommendations with real book details", async () => {
    mocks.createCompletion.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              recommendations: [
                {
                  bookId: "book-1",
                  reason: "A great fantasy adventure.",
                },
              ],
            }),
          },
        },
      ],
    });

    const result = await getRecommendations("I like fantasy books");

    expect(result.recommendations).toEqual([
      {
        book: books[0],
        reason: "A great fantasy adventure.",
      },
    ]);

    expect(mocks.getBooks).toHaveBeenCalledWith({
      page: 1,
      limit: 100,
      inStock: true,
    });

    expect(mocks.createCompletion).toHaveBeenCalledTimes(1);
  });

  it("should return an empty list when no books are available", async () => {
    mocks.getBooks.mockResolvedValue({
      data: [],
      pagination: {
        page: 1,
        limit: 100,
        total: 0,
        totalPages: 0,
      },
    });

    const result = await getRecommendations("I like fantasy books");

    expect(result).toEqual({
      recommendations: [],
      message: "There are currently no books available.",
    });

    expect(mocks.getAIClient).not.toHaveBeenCalled();
  });

  it("should reject invalid book IDs returned by AI", async () => {
    mocks.createCompletion.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              recommendations: [
                {
                  bookId: "fake-book",
                  reason: "A recommended book.",
                },
                {
                  bookId: "book-1",
                  reason: "A real book.",
                },
              ],
            }),
          },
        },
      ],
    });

    const result = await getRecommendations("Recommend a book");

    expect(result.recommendations).toHaveLength(1);
    expect(result.recommendations[0].book.id).toBe("book-1");
  });

  it("should throw a service unavailable error when AI provider fails", async () => {
    mocks.createCompletion.mockRejectedValue(new Error("Provider unavailable"));

    await expect(getRecommendations("Recommend a book")).rejects.toMatchObject({
      message: "AI service is temporarily unavailable",
      statusCode: 503,
    });
  });
  it("should fetch books from all available pages", async () => {
    const secondPageBook = {
      id: "book-3",
      title: "Dune",
      author: "Frank Herbert",
      category: "Science Fiction",
      description: "A science fiction novel",
      stock: 4,
    };

    mocks.getBooks
      .mockResolvedValueOnce({
        data: [books[0]],
        pagination: {
          page: 1,
          limit: 100,
          total: 101,
          totalPages: 2,
        },
      })
      .mockResolvedValueOnce({
        data: [secondPageBook],
        pagination: {
          page: 2,
          limit: 100,
          total: 101,
          totalPages: 2,
        },
      });

    mocks.createCompletion.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              recommendations: [
                {
                  bookId: "book-3",
                  reason: "A great science fiction novel.",
                },
              ],
            }),
          },
        },
      ],
    });

    const result = await getRecommendations("I like science fiction");

    expect(mocks.getBooks).toHaveBeenCalledTimes(2);
    expect(mocks.getBooks).toHaveBeenNthCalledWith(1, {
      page: 1,
      limit: 100,
      inStock: true,
    });
    expect(mocks.getBooks).toHaveBeenNthCalledWith(2, {
      page: 2,
      limit: 100,
      inStock: true,
    });

    expect(result.recommendations[0].book).toEqual(secondPageBook);
  });
  it("should throw an error when AI returns invalid JSON", async () => {
    mocks.createCompletion.mockResolvedValue({
      choices: [
        {
          message: {
            content: "This is not valid JSON",
          },
        },
      ],
    });

    await expect(getRecommendations("Recommend a book")).rejects.toMatchObject({
      message: "AI returned an invalid response",
      statusCode: 502,
    });
  });
});
