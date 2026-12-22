import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { mockOpenAI } = vi.hoisted(() => ({
  mockOpenAI: vi.fn(),
}));

vi.mock("openai", () => ({
  default: mockOpenAI,
}));

describe("getAIClient", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.resetAllMocks();
    delete process.env.OPENROUTER_API_KEY;
  });

  afterEach(() => {
    delete process.env.OPENROUTER_API_KEY;
  });

  it("creates an OpenAI client with OpenRouter configuration", async () => {
    process.env.OPENROUTER_API_KEY = "test-api-key";

    const mockClient = {};

    mockOpenAI.mockImplementation(
      class {
        constructor(config) {
          this.config = config;
          return mockClient;
        }
      },
    );

    const { getAIClient } = await import("../src/config/openai.js");

    const client = getAIClient();

    expect(mockOpenAI).toHaveBeenCalledWith({
      apiKey: "test-api-key",
      baseURL: "https://openrouter.ai/api/v1",
    });

    expect(client).toBe(mockClient);
  });

  it("throws an error when API key is missing", async () => {
    const { getAIClient } = await import("../src/config/openai.js");

    expect(() => getAIClient()).toThrow("OPENROUTER_API_KEY is missing");

    expect(mockOpenAI).not.toHaveBeenCalled();
  });

  it("reuses the same client instance", async () => {
    process.env.OPENROUTER_API_KEY = "test-api-key";

    const mockClient = {};

    mockOpenAI.mockImplementation(
      class {
        constructor() {
          return mockClient;
        }
      },
    );

    const { getAIClient } = await import("../src/config/openai.js");

    const firstClient = getAIClient();
    const secondClient = getAIClient();

    expect(firstClient).toBe(secondClient);
    expect(mockOpenAI).toHaveBeenCalledTimes(1);
  });
});
