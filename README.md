# Artwork Gallery

A full-stack web app for running small art competitions. Create a room, share a room code, collect one artwork submission per participant, rate submissions, and reveal winners when the room owner ends the competition.

## Features

- **Authentication** with httpOnly cookie sessions (register, login, logout, current user).
- **Room-based competitions** with a short shareable room code.
- **One submission per user per room** (image + optional description).
- **Ratings & reviews** (1–5 stars + optional text), with one rating per user per artwork (can be updated).
- **Winners podium** (top 6 ranked by total rating points) when the owner ends the competition.
- **Dark/light mode** (system preference by default + manual toggle).
- **Responsive UI** with loading, empty, error, and not-found states.
- **Persistent uploads** on Vercel via Vercel Blob (local disk fallback for local/self-hosted runs).

## Tech Stack

### Frontend
- **Next.js 15** (App Router)
- **React 19**
- **Tailwind CSS v4** (CSS-first config)
- **Manrope** (via `next/font`)

### Backend
- **Next.js Route Handlers** (API)
- **MongoDB + Mongoose**
- **jose** (JWT signing/verification for session cookies)
- **bcryptjs** (password hashing)
- **nanoid** (short room codes)
- **Vercel Blob** (`@vercel/blob`) for production image storage

### Hosting / Services
- **Vercel** (app hosting, frontend + backend)
- **MongoDB Atlas** (database)
- **Vercel Blob** (image storage)

## Project Structure

```text
src/
  app/
    api/                  # Route handlers (backend API)
      auth/               # register/login/logout/me
      rooms/              # create/join/get/end room
      artworks/           # list/upload/get/delete/rate/reviews
      uploads/            # local-disk file serving fallback
    artworks/[id]/        # Artwork detail + rating page
    rooms/[code]/         # Room gallery page
    rooms/[code]/upload/  # Upload page
    rooms/[code]/winners/ # Winners page
    login/                # Login page
    register/             # Register page
    page.js               # Public landing page
    lobby/page.js         # Authenticated lobby (join/create room)
    layout.js             # Root layout + theme bootstrap
    globals.css           # Tailwind + design tokens
    not-found.js          # 404 page
    error.js              # Global error boundary
  components/             # UI components (header, avatar, theme)
  lib/
    auth.js               # Session cookie/JWT helpers
    db.js                 # MongoDB connection
    models/               # Mongoose models (User, Room, Artwork)
    server/               # API/storage helpers
public/
  medals/                 # Winner medal SVGs
  default-profile.png
```

## Environment Variables

Create `.env.local` (or `.env`) from `.env.example`:

```env
# MongoDB connection string
MONGO_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db>

# Secret used to sign session cookies (use a long random value)
AUTH_SECRET=replace-with-a-long-random-secret

# Vercel Blob storage (recommended for Vercel deployments so uploads persist)
# When set, uploads are stored in Vercel Blob. When unset, uploads fall back to local disk.
BLOB_READ_WRITE_TOKEN=
```

Generate a secret:

```bash
openssl rand -base64 32
```

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure env vars (`.env.local`).
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000

### Local upload behavior
- If `BLOB_READ_WRITE_TOKEN` is **not** set, uploads are saved to local `uploads/` and served by `/api/uploads/...`.
- If `BLOB_READ_WRITE_TOKEN` **is** set, uploads go to Vercel Blob.

## Build / Production

```bash
npm run build
npm start
```

## Deployment (Vercel + MongoDB Atlas)

1. Push the project to GitHub (optional) or deploy with Vercel CLI.
2. Create a MongoDB Atlas cluster and get a connection string.
3. In Vercel, set environment variables:
   - `MONGO_URL`
   - `AUTH_SECRET`
4. Create/connect a **Vercel Blob** store to the project (adds `BLOB_READ_WRITE_TOKEN`).
5. Deploy.

CLI example:

```bash
npx vercel login
npx vercel link --yes --project artwork-gallery
npx vercel --prod --yes
```

> Note: on Vercel, local disk is ephemeral. Use Vercel Blob (or another object storage) for persistent image uploads.

## Auth & Access Model

- Sessions are stored as an **httpOnly, SameSite=Lax** cookie (`ag_session`) containing a signed JWT.
- Protected API routes require a valid session.
- Page access is guarded by `src/middleware.js`:
  - unauthenticated users are redirected to `/login`
  - authenticated users are redirected away from `/login` and `/register`
- Room/artwork endpoints also enforce **room membership** (owner or joined member).

## Room Code / Join Logic

- When a room is created, the server generates a short **8-character invite code** (uppercase, unambiguous alphabet) using `nanoid`.
- Users join by entering this code in the lobby.
- Join endpoint accepts the invite code (case-insensitive) and also accepts a legacy MongoDB room ObjectId for compatibility.
- If a user opens a room URL they haven’t joined yet, the UI offers a **Join room** action.

