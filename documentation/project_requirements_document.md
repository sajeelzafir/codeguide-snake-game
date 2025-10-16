# Project Requirements Document: Full-Stack Web-Based Snake Game

## 1. Project Overview

This project is a full-stack, web-based implementation of the classic Snake game, built on top of a Next.js starter template. It leverages existing authentication, theming, UI components, and database infrastructure so that developers can focus on implementing the core game logic and user experience. Players will sign up or log in, play the Snake game in their browser, and have their high scores saved and displayed on a global leaderboard.

The primary goal is to provide a polished, responsive game with persistent user data. Success is measured by a seamless sign-up/login flow, a smooth 60 fps game loop, reliable score storage, and an intuitive UI for the dashboard and leaderboard. A secondary objective is to demonstrate the extensibility of the starter codebase by adding game-specific components (GameBoard, Snake, Food) and API endpoints for score management.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (Version 1)
- User registration and login via email/password (bcrypt-hashed) using existing auth routes.  
- A `/play` page hosting the Snake game component.  
- Core Snake game logic: grid rendering, snake movement, food spawning, collision detection, score tracking.  
- Keyboard arrow-key controls for snake direction.  
- Game-over modal/dialog showing final score and "Play Again" button.  
- Backend API endpoints:  
  - POST `/api/scores` to submit the final score.  
  - GET `/api/leaderboard` to fetch top scores.  
- Persistent score storage in PostgreSQL via Drizzle ORM (scores table with `userId`, `score`, `createdAt`).  
- Leaderboard table component on a `/leaderboard` page or user dashboard.  
- User dashboard enhancements: display personal best, recent games, and a link to play again.  
- Theming support: light/dark mode toggle.  
- Docker and Docker Compose configuration for local development (app + database).  
- Basic unit tests for core game functions (collision detection, score incrementing).  

### Out-of-Scope (Future Phases)
- Real-time multiplayer or head-to-head mode.  
- Social features (chat, friend lists).  
- Mobile-native app (React Native or SwiftUI).  
- AI-powered game hints or bots.  
- Custom skins beyond global theming.  
- Advanced analytics or heatmaps of player behavior.  

## 3. User Flow

A first-time visitor lands on the home page and is prompted to sign up or log in. After creating an account (email, password) they are redirected to a protected dashboard. From the dashboard they can view personal stats—best score, recent sessions—and click a "Play Snake" button in the navigation or main content area.

Clicking "Play Snake" brings the user to the `/play` screen. The game board displays a grid (20×20 by default), the score at the top, and an on-screen theme toggle. The user controls the snake via arrow keys. When the snake collides with itself or a boundary, a game-over dialog appears showing the final score, with options to submit the score and replay or return to the dashboard. Submitting the score triggers a POST to `/api/scores`, and upon success the dashboard and leaderboard pages update to reflect the new high score.

## 4. Core Features

- **Authentication**  
  - Email/password sign-up and login (bcrypt).  
  - Protected routes for `/dashboard` and `/play`.
- **Game Engine**  
  - `GameBoard` component handling the game loop (using `requestAnimationFrame` / `setInterval`).  
  - `Snake` and `Food` subcomponents for rendering.  
  - State management via React hooks (`useReducer` or `useState`).  
  - Collision detection (self and wall).  
  - Score counter and increment logic.
- **Input Handling**  
  - Keyboard event listeners for arrow keys.  
  - Debounce or lockout to prevent rapid direction reversal.
- **API Endpoints**  
  - POST `/api/scores`: receive `{ score }`, validate session, insert record.  
  - GET `/api/leaderboard`: return top N scores with associated usernames and timestamps.
- **User Dashboard & Leaderboard**  
  - Extended dashboard displaying personal bests and recent games.  
  - Leaderboard table component to show global high scores.
- **UI & Theming**  
  - Tailwind CSS for styling the grid and components.  
  - `shadcn/ui` components for buttons, dialogs, tables.  
  - `next-themes` integration for light/dark mode.
- **Persistence**  
  - Drizzle ORM schema extension: `scores` table.  
  - PostgreSQL database connection.
- **Development & Deployment**  
  - Docker Compose for local dev.  
  - Vercel deployment support.
- **Testing**  
  - Unit tests (Jest + React Testing Library) for core game utilities.

## 5. Tech Stack & Tools

- Frontend: Next.js 13 (app router), React, TypeScript, Tailwind CSS, `shadcn/ui`, `next-themes`.  
- Backend: Next.js API routes, Node.js, TypeScript, bcrypt for password hashing.  
- Database: PostgreSQL, Drizzle ORM for type-safe schema and queries.  
- DevOps: Docker, Docker Compose, Vercel (for production).  
- Code Quality: ESLint, Prettier, TypeScript.  
- Testing: Jest, React Testing Library.  
- IDE: VS Code (recommended), with Docker and ESLint plugins.

## 6. Non-Functional Requirements

- **Performance**: 60 fps target for the game loop on modern desktops. API response times under 200 ms.  
- **Scalability**: Support at least 1,000 concurrent users without DB bottlenecks (use connection pooling).  
- **Security**: SSL/TLS for all requests. Secure session handling via HTTP-only cookies. Passwords hashed with bcrypt. Rate-limit score submissions (e.g., max 1 per second).  
- **Usability**: Responsive layout for desktop and tablet. Keyboard-only controls must work without mouse.  
- **Accessibility**: Ensure keyboard focus states are visible; use ARIA labels for dialogs.  
- **Compliance**: GDPR-ready user data handling; clear privacy policy placeholder.

## 7. Constraints & Assumptions

- Assumes availability of Next.js v13 and Node.js 16+.  
- PostgreSQL v13+ must be provisioned (local via Docker).  
- Drizzle ORM is already configured for `auth` schema; we will extend it.  
- Browser support: latest Chrome, Firefox, Edge—no IE11.  
- Single-player game only; no real-time sync across clients.  
- Users have modern keyboards for arrow-key input.

## 8. Known Issues & Potential Pitfalls

- **Game Loop Drift**: Using `setInterval` may cause drift at low frame rates. Mitigation: prefer `requestAnimationFrame` and time-based delta calculations.  
- **Rapid Key Presses**: Snake reversing on quick inputs can cause unintended self-collisions. Mitigation: ignore opposite-direction inputs until next frame.  
- **API Rate Limits**: If a user rapidly refreshes or replays, score submissions may overload the endpoint. Mitigation: implement server-side rate limiting and client debounce.  
- **DB Migrations**: Extending the Drizzle schema requires careful migration to avoid data loss. Mitigation: use a migration tool or script to add the `scores` table in a transactional manner.  
- **Mobile Responsiveness**: While desktop is primary, ensure the grid scales on tablets. Pitfall: very small screens may break layout. Mitigation: set minimum grid cell sizes and breakpoints.

---

This document provides a detailed blueprint for the AI model to generate all subsequent technical artifacts—tech stack docs, file structures, API specs, front-end and back-end guidelines—without ambiguity. If any detail above needs clarification, refer back to this PRD as the single source of truth.