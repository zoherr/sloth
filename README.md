# Sloth — System Design

A basic note management app where users can create, update, delete, and organize notes in a Kanban board.

---

## Functional Requirements

- User can register and login
- User can create, read, update, delete their own notes
- Notes have a title, label, progress, and a column (Todo / In Progress / Completed)
- User can move a note between columns (drag and drop)
- Only the owner of a note can see or touch it
- User stays logged in across sessions (JWT in cookie)

---

## Non-Functional Requirements

- Fast — note reads should feel instant (Redis cache)
- Secure — no one can read or modify someone else's notes
- Protected from bots and abuse (rate limiting)
- Protected from common web attacks (Helmet, CORS)
- Scalable enough for a small-to-medium user base
- API should respond in under 200ms for cached reads

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js + Tailwind | Fast, SSR ready, easy to deploy |
| Backend | Node.js + Express | Simple, matches the team's skill |
| Database | MongoDB | Flexible schema for notes |
| Cache | Redis | Fast note reads without hitting MongoDB every time |
| Auth | JWT (in HTTP-only cookie) | Stateless, secure, works across devices |
| Security | Helmet + CORS + Rate Limiter | Covers the basics without overcomplicating things |

---

## Auth Flow (How Login Works)

```
User submits login form
  → Backend checks email + password against MongoDB
  → If valid, generate JWT token
  → Send token as HTTP-only cookie (JS cannot read it)
  → Every protected request sends the cookie automatically
  → Backend middleware verifies token on each request
  → If invalid or expired → 401 Unauthorized
```

Token expires in 7 days. User has to log in again after that.

HTTP-only cookie means even if there's an XSS attack, JavaScript on the page cannot steal the token.

---

## Redis — Why and How

Without Redis, every time a user opens their notes page, the app hits MongoDB. That's fine for 10 users, not great for 10,000.

With Redis:

```
GET /api/notes
  → Check Redis for key "notes:userId"
  → If found (cache hit) → return instantly
  → If not found (cache miss) → query MongoDB → store result in Redis → return

POST / PUT / DELETE /api/notes
  → Do the DB operation
  → Delete the Redis key for that user (invalidate cache)
  → Next GET will re-fetch fresh data from MongoDB
```

Cache TTL (time to live) is set to something like 5 minutes. So even if invalidation misses somehow, data goes stale and refreshes on its own.

This keeps reads fast and reduces MongoDB load significantly.

---

## Security — What We're Doing and Why

### JWT in HTTP-only Cookie
- Token is not accessible from JavaScript
- Prevents XSS-based token theft
- `sameSite: lax` prevents CSRF from other domains sending the cookie

### CORS
- Only the frontend domain is allowed to make requests to the API
- Blocks random websites or bots from hitting the API pretending to be the frontend

```js
cors({
  origin: "https://yourfrontend.com",
  credentials: true,
})
```

### Helmet
- Adds a bunch of security-related HTTP headers automatically
- Protects against clickjacking, MIME sniffing, and a few other browser-level attacks
- One line: `app.use(helmet())`

### Rate Limiting
- Limits how many requests a single IP can make in a time window
- Stops brute force on login, and general API abuse

```
Login endpoint: max 10 requests per 15 minutes per IP
General API: max 100 requests per minute per IP
```

Using `express-rate-limit` for this. Simple to set up, works well for a single server.

---

## API Routes Overview

```
POST   /api/auth/register     → create account
POST   /api/auth/login        → login, get cookie
GET    /api/auth/me           → get current user
POST   /api/auth/logout       → clear cookie

GET    /api/notes             → get all notes for logged in user
POST   /api/notes             → create a note
GET    /api/notes/:id         → get single note
PUT    /api/notes/:id         → update a note (title, column, label, progress)
DELETE /api/notes/:id         → delete a note
```

All `/api/notes` routes require a valid JWT cookie. If missing or expired, the server returns 401.

---

## Data Model

**User**
```
_id, name, email (unique), password (hashed with bcrypt), createdAt, updatedAt
```

**Note**
```
_id, userId (ref → User), title, column (todo | in_progress | completed),
label (important | high_priority | meh | ok | not_important),
progress (0–100), createdAt, updatedAt
```

Notes are always scoped to a `userId`. Every DB query includes `{ userId }` in the filter so users can never see each other's data.

---

## Request Lifecycle (What Happens on Every API Call)

```
Request comes in
  → CORS check (is this domain allowed?)
  → Helmet adds security headers
  → Rate limiter checks IP (too many requests? → 429)
  → Auth middleware verifies JWT cookie (invalid? → 401)
  → Controller validates request body
  → Service layer runs business logic
  → Redis cache checked (for GET requests)
  → MongoDB queried if cache miss
  → Response sent back
```


## Environment Variables Needed

```
PORT
MONGO_URI
JWT_SECRET
REDIS_URL
CLIENT_URL        ← used in CORS origin
NODE_ENV          ← set to "production" on deploy
```