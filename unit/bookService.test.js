import { beforeEach, describe, expect, it, vi } from "vitest";

const repositoryMock = vi.hoisted(() => ({
  findBooks: vi.fn(),
}));

vi.mock("../src/repositories/bookRepository.js", () => ({
  findBooks: repositoryMock.findBooks,
}));

import { getBooks } from "../src/services/bookService.js";

describe("getBooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return paginated books from repository", async () => {
    const filters = { page: 1, limit: 10 };

    const expectedResult = {
      data: [
        {
          id: 1,
          title: "Book 1",
          author: "Author 1",
          priceAgorot: 2000,
          stock: 5,
        },
      ],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      },
    };

    repositoryMock.findBooks.mockResolvedValue(expectedResult);

    const result = await getBooks(filters);

    expect(result).toEqual(expectedResult);
    expect(repositoryMock.findBooks).toHaveBeenCalledTimes(1);
    expect(repositoryMock.findBooks).toHaveBeenCalledWith(filters);
  });
});
