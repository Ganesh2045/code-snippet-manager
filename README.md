# SnippetVault — Code Snippet Manager

A full-stack MERN application for organizing, searching, and reusing developer code snippets across languages and workflows.

## Problem Statement & Overview

Developers repeatedly look up or rewrite short utility functions, shell commands, SQL queries, and Docker/YAML configs scattered across old repositories, terminal histories, and scratch notes. **SnippetVault** provides a focused, searchable snippet library where you can store reusable code blocks with metadata (language, description, tags, favorite status), filter them in real time, and copy them to your clipboard in one click.

---

## Core Features & User Workflows

- **Full Snippet CRUD**:
  - **Create** snippets via a modal form (`Title`, `Language`, optional `Description`, `Code`, comma-separated `Tags`, and `Mark as favorite`).
  - **Read** snippets sorted newest-first in a responsive card grid.
  - **Update** existing snippets in place via the edit modal, or toggle `isFavorite` directly from any card.
  - **Delete** snippets with immediate UI synchronization.
- **Debounced Search & Multi-Criteria Filtering**:
  - Search bar (`200ms` debounce in `App.jsx`) queries across `title`, `description`, and `tags` (case-insensitive).
  - Filter by language (`All`, `JavaScript`, `Python`, `Bash`, `SQL`, `Docker`, `YAML`, `Other`) and toggle **Favorites** only.
- **One-Click Copy to Clipboard**:
  - Each snippet card includes a **Copy** button using `navigator.clipboard.writeText`, displaying temporary `"Copied!"` feedback for 2 seconds.
- **Schema Validation & Consistent Error Handling**:
  - Request bodies are validated with **Zod** (`createSnippetSchema`, `updateSnippetSchema`) alongside **Mongoose** schema constraints (`maxlength`, `enum`, `required`).
  - Centralized Express `errorHandler` formats Zod validation issues, invalid MongoDB `ObjectId` (`CastError`), Mongoose validation errors, and 404/500 responses into a consistent `{ success: false, error: { message, details? } }` payload.

---

## Technologies Used

### Backend (`server/`)
- **Node.js** & **Express.js** (`^5.3.0`) — HTTP API server (`type: "module"`)
- **MongoDB** & **Mongoose** (`^9.13.6`) — ODM, schema validation, and timestamps
- **Zod** (`^4.6.7`) — Request payload parsing and validation
- **cors** (`^2.8.6`) & **dotenv** (`^18.0.10`) — CORS configuration and environment loading
- **Jest** (`^30.5.2`), **Supertest** (`^7.3.2`), & **mongodb-memory-server** (`^12.0.0`) — Isolated integration tests
- **Nodemon** (`^3.1.14`) — Development auto-reload

### Frontend (`client/`)
- **React** (`^19.3.1`) & **Vite** (`^8.4.3`) — UI components and fast dev/build tooling
- **Axios** (`^1.22.0`) — API client (`snippetsApi.js`)
- **Lucide React** (`^1.94.0`) — UI icons (`Search`, `Star`, `Copy`, `Check`, `Pencil`, `Trash2`, `Code2`, `Plus`, `X`)
- **Oxlint** (`^1.97.0`) — Frontend linting

---

## Application Architecture & Folder Structure

The backend follows a layered architecture (**Routes → Controllers → Services → Models**) with centralized async error wrapping and validation, while the frontend separates API calls, stateful container logic, and presentational UI components.

```text
code-snippet-manager/
├── .gitignore
├── README.md
├── client/                         # React + Vite frontend
│   ├── .env.example                # Frontend environment variable template
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/
│       │   └── snippetsApi.js      # Axios instance & CRUD API helpers
│       ├── components/
│       │   ├── FilterBar.jsx       # Search input, language dropdown, favorite toggle
│       │   ├── SnippetCard.jsx     # Card UI, copy button, favorite/edit/delete actions
│       │   └── SnippetModal.jsx    # Create/Edit form with client validation
│       ├── App.css                 # Dark-theme layout, grid, card, and modal styles
│       ├── App.jsx                 # State management, debounced fetching, handlers
│       ├── index.css
│       └── main.jsx
└── server/                         # Express + Mongoose API
    ├── .env.example                # Backend environment variable template
    ├── package.json
    ├── server.js                   # Entry point: loads env, connects DB, starts server
    ├── scripts/
    │   └── seed.js                 # Populates 5 sample snippets & syncs indexes
    ├── tests/
    │   └── snippets.test.js        # Supertest + MongoMemoryServer API test suite
    └── src/
        ├── app.js                  # Express app, CORS, JSON parser, routes, 404 & errorHandler
        ├── config/
        │   └── db.js               # Mongoose connection helper
        ├── controllers/
        │   └── snippetController.js # Parses requests (Zod) & delegates to service layer
        ├── middlewares/
        │   ├── asyncHandler.js     # Forwards rejected async route promises to next()
        │   └── errorHandler.js     # Normalizes Zod, Mongoose, and generic errors
        ├── models/
        │   └── Snippet.js          # Mongoose schema, validation rules, and text index
        ├── routes/
        │   └── snippetRoutes.js    # Maps /api/v1/snippets and /:id endpoints
        ├── services/
        │   └── snippetService.js   # Query building & Mongoose CRUD operations
        └── validators/
            └── snippetValidator.js # Zod schemas & supported LANGUAGES enum
```