## API Endpoints

All endpoints return JSON unless noted. Protected endpoints require a valid session cookie.

### Auth

| Method | Endpoint | Auth | Description | Request |
|---|---|---:|---|---|
| POST | `/api/auth/register` | No | Create account | `multipart/form-data`: `name`, `email`, `password`, optional `profilePicture` (image) |
| POST | `/api/auth/login` | No | Sign in and set session cookie | JSON: `{ "email": string, "password": string }` |
| POST | `/api/auth/logout` | No | Clear session cookie | — |
| GET | `/api/auth/me` | Yes | Get current user | — |

#### Auth responses (examples)
- `POST /api/auth/register` → `201 { "message": "Account created." }`
- `POST /api/auth/login` → `200 { "user": { "id", "name", "email", "profilePicture" } }`
- `GET /api/auth/me` → `200 { "user": { ... } }`

### Rooms

| Method | Endpoint | Auth | Description | Request |
|---|---|---:|---|---|
| POST | `/api/rooms` | Yes | Create a room | — |
| POST | `/api/rooms/join` | Yes | Join a room by code (or ID fallback) | JSON: `{ "code": string }` |
| GET | `/api/rooms/:code` | Yes | Get room details (members only) | URL param: room code/ID |
| POST | `/api/rooms/:code/end` | Yes | End competition and compute winners (owner only) | URL param: room code/ID |

#### Room responses (examples)
- `POST /api/rooms` → `201 { "roomId": string, "code": string }`
- `POST /api/rooms/join` → `200 { "roomId": string, "code": string, "status": "active"|"ended" }`
- `GET /api/rooms/:code` → `200 { "room": { "id", "code", "status", "owner", "winners", "isOwner" } }`
- `POST /api/rooms/:code/end` → `200 { "message": "Competition ended.", "winnerIds": string[] }`

### Artworks

| Method | Endpoint | Auth | Description | Request |
|---|---|---:|---|---|
| GET | `/api/artworks?room=:code` | Yes | List artworks in a room (members only) | Query: `room` (room code/ID) |
| POST | `/api/artworks` | Yes | Upload artwork to a room (members only, 1 per user/room) | `multipart/form-data`: `image`, `roomCode`, optional `description` |
| GET | `/api/artworks/:id` | Yes | Get artwork details (room members only) | URL param: artwork ID |
| DELETE | `/api/artworks/:id` | Yes | Delete own artwork (only while room active) | URL param: artwork ID |
| POST | `/api/artworks/:id/rate` | Yes | Rate/review an artwork (no self-vote, room active) | JSON: `{ "rating": 1-5, "review"?: string }` |
| GET | `/api/artworks/:id/reviews` | Yes | List reviews for an artwork (room members only) | URL param: artwork ID |

#### Artwork responses (examples)
- `GET /api/artworks?room=CODE` → `200 { "artworks": [ { "id", "description", "imagePath", "createdBy", "totalRating", "voteCount", "createdAt" } ] }`
- `POST /api/artworks` → `201 { "artwork": { "id", "description", "imagePath" } }`
- `GET /api/artworks/:id` → `200 { "artwork": { ... , "room": { "id", "code", "status" } } }`
- `POST /api/artworks/:id/rate` → `200 { "message": "Rating saved." }`
- `GET /api/artworks/:id/reviews` → `200 { "reviews": [ { "id", "rating", "review", "date", "user" } ] }`

### Upload Serving (local fallback)

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| GET | `/api/uploads/*path` | No | Serves locally stored uploaded files (used when Blob is not configured) |

## Validation & Safety Rules

- Email/password/name validated on server.
- Image uploads restricted to image MIME types and max **10MB**.
- Artwork descriptions limited to 500 chars; reviews limited to 1000 chars.
- Users can submit **one artwork per room**.
- Users cannot rate their own artwork.
- Ratings only allowed while room is active.
- Room ending is restricted to the room owner.

## UI States

The UI includes explicit handling for common states:
- **Loading:** room/artwork/winners fetch states, submit/upload/join/create in-progress states.
- **Empty:** no submissions, no reviews, no winners.
- **Errors:** inline form errors, request failures, unauthorized/not-member/invalid-room messages.
- **Not found:** app-level `404` page (`src/app/not-found.js`).
- **Global error boundary:** `src/app/error.js`.

## Scripts

```bash
npm run dev     # Start development server
npm run build   # Build for production
npm run start   # Start production server
npm run lint    # Lint
```

## Notes / Limitations

- Vercel serverless filesystem is ephemeral; use **Vercel Blob** for persistent uploads in production.
- This project uses cookie-based auth (no localStorage tokens).
- For real production hardening, consider adding rate limiting, CSRF protections for cookie-auth flows, audit logging, and automated tests.
