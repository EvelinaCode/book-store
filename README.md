# Book Store API

A REST API for an online book store, built with Node.js, Express, Prisma, PostgreSQL, and JavaScript.

The project includes user authentication, role-based authorization, book management, shopping cart functionality, and AI-powered book recommendations.

## Features

- Browse books with pagination, search, filtering, and sorting.
- Create, update, and delete books (admin only).
- Register users, log in, and retrieve the authenticated user's profile.
- Support USER and ADMIN roles with role-based authorization.
- Allow admins to view users and activate or deactivate accounts.
- Prevent inactive users from accessing protected endpoints.
- Add books to a shopping cart.
- View the shopping cart and its items.
- Update item quantities and remove individual items.
- Clear the entire shopping cart.
- Validate available stock when adding or updating cart items.
- Get AI-powered book recommendations based on natural language preferences.
- Use OpenRouter with Google Gemini for book recommendations.
- Recommend only books available in the database.
- Validate request bodies and query parameters with Zod.
- Hash passwords with bcrypt and authenticate requests with JWT.

## Tech Stack

- **Backend:** Node.js, Express
- **Database:** PostgreSQL, Prisma
- **Validation:** Zod
- **Authentication:** JWT, bcrypt
- **AI:** OpenRouter, Google Gemini
- **Testing:** Playwright, Vitest

## Requirements

- Node.js 22 or newer
- PostgreSQL
- OpenRouter API key (for AI recommendations)

## Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/EvelinaCode/book-store.git
   cd book-store
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your local configuration, including your PostgreSQL connection details and JWT secret.

5. Make sure the PostgreSQL database specified in `DATABASE_URL` exists.

6. Apply database migrations:

   ```bash
   npx prisma migrate dev
   ```

7. Add sample books and create the admin account:

   ```bash
   npm run seed
   ```

8. Start the development server:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:3000`.

AI recommendations require a valid OpenRouter API key and model configuration.

## Scripts

| Command                      | Purpose                                                  |
| ---------------------------- | -------------------------------------------------------- |
| `npm start`                  | Start the API server.                                    |
| `npm run dev`                | Start the API with Nodemon.                              |
| `npm run seed`               | Add sample books and create the admin account if needed. |
| `npm test`                   | Run Playwright API tests.                                |
| `npm run test:unit -- --run` | Run Vitest unit tests once.                              |

## Authentication

### Register a user

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "secure-password"
}
```

### Log in

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "ada@example.com",
  "password": "secure-password"
}
```

The login endpoint returns a JWT.

Use the token for authenticated endpoints:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API supports two user roles:

- `USER` – regular authenticated user.
- `ADMIN` – administrator with access to management endpoints.

Inactive users cannot access protected endpoints, even if they have a previously issued JWT.

## Admin Account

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

### Shopping Cart

All cart endpoints require authentication. Each user can access and modify only their own cart.

| Method   | Endpoint                  | Description                         |
| -------- | ------------------------- | ----------------------------------- |
| `GET`    | `/api/cart`               | Get the authenticated user's cart.  |
| `POST`   | `/api/cart/items`         | Add a book to the cart.             |
| `PATCH`  | `/api/cart/items/:bookId` | Update the quantity of a cart item. |
| `DELETE` | `/api/cart/items/:bookId` | Remove a book from the cart.        |
| `DELETE` | `/api/cart`               | Remove all items from the cart.     |

### AI Recommendations

Get personalized book recommendations based on natural language preferences.

The endpoint requires authentication.

**Request:**

```http
POST /api/ai/recommendations
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "message": "I enjoy science fiction books with interesting ideas and unexpected twists."
}
```

**Example response:**

```json
{
  "recommendations": [
    {
      "book": {
        "id": 5,
        "title": "Example Book",
        "author": "Example Author",
        "category": "Science Fiction"
      },
      "reason": "This book matches your interest in science fiction and unexpected ideas."
    }
  ]
}
```

The AI recommendation service:

- Uses the available books in the database as its catalog.
- Considers the user's preferences.
- Returns up to three recommendations.
- Uses only existing books from the database.
- Includes an explanation for each recommendation.
- Supports recommendations in the same language as the user's request.

## Testing

The project includes API tests written with Playwright and unit tests written with Vitest.

### API Tests (Playwright)

The API tests use a separate PostgreSQL database to avoid modifying development data.

1. Create a test database named `bookstore_test`:

   ```bash
   createdb bookstore_test
   ```

2. Create a `.env.test` file in the project root with your local test database configuration:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/bookstore_test?schema=public"
   JWT_SECRET=test_only_secret
   PORT=3001
   ```

   Replace `USER` and `PASSWORD` with your local PostgreSQL credentials.

3. Apply the existing migrations to the test database:

   ```bash
   node --env-file=.env.test ./node_modules/prisma/build/index.js migrate deploy
   ```

4. Run the API tests:

   ```bash
   npm test
   ```

Playwright loads `.env.test` and starts a separate API server on port 3001. Test data is isolated from the development database.

**Important:** Do not configure `.env.test` to point to your development database. The `.env.test` file is excluded from Git and should not be committed.

### Unit Tests (Vitest)

Run unit tests:

```bash
npm run test:unit -- --run
```
