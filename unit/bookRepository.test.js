import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  book: {
    findMany: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../src/config/prisma.js", () => ({
  default: prismaMock,
}));

import {
  findBooks,
  createBook,
  findBookById,
  updateBook,
  patchBook,
  deleteBook,
} from "../src/repositories/bookRepository.js";

describe("bookRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("findBooks", () => {
    it("should filter, sort and paginate books", async () => {
      const filters = {
        category: "Fantasy",
        search: "Harry",
        author: "Rowling",
        minPriceAgorot: 2000,
        maxPriceAgorot: 10000,
        inStock: true,
        sort: "price_desc",
        page: 2,
        limit: 5,
      };

      const mockBooks = [{ id: 1, title: "Harry Potter" }];

      prismaMock.book.findMany.mockResolvedValue(mockBooks);
      prismaMock.book.count.mockResolvedValue(11);

      const result = await findBooks(filters);

      expect(prismaMock.book.findMany).toHaveBeenCalledWith({
        where: {
          category: "Fantasy",
          title: { contains: "Harry", mode: "insensitive" },
          author: { contains: "Rowling", mode: "insensitive" },
          priceAgorot: { gte: 2000, lte: 10000 },
          stock: { gt: 0 },
        },
        orderBy: { priceAgorot: "desc" },
        skip: 5,
        take: 5,
      });

      expect(prismaMock.book.count).toHaveBeenCalledWith({
        where: {
          category: "Fantasy",
          title: { contains: "Harry", mode: "insensitive" },
          author: { contains: "Rowling", mode: "insensitive" },
          priceAgorot: { gte: 2000, lte: 10000 },
          stock: { gt: 0 },
        },
      });

      expect(result).toEqual({
        data: mockBooks,
        pagination: {
          page: 2,
          limit: 5,
          total: 11,
          totalPages: 3,
        },
      });
    });
  });

  describe("createBook", () => {
    it("should create a book with the provided data", async () => {
      const bookData = {
        title: "Book 1",
        author: "Author 1",
        category: "Fantasy",
        priceAgorot: 5000,
        stock: 10,
        isbn: "123456",
        description: "A fantasy book",
      };

      prismaMock.book.create.mockResolvedValue({
        id: 1,
        ...bookData,
      });

      const result = await createBook(bookData);

      expect(prismaMock.book.create).toHaveBeenCalledWith({
        data: bookData,
      });

      expect(result).toEqual({ id: 1, ...bookData });
    });
  });

  describe("findBookById", () => {
    it("should convert ID to number and find the book", async () => {
      const mockBook = { id: 1, title: "Book 1" };

      prismaMock.book.findUnique.mockResolvedValue(mockBook);

      const result = await findBookById("1");

      expect(prismaMock.book.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });

      expect(result).toEqual(mockBook);
    });
  });

  describe("patchBook", () => {
    it("should update only allowed fields", async () => {
      const bookData = {
        title: "Updated title",
        stock: 5,
        unknownField: "Should be ignored",
      };

      const updatedBook = { id: 1, title: "Updated title", stock: 5 };

      prismaMock.book.update.mockResolvedValue(updatedBook);

      const result = await patchBook("1", bookData);

      expect(prismaMock.book.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          title: "Updated title",
          stock: 5,
        },
      });

      expect(result).toEqual(updatedBook);
    });

    it("should return null when no allowed fields are provided", async () => {
      const result = await patchBook("1", {
        unknownField: "value",
      });

      expect(result).toBeNull();
      expect(prismaMock.book.update).not.toHaveBeenCalled();
    });
  });

  describe("updateBook", () => {
    it("should return null when the book does not exist", async () => {
      prismaMock.book.update.mockRejectedValue({ code: "P2025" });

      const result = await updateBook("1", {
        title: "Updated title",
      });

      expect(result).toBeNull();
    });
  });

  describe("deleteBook", () => {
    it("should return null when the book does not exist", async () => {
      prismaMock.book.delete.mockRejectedValue({ code: "P2025" });

      const result = await deleteBook("1");

      expect(result).toBeNull();
    });
  });
});
