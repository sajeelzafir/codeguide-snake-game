# Backend Structure Document

## 1. Backend Architecture

Our backend is built on top of Next.js API routes and follows a lightweight, serverless-style design. It leverages familiar patterns and frameworks to ensure it scales smoothly, stays easy to maintain, and performs well under load.

### Key Components
- Next.js API Routes: Each endpoint is a standalone function that runs on demand, keeping the server stateless and easy to scale.
- Drizzle ORM: Provides type-safe database access to PostgreSQL, reducing runtime errors and streamlining query building.
- Authentication Library (better-auth): Handles user sessions and secure password management out of the box.
- Middleware: Custom middleware ensures that protected routes verify user sessions before proceeding.

### How It Supports Our Goals
- Scalability: Serverless functions spin up on demand (Vercel), so we only pay for what we use and can handle sudden traffic spikes.
- Maintainability: Clear separation of concerns (API routes, authentication logic, data models) means each part can be updated independently.
- Performance: Lightweight functions start quickly, and Drizzle’s minimal SQL wrapper keeps queries fast and predictable.

## 2. Database Management

We use a relational database (PostgreSQL) to store user accounts, game scores, and related metadata. Drizzle ORM sits between our code and the database, offering:

- **Type Safety**: Schema definitions in TypeScript ensure compile-time checks.
- **Migration Support**: Simple scripts to evolve the database schema as the game grows.
- **Connection Pooling**: The ORM manages database connections efficiently.

Data access patterns:
- Read-heavy for leaderboards (cached at the CDN edge when possible).
- Write operations on score submissions (small, frequent inserts).
- Auth flows (login, signup) read and write to the users table.

## 3. Database Schema

Below is our SQL schema for PostgreSQL. It includes two main tables: `users` and `scores`.

```sql
-- Users table stores player accounts
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Scores table stores each game result linked to a user
CREATE TABLE scores (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index to speed up leaderboard queries
CREATE INDEX idx_scores_score_desc ON scores(score DESC);
```  

## 4. API Design and Endpoints

We expose a set of RESTful endpoints via Next.js API routes. Each endpoint returns JSON and follows a clear request/response contract.

### Authentication
- `POST /api/auth/signup`  
  Purpose: Create a new user account.  
  Body: `{ email, password }`  
  Response: `{ user: { id, email }, token }`

- `POST /api/auth/login`  
  Purpose: Sign in an existing user.  
  Body: `{ email, password }`  
  Response: `{ user: { id, email }, token }`

- `GET /api/auth/me`  
  Purpose: Retrieve current user profile.  
  Auth: Requires valid session token.  
  Response: `{ id, email, created_at }`

### Game Data
- `POST /api/scores`  
  Purpose: Submit a finished game score.  
  Auth: Requires valid session.  
  Body: `{ score }`  
  Response: `{ id, user_id, score, created_at }`

- `GET /api/leaderboard`  
  Purpose: Fetch top scores across all players.  
  Params: `?limit=10` (optional)  
  Response: `[{ user_id, email, score, created_at }, …]`

- `GET /api/scores`  
  Purpose: Fetch scores for the logged-in user.  
  Auth: Requires valid session.  
  Response: `[{ id, score, created_at }, …]`

## 5. Hosting Solutions

### Production
- **Vercel**: Our front end and API routes are deployed as serverless functions on the Vercel platform. Benefits:  
  - Global edge network for low-latency responses  
  - Built-in CDN for static assets  
  - Automatic HTTPS and domain management

- **Managed PostgreSQL** (e.g., AWS RDS, Supabase, or ElephantSQL)  
  Benefits: automated backups, high availability, and easy scaling.

### Development
- **Docker & Docker Compose**: One-command setup spins up:  
  - Next.js server (dev mode)  
  - PostgreSQL database container  
  - Shared network and volumes for persistent data

## 6. Infrastructure Components

- **Load Balancing**: Handled automatically by Vercel across multiple edge regions.
- **CDN**: Vercel’s CDN caches static content (JS, CSS, images) and can cache API responses for public data like the leaderboard.
- **Connection Pooling**: Drizzle ORM or a pooling middleware ensures the database isn’t overwhelmed by connections from serverless instances.
- **Environment Variables**: Securely store secrets (DB credentials, JWT secret) via Vercel’s dashboard or `.env` locally.

## 7. Security Measures

- **Password Hashing**: `bcrypt` hashes and salts user passwords before storage.
- **Authentication**: Token-based sessions (JWT or encrypted cookies) with automatic expiry.
- **Authorization**: Middleware on protected routes verifies the token and loads the user context.
- **Transport Security**: HTTPS/TLS enforced at the edge (Vercel) and for database connections.
- **Data Encryption at Rest**: Managed database service encrypts backups and storage volumes.
- **Input Validation**: All API inputs are validated and sanitized to prevent injection attacks.
- **Rate Limiting (Optional)**: Can be added via Vercel edge functions or a simple in-memory store for score submissions.

## 8. Monitoring and Maintenance

- **Logging**: Vercel’s built-in logs capture request/response cycles, errors, and serverless function performance.
- **Error Tracking**: Integrate tools like Sentry or LogRocket for real-time alerts on exceptions.
- **Database Health**: Use the managed provider’s dashboard for metrics (CPU, memory, connections) and set up automated alerts on thresholds.
- **Backups & Migrations**:
  - Automatic daily backups by the managed DB provider.
  - Drizzle ORM migration scripts track schema changes and can be run as part of the CI/CD pipeline.
- **Dependency Updates**: Regularly upgrade Next.js, Drizzle, and other libraries using automated tools (Dependabot or Renovate).

## 9. Conclusion and Overall Backend Summary

This backend is designed to be reliable, secure, and easy to extend. By building on Next.js API routes and Drizzle ORM with PostgreSQL, we achieve:

- **Rapid Development**: Pre-wired auth, database access, and deployment pipelines let you focus on the Snake game logic.
- **Scalability**: Serverless functions plus a managed database ensure we can handle growth without major re-architecture.
- **Maintainability**: Clear folder structure, strong typing, and automated migrations keep the codebase organized and safe.

With this foundation in place, adding new features—like enhanced leaderboards, social sharing, or in-game achievements—becomes a matter of writing simple API routes, updating the schema, and wiring up new components. You can confidently build out a full-featured Snake game experience backed by a rock-solid server architecture.