### Request Flow

1. **Client UI** (`App.jsx`) triggers an action (e.g., filter change, create, edit, favorite toggle, delete) and calls `snippetsApi.js` via Axios targeting `VITE_API_URL`.
2. **Express App** (`server/src/app.js`) applies CORS (`CLIENT_URL`) and `express.json()`, then routes `/api/v1/snippets` to `snippetRoutes.js`.
3. **Route & Async Wrapper** (`snippetRoutes.js` + `asyncHandler.js`) invokes the matching handler in `snippetController.js` and forwards any thrown error to `errorHandler.js`.
4. **Controller & Validator** (`snippetController.js` + `snippetValidator.js`) validates `req.body` with Zod (`createSnippetSchema` / `updateSnippetSchema`) before calling `snippetService.js`.
5. **Service & Model** (`snippetService.js` + `Snippet.js`) builds MongoDB filter queries and executes Mongoose operations, returning `{ success: true, data }` responses.

---

## Setup & Installation

### Prerequisites

- **Node.js** `v18+` (with `npm`)
- **MongoDB** (local instance or MongoDB Atlas URI)

### 1. Clone the Repository

```bash
git clone https://github.com/Ganesh2045/code-snippet-manager.git
cd code-snippet-manager
```

### 2. Configure Environment Variables

Copy the example environment files and update them for your environment:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`** (see `server/.env.example`):

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/snippetvault
CLIENT_URL=http://localhost:5173
```

> **macOS Note:** Port `5000` is commonly occupied by macOS Control Center (AirPlay Receiver). Using `PORT=5001` avoids `403 Forbidden` AirTunes responses when requesting `http://localhost:5000`.

**`client/.env`** (see `client/.env.example`):

```env
VITE_API_URL=http://localhost:5001/api/v1
```

### 3. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 4. Seed Sample Data (Optional)

From `server/`, run the seed script to clear existing snippets, sync indexes, and insert 5 sample snippets (Docker, JavaScript, Python, SQL, Bash):

```bash
cd server
npm run seed
```

---

## Running the Application

### Backend Development Server

```bash
cd server
npm run dev
```

- Uses `nodemon server.js` and listens on `http://localhost:5001` (or the configured `PORT`).
- Health check endpoint: `GET /api/health` → `{ "status": "ok" }`.

### Frontend Development Server

```bash
cd client
npm run dev
```

- Starts Vite at `http://localhost:5173/`.

### Running the Automated Test Suite

The backend integration suite uses **Jest**, **Supertest**, and **mongodb-memory-server** (no external MongoDB connection required):

```bash
cd server
npm test
```

You can also verify the frontend production bundle and lint checks from `client/`:

```bash
cd client
npm run build
npm run lint
```

---

## Screenshots & Demonstration

### `Code0` / `CodeZero` Audit & Analysis Screenshots

1. **Tracing `POST /api/v1/snippets` Request, Validation & Error Flow**
   ![CodeZero Request and Validation Flow](docs/media/codezero-1-request-validation-flow.jpg)

2. **Inspecting `listSnippets` Filtering & Text Index (`language_override: "searchLanguage"`)**
   ![CodeZero MongoDB Filtering and Text Index](docs/media/codezero-2-mongodb-filtering-index.png)

3. **Auditing Environment Variable Loading (`server.js` vs `seed.js`)**
   ![CodeZero Environment Loading Audit](docs/media/codezero-3-env-loading-audit.jpg)

4. **Reviewing Jest/Supertest Hooks & Test Cases (`snippets.test.js`)**
   ![CodeZero Test Suite Walkthrough](docs/media/codezero-4-test-suite-walkthrough.png)

5. **Edge Cases & Coverage Gap Summary**
   ![CodeZero Edge Cases Summary](docs/media/codezero-5-edge-cases-summary.png)

---

## AI Development Experience (`Code0` VS Code Extension)

