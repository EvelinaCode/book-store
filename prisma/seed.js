import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const books = [
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    priceAgorot: 4599,
    stock: 10,
    description: "A handbook of agile software craftsmanship.",
    isbn: "9780132350884",
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt",
    category: "Programming",
    priceAgorot: 3999,
    stock: 8,
    description: "A practical guide to becoming a better programmer.",
    isbn: "9780135957059",
  },
  {
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    category: "Programming",
    priceAgorot: 2999,
    stock: 15,
    description: "An introduction to the good features of JavaScript.",
    isbn: "9780596517748",
  },
  {
    title: "Design Patterns",
    author: "Erich Gamma",
    category: "Programming",
    priceAgorot: 4999,
    stock: 6,
    description: "Reusable solutions to common software design problems.",
    isbn: "9780201633610",
  },
  {
    title: "Refactoring",
    author: "Martin Fowler",
    category: "Programming",
    priceAgorot: 5499,
    stock: 7,
    description: "Improving the design of existing code.",
    isbn: "9780134757599",
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    category: "Fantasy",
    priceAgorot: 2499,
    stock: 12,
    description: "Bilbo Baggins goes on an unexpected adventure.",
    isbn: "9780261102217",
  },
  {
    title: "Dune",
    author: "Frank Herbert",
    category: "Science Fiction",
    priceAgorot: 3299,
    stock: 9,
    description: "A science fiction epic set on the desert planet Arrakis.",
    isbn: "9780441172719",
  },
  {
    title: "1984",
    author: "George Orwell",
    category: "Dystopian",
    priceAgorot: 1999,
    stock: 20,
    description: "A dystopian novel about surveillance and totalitarianism.",
    isbn: "9780451524935",
  },
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    category: "Classic",
    priceAgorot: 1899,
    stock: 11,
    description: "A classic novel set in the Jazz Age.",
    isbn: "9780743273565",
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    category: "Romance",
    priceAgorot: 1799,
    stock: 14,
    description: "A classic story of love, family, and social expectations.",
    isbn: "9780141439518",
  },
];

async function seedBooks() {
  for (const book of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {},
      create: book,
    });
  }

  console.log(`Seeded ${books.length} books.`);
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required.");
  }

  const existingAdmin = await prisma.user.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    if (existingAdmin.role !== "ADMIN") {
      throw new Error(`The user ${email} already exists but is not an ADMIN.`);
    }

    console.log("Admin account already exists. Keeping existing account.");
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name: "Admin",
      email,
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  console.log("Admin account created.");
}

async function main() {
  await seedBooks();
  await seedAdmin();
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
