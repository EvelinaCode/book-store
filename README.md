# Book Store API

REST API for a book-store catalog and user authentication, built with Express, Prisma, PostgreSQL, Zod, JWT, and Playwright.

## Current features

- Browse a catalog of books with pagination, search, filters, and sorting.
- Create, update, and delete books (admin only).
- Register users, log in, and retrieve the authenticated user's profile.
- Support USER and ADMIN roles with role-based authorization.
- Allow admins to view users and activate or deactivate accounts.
- Prevent inactive users from accessing protected endpoints.
- Validate request bodies and query parameters with Zod.
- Protect passwords with bcrypt and authenticate requests with JWT.
- Run API tests with Playwright and unit tests with Vitest.

> This project currently focuses on the backend API foundation. Cart, checkout, orders, and AI recommendations are planned next.

## Requirements

- Node.js 20 or newer
- PostgreSQL

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/bookstore"
   JWT_SECRET="replace-this-with-a-long-random-secret"
   PORT=3000

   ADMIN_EMAIL="admin@example.com"
   ADMIN_PASSWORD="your-secure-password"
   ```

3. Apply database migrations:

   ```bash
   npx prisma migrate dev
   ```

4. Add sample books and create the admin account:

   ```bash
   npm run seed
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:3000`.

## Scripts

| Command                      | Purpose                                                  |
| ---------------------------- | -------------------------------------------------------- |
| `npm start`                  | Start the API server.                                    |
| `npm run dev`                | Start the API with Nodemon.                              |
| `npm run seed`               | Add sample books and create the admin account if needed. |
| `npm test`                   | Run Playwright API tests.                                |
| `npm run test:unit -- --run` | Run Vitest unit tests once.                              |

## Authentication

Register a user:

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "secure-password"
}
```

Log in to receive a JWT:

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "ada@example.com",
  "password": "secure-password"
}
```

Use the token for authenticated endpoints:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API supports two user roles:

- `USER` – regular authenticated user.
- `ADMIN` – administrator with access to management endpoints.

Inactive users cannot access protected endpoints, even if they have a previously issued JWT.

## Admin account

The seed script supports creating an admin account using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables.

Admin users can:

- Create, update, and delete books.
- View registered users.
- Activate and deactivate user accounts.

Admin endpoints require authentication and the `ADMIN` role.

## Endpoints

### Authentication

| Method | Endpoint             | Description                                  |
| ------ | -------------------- | -------------------------------------------- |
| `POST` | `/api/auth/register` | Register a new user.                         |
| `POST` | `/api/auth/login`    | Log in and receive a JWT.                    |
| `GET`  | `/api/auth/me`       | Return the authenticated user's ID and role. |

### Books

| Method   | Endpoint         | Description                               |
| -------- | ---------------- | ----------------------------------------- |
| `GET`    | `/api/books`     | Return a paginated list of books.         |
| `GET`    | `/api/books/:id` | Return one book.                          |
| `POST`   | `/api/books`     | Create a book (admin only).               |
| `PUT`    | `/api/books/:id` | Replace a book (admin only).              |
| `PATCH`  | `/api/books/:id` | Update selected book fields (admin only). |
| `DELETE` | `/api/books/:id` | Delete a book (admin only).               |

### Admin

All admin endpoints require authentication and the `ADMIN` role.

| Method  | Endpoint                      | Description                    |
| ------- | ----------------------------- | ------------------------------ |
| `GET`   | `/api/admin/users`            | Return a list of users.        |
| `PATCH` | `/api/admin/users/:id/status` | Activate or deactivate a user. |

## Book fields

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "category": "Programming",
  "price": 45.99,
  "stock": 10,
  "isbn": "9780132350884",
  "description": "A handbook of agile software craftsmanship."
}
```

`description` is optional. All other fields are required when creating or fully replacing a book.

## Browse, filter, and sort books

`GET /api/books` supports these optional query parameters:

| Parameter  | Example                | Description                                                 |
| ---------- | ---------------------- | ----------------------------------------------------------- |
| `page`     | `page=2`               | Page number, starting at 1.                                 |
| `limit`    | `limit=10`             | Results per page, from 1 to 100.                            |
| `search`   | `search=clean`         | Case-insensitive title search.                              |
| `category` | `category=Programming` | Exact category filter.                                      |
| `author`   | `author=martin`        | Case-insensitive author search.                             |
| `minPrice` | `minPrice=20`          | Minimum price, inclusive.                                   |
| `maxPrice` | `maxPrice=50`          | Maximum price, inclusive.                                   |
| `inStock`  | `inStock=true`         | `true` for available books, `false` for out-of-stock books. |
| `sort`     | `sort=price_asc`       | One of the supported sort values below.                     |

Supported `sort` values:

```text
price_asc     price_desc
title_asc     title_desc
createdAt_asc createdAt_desc
```

Example:

```http
GET /api/books?category=Programming&minPrice=20&inStock=true&sort=price_asc&page=1&limit=10
```

## Response format

Book lists return both data and pagination metadata:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

Validation errors use this format:

```json
{
  "error": "Validation failed",
  "details": ["Price must be a non-negative number"]
}
```

## Testing

API tests run against a server on port `3001` and execute serially because they currently share one database:

```bash
npm test
```

Run the unit tests once:

```bash
npm run test:unit -- --run
```

The project uses:

- **Playwright** for API integration tests.
- **Vitest** for unit tests.

## Project structure

```text
src/
  controllers/   HTTP request and response handling
  middleware/    Authentication, authorization, validation, and error handling
  repositories/  Database access helpers
  routes/        API endpoint definitions
  services/      Application and business logic
  validators/    Zod request schemas
prisma/          Database schema, migrations, and seed data
tests/           Playwright API tests
unit/            Vitest unit tests
```