During development and repository auditing, the **`Code0`** VS Code extension was used as a coding assistant for tracing flows, drafting boilerplate, and reviewing edge cases, while every behavior was verified locally through unit/integration tests, builds, and runtime checks.

### 1. Tracing Request, Validation & Error Flow
- **How `Code0` helped**: Assisted in wiring the Express pipeline across `snippetRoutes.js`, `asyncHandler.js`, `snippetController.js`, `snippetValidator.js` (Zod), and `errorHandler.js` so async route errors forward cleanly to one error middleware.
- **What I independently verified or caught**: Verified Zod v4 error formatting in `errorHandler.js` (checking `err.errors || err.issues || []`), confirmed `mongoose.Error.CastError` and `ValidationError` branches return `400` instead of `500`, and tested missing required fields and malformed ObjectIds through Supertest.
- **Final outcome**: Predictable `{ success: false, error: { message, details? } }` responses across all validation, cast, and 404 failure paths.

### 2. Inspecting MongoDB Filtering & Text Index Behavior
- **How `Code0` helped**: Drafted the `listSnippets` filter builder in `snippetService.js` (`language`, `favorite`, and `$or` search across `title`, `description`, and `tags`) alongside the Mongoose text index in `Snippet.js`.
- **What I independently verified or caught**: Verified why `language_override: "searchLanguage"` is required on the text index so documents with `language: "Docker"` or `"Bash"` do not conflict with MongoDB's default `language` text-index key, and noted that `listSnippets` uses `new RegExp(search.trim(), "i")` rather than `$text` (documenting unescaped regex characters as a known limitation).
- **Final outcome**: Language, favorite, and text search filters compose cleanly in `Snippet.find(filter).sort({ createdAt: -1 })` and pass automated filter tests.

### 3. Auditing Environment Loading Across `server.js` & `seed.js`
- **How `Code0` helped**: Helped inspect startup configuration across `server.js`, `scripts/seed.js`, `src/app.js`, and `.env.example` templates to ensure consistent behavior across scripts.
- **What I independently verified or caught**: Caught two concrete issues during the audit: (1) `server.js` originally used `import "dotenv/config"`, which depends on `process.cwd()` and would miss `server/.env` if launched from the repository root, whereas `app.js` reads `process.env.CLIENT_URL` at import time; and (2) macOS Control Center (`AirTunes`) occupies port `5000` with `403 Forbidden`. Updated `server.js` to resolve `path.resolve(__dirname, ".env")` before dynamically importing `app.js` and `db.js` (matching `seed.js`), and standardized the default dev port on `5001`.
- **Final outcome**: `npm run dev`, `npm run seed`, and direct `node server/server.js` invocations resolve `server/.env` consistently without hardcoded secrets.

### 4. Reviewing Frontend State & Jest/Supertest Tests
- **How `Code0` helped**: Helped scaffold the React UI (`App.jsx`, `FilterBar.jsx`, `SnippetCard.jsx`, `SnippetModal.jsx`) and the `Jest` + `Supertest` + `mongodb-memory-server` integration suite in `server/tests/snippets.test.js`.
- **What I independently verified or caught**: Checked `SnippetCard.jsx` clipboard timer cleanup on unmount, reviewed `App.jsx` `200ms` debounced fetching and optimistic favorite/delete state updates, ran `oxlint` (confirming `0` errors and noting the `SnippetModal.jsx` `set-state-in-effect` warning), and executed `npm test` and `vite build` after all edits.
- **Final outcome**: All 5 backend integration tests pass in isolation and the Vite production bundle compiles cleanly.

---

## Known Limitations & Future Improvements

- **No Authentication or Multi-User Isolation**: Snippets live in a single shared collection; adding JWT/session auth and per-user ownership (`userId`) is the primary next step.
- **Regex Search Escaping & Text Index Usage**: `snippetService.js` currently passes `search.trim()` directly into `new RegExp(search.trim(), "i")` (special regex characters like `[` or `(` in a query can throw a `SyntaxError`), and the MongoDB text index in `Snippet.js` is not yet used for ranked `$text` search.
- **No Pagination**: `GET /api/v1/snippets` returns all matching documents at once; cursor or page/limit pagination would improve scalability for larger libraries.
- **No Syntax Highlighting or Delete Confirmation**: Code blocks render inside `<pre><code>` without language-specific token highlighting (e.g., Prism/Shiki), and clicking delete immediately removes the snippet without a confirmation prompt.
- **Frontend Automated Tests**: Backend integration tests are in place, while frontend component/E2E tests (e.g., Vitest + React Testing Library) are not yet implemented.
