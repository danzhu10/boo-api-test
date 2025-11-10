# Boo Personality API

An Express + EJS prototype that serves personality profile pages and a simple social backend for users, comments, and voting. Data persists in an in-memory MongoDB instance (via `mongodb-memory-server`) so the project stays self-contained for development and automated tests.

---

## Table of Contents
- [Stack](#stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Seed Data](#seed-data)
- [API Documentation](#api-documentation)
  - [Profiles](#profiles)
  - [Users](#users)
  - [Comments](#comments)
- [Testing](#testing)
- [Notes & Future Improvements](#notes--future-improvements)

---

## Stack
- **Runtime**: Node.js 22+
- **Framework**: Express
- **View Engine**: EJS
- **Database**: MongoDB (in-memory via `mongodb-memory-server`)
- **ORM**: Mongoose
- **Testing**: Jest + Supertest

---

## Project Structure
```
.
├── app.js                  # Entry point (exports app/start, starts server when run directly)
├── package.json
├── README.md
├── src/
│   ├── app.js              # Express app configuration
│   ├── config/
│   │   └── database.js     # Mongo memory server helpers
│   ├── controllers/        # MVC controllers (profiles, users, comments)
│   ├── models/             # Mongoose schemas
│   ├── public/             # Static assets
│   ├── routes/             # Express routers (API + server-rendered)
│   ├── seed/               # Seed utilities
│   ├── utils/              # Shared helpers (e.g., async handler)
│   └── views/              # EJS templates
└── tests/
    ├── api.test.js         # Integration tests (Supertest)
    └── setup.js            # Jest DB lifecycle hooks
```

---

## Getting Started
1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run the app**
   ```bash
   npm start
   ```
   - The server listens on `http://localhost:3000`.
   - When the app boots, it spins up an in-memory MongoDB instance, seeds a default profile (see [Seed Data](#seed-data)), and starts the Express server.

3. **View the site**
   - `GET /` renders the latest profile with the existing EJS template.

---

## Available Scripts
| Command          | Description                                                |
| ---------------- | ---------------------------------------------------------- |
| `npm start`      | Starts the Express server (`node app.js`).                 |
| `npm test`       | Runs Jest + Supertest integration tests.                   |
| `npx jest -t …`  | Filters tests by name (see [Testing](#testing)).           |

---

## Seed Data
On startup the app seeds one profile if the database is empty:
```jsonc
{
  "name": "A Martinez",
  "description": "Adolph Larrue Martinez III.",
  "mbti": "ISFJ",
  "enneagram": "9w3",
  "variant": "sp/so",
  "tritype": "725",
  "socionics": "SEE",
  "sloan": "RCOEN",
  "psyche": "FEVL",
  "temperaments": "Phlegmatic",
  "image": "https://soulverse.boo.world/images/1.png"
}
```
This ensures `/` renders without creating new profiles manually.

---

## API Documentation
Base URL: `http://localhost:3000`

All JSON routes return `{ error: string }` bodies on failure.

### Profiles
| Method | Endpoint              | Description                                      |
| ------ | --------------------- | ------------------------------------------------ |
| POST   | `/profiles`           | Create a profile (JSON body).                    |
| GET    | `/profiles/:id`       | Render HTML page for a profile (EJS).            |
| GET    | `/`                   | Render HTML page for the most recently created profile. |
| GET    | `/:id`                | Shortcut to render HTML page by ID.              |

#### Create Profile
**Request**
```http
POST /profiles
Content-Type: application/json
```
```json
{
  "name": "Naruto Uzumaki",
  "description": "The Seventh Hokage.",
  "mbti": "ENFP",
  "enneagram": "7w6",
  "variant": "sx/so",
  "tritype": "729",
  "socionics": "IEE",
  "sloan": "SCOAI",
  "psyche": "ELFV",
  "temperaments": "Choleric",
  "image": "https://example.com/naruto.png"
}
```

**Response (201)**
```json
{
  "id": "64fd1c09924707c21dbdd61a",
  "name": "Naruto Uzumaki",
  "description": "The Seventh Hokage.",
  "mbti": "ENFP",
  "enneagram": "7w6",
  "variant": "sx/so",
  "tritype": "729",
  "socionics": "IEE",
  "sloan": "SCOAI",
  "psyche": "ELFV",
  "temperaments": "Choleric",
  "image": "https://example.com/naruto.png",
  "createdAt": "2025-11-09T10:00:00.000Z",
  "updatedAt": "2025-11-09T10:00:00.000Z"
}
```

**Validation Rules**
- `name` is required.
- All other attributes are optional; blank strings will be stored for missing values.
- `image` defaults to `https://soulverse.boo.world/images/1.png` if omitted/empty.

### Users
| Method | Endpoint     | Description                        |
| ------ | ------------ | ---------------------------------- |
| POST   | `/api/users` | Create a user (name-only, no auth).|
| GET    | `/api/users` | List all users (sorted by newest). |

#### Create User
**Request**
```http
POST /api/users
Content-Type: application/json
```
```json
{ "name": "Commenter" }
```

**Response (201)**
```json
{
  "id": "64fd1d34924707c21dbdd61c",
  "name": "Commenter",
  "createdAt": "2025-11-09T10:05:00.000Z",
  "updatedAt": "2025-11-09T10:05:00.000Z"
}
```

**Validation Rules**
- `name` must be a non-empty string.
- No authentication or ownership enforcement is implemented (prototype assumption).

### Comments
| Method | Endpoint                           | Description                                         |
| ------ | ---------------------------------- | --------------------------------------------------- |
| POST   | `/api/comments`                    | Create a comment for a profile as a user.           |
| GET    | `/api/comments`                    | List comments (filter/sort supported).              |
| POST   | `/api/comments/:commentId/likes`   | Like a comment (idempotent per user).               |
| DELETE | `/api/comments/:commentId/likes`   | Unlike a comment.                                   |

#### Create Comment
**Request**
```http
POST /api/comments
Content-Type: application/json
```
```json
{
  "profileId": "64fd1c09924707c21dbdd61a",
  "userId": "64fd1d34924707c21dbdd61c",
  "text": "Great insight!",
  "mbti": "INTJ",
  "enneagram": "5w4",
  "variant": "sp/sx"
}
```

**Response (201)**
```json
{
  "id": "64fd1d9e924707c21dbdd61d",
  "profile": "64fd1c09924707c21dbdd61a",
  "user": {
    "id": "64fd1d34924707c21dbdd61c",
    "name": "Commenter"
  },
  "text": "Great insight!",
  "mbti": "INTJ",
  "enneagram": "5w4",
  "variant": "sp/sx",
  "likes": [],
  "likesCount": 0,
  "createdAt": "2025-11-09T10:06:30.000Z",
  "updatedAt": "2025-11-09T10:06:30.000Z"
}
```

**Validation Rules**
- `profileId` and `userId` must be valid Mongo ObjectIds and reference existing documents; otherwise 400/404 errors are returned.
- `text` is required (non-empty after trimming).
- Optional metadata (`mbti`, `enneagram`, `variant`) defaults to empty strings.

#### List Comments
**Request**
```http
GET /api/comments?profileId=64fd1c09924707c21dbdd61a&sort=top&mbti=INTJ
```

Query Parameters:
- `profileId` **(required)** – comment owner.
- `mbti`, `enneagram`, `variant` – optional filters.
- `sort` – `newest` (default), `oldest`, or `top` (by `likesCount`, then newest).

**Response (200)**
```json
{
  "data": [
    {
      "id": "64fd1d9e924707c21dbdd61d",
      "profile": "64fd1c09924707c21dbdd61a",
      "user": { "id": "64fd1d34924707c21dbdd61c", "name": "Commenter" },
      "text": "Great insight!",
      "mbti": "INTJ",
      "enneagram": "5w4",
      "variant": "sp/sx",
      "likes": ["64fd1d49924707c21dbdd61e"],
      "likesCount": 1,
      "createdAt": "2025-11-09T10:06:30.000Z",
      "updatedAt": "2025-11-09T10:07:10.000Z"
    }
  ]
}
```

#### Like/Unlike Comment
**Like Request**
```http
POST /api/comments/64fd1d9e924707c21dbdd61d/likes
Content-Type: application/json
```
```json
{ "userId": "64fd1d49924707c21dbdd61e" }
```

**Unlike Request**
```http
DELETE /api/comments/64fd1d9e924707c21dbdd61d/likes
Content-Type: application/json
```
```json
{ "userId": "64fd1d49924707c21dbdd61e" }
```

Both responses return the updated comment JSON. Duplicate likes from the same user are ignored (idempotent). Unliking when not liked also returns the current state.

---

## Testing
### Run the full suite
```bash
npm test
```

### Run a single file
```bash
npm test -- tests/api.test.js
```

### Filter by test name
```bash
npm test -- -t "prevents duplicate likes"
```

The Jest environment (`tests/setup.js`) auto-connects to the in-memory Mongo instance, clears collections after each test, and disconnects at the end.