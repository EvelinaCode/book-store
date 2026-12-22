import { getAIClient } from "../config/openai.js";
import { getBooks } from "./bookService.js";
import AppError from "../errors/AppError.js";

const getAvailableBooks = async () => {
  const limit = 100;

  const firstPage = await getBooks({
    page: 1,
    limit,
    inStock: true,
  });

  const { data, pagination } = firstPage;

  if (pagination.totalPages <= 1) {
    return data;
  }

  const remainingPages = await Promise.all(
    Array.from({ length: pagination.totalPages - 1 }, (_, index) =>
      getBooks({
        page: index + 2,
        limit,
        inStock: true,
      }),
    ),
  );

  return [...data, ...remainingPages.flatMap((page) => page.data)];
};

export const getRecommendations = async (message) => {
  const books = await getAvailableBooks();

  if (books.length === 0) {
    return {
      recommendations: [],
      message: "There are currently no books available.",
    };
  }

  const catalog = books.map((book) => ({
    id: book.id,
    title: book.title,
    author: book.author,
    category: book.category,
    description: book.description,
  }));

  const model = process.env.OPENROUTER_MODEL;

  if (!model) {
    throw new AppError("AI model is not configured", 500);
  }

  let response;

  try {
    const client = getAIClient();

    response = await client.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: `
You are a helpful book recommendation assistant.

Your task is to recommend books from the provided catalog.

Rules:
- Recommend up to 3 books.
- Use ONLY books from the provided catalog.
- Never invent books or book IDs.
- Try to find the closest available matches to the user's preferences.
- If there is no exact match, suggest alternative books from the catalog.
- If the catalog is empty, return an empty recommendations array.
- Explain briefly why each book matches the user's preferences.
- Write explanations in the same language as the user's message.
- Always return valid JSON.
- Do not include markdown or any text outside the JSON.

Return exactly this structure:
{
  "recommendations": [
    {
      "bookId": "existing-book-id",
      "reason": "Short explanation"
    }
  ]
}
`,
        },
        {
          role: "user",
          content: `
User preferences:
${message}

Available books:
${JSON.stringify(catalog)}
`,
        },
      ],
      temperature: 0.3,
    });
  } catch (error) {
    console.error("AI provider error:", error.message);
    throw new AppError("AI service is temporarily unavailable", 503);
  }

  const content = response.choices?.[0]?.message?.content;

  let parsedResponse;

  try {
    if (typeof content !== "string" || !content.trim()) {
      throw new Error("AI response is empty");
    }

    const cleanedContent = content
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    parsedResponse = JSON.parse(cleanedContent);
  } catch (error) {
    console.error("AI response parsing error:", error.message);
    throw new AppError("AI returned an invalid response", 502);
  }

  if (
    !parsedResponse ||
    typeof parsedResponse !== "object" ||
    !Array.isArray(parsedResponse.recommendations)
  ) {
    throw new AppError("AI returned an invalid response", 502);
  }

  const booksById = new Map(books.map((book) => [String(book.id), book]));

  const recommendations = parsedResponse.recommendations
    .filter(
      (item) =>
        item &&
        typeof item.bookId === "string" &&
        booksById.has(item.bookId) &&
        typeof item.reason === "string" &&
        item.reason.trim().length > 0,
    )
    .filter(
      (item, index, array) =>
        array.findIndex((candidate) => candidate.bookId === item.bookId) ===
        index,
    )
    .slice(0, 3)
    .map((item) => ({
      book: booksById.get(item.bookId),
      reason: item.reason.trim(),
    }));

  return { recommendations };
};
