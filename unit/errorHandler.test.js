import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";

import { describe, it, expect, vi, afterEach } from "vitest";
import errorHandler from "../src/middleware/errorHandler.js";

describe("errorHandler", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {};
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    next = vi.fn();

    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should return ISBN-specific message for duplicate ISBN", () => {
    const error = {
      code: "P2002",
      meta: { target: ["isbn"] },
    };

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: "A book with this ISBN already exists",
    });
  });

  it("should return email-specific message for duplicate email", () => {
    const error = {
      code: "P2002",
      meta: { target: ["email"] },
    };

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: "A user with this email already exists",
    });
  });

  it("should return generic message for unknown unique fields", () => {
    const error = {
      code: "P2002",
      meta: { target: ["someField"] },
    };

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: "A record with this value already exists",
    });
  });

  it("should handle target as a string", () => {
    const error = {
      code: "P2002",
      meta: { target: "email" },
    };

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: "A user with this email already exists",
    });
  });

  it("should return generic message when target is missing", () => {
    const error = { code: "P2002" };

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: "A record with this value already exists",
    });
  });

  it("should return 500 for unexpected errors", () => {
    const error = new Error("Unexpected error");

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Internal server error",
    });
  });
});
