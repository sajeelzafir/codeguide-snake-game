# Frontend Guideline Document for codeguide-starter-snake-game

This document outlines the frontend architecture, design principles, and technologies used in the codeguide-starter-snake-game project. It is written in everyday language so that anyone—technical or not—can understand how the frontend is set up and how to extend it for building a web-based Snake game.

## 1. Frontend Architecture

### Frameworks and Libraries
- **Next.js (App Router)**: Powers page-based routing, server-side rendering, and API routes. Its file-system routing makes it easy to add new pages like `/play` or `/leaderboard`.
- **React**: Provides the building blocks for UI components, including the dynamic game board, menus, dialogs, and score displays.
- **TypeScript**: Ensures all components and game logic (e.g., snake position, score structure) are strongly typed, reducing runtime errors.
- **Tailwind CSS**: A utility-first CSS framework for rapidly designing responsive layouts, game grids, and UI elements without writing custom CSS from scratch.
- **shadcn/ui**: A collection of pre-built, accessible UI components (buttons, dialogs, tables) that integrate seamlessly with Tailwind.
- **next-themes**: Manages light and dark theme switching and persists the user’s choice in local storage.

### How It Supports Scalability, Maintainability, and Performance
- **File-Based Organization**: Next.js `app/` and `components/` folders keep code modular and predictable when adding new features.
- **Component-Driven**: Encapsulating UI logic in small, reusable components (e.g., `GameBoard`, `Snake`, `Food`) makes the codebase easier to maintain and scale.
- **Type Safety**: TypeScript catches errors at build time, making large codebases safer to modify.
- **Utility-First Styling**: Tailwind’s purge process removes unused CSS, keeping the final bundle small.
- **Built-In Optimizations**: Next.js automatically splits code, optimizes images, and pre-renders pages where possible for faster load times.

## 2. Design Principles

### Usability
- **Clear Navigation**: Consistent menus and buttons (provided by shadcn/ui) guide users through login, gameplay, dashboards, and leaderboards.
- **Intuitive Controls**: Keyboard controls (arrow keys) for the Snake game, with clear on-screen instructions.

### Accessibility
- **Semantic HTML**: Proper use of `<button>`, `<table>`, `<dialog>`, and ARIA attributes ensures screen-reader compatibility.
- **Focus Management**: Modal dialogs trap focus when open, and all interactive elements are keyboard-navigable.

### Responsiveness
- **Mobile-First**: Tailwind’s responsive utilities adapt the game board and dashboard to various screen sizes—from phones to desktops.
- **Flexible Layouts**: Utility classes (e.g., `grid`, `flex`, `min-h-screen`) ensure components stretch or shrink smoothly.

## 3. Styling and Theming

### Styling Approach
- **Tailwind CSS**: Utility-first classes for margins, padding, colors, and typography. No additional pre-processor is needed.
- **BEM-Like Naming (Optional)**: For any custom CSS modules, use simple, readable class names (e.g., `.game-board__cell`).

### Theming
- **Light & Dark Modes**: Managed by `next-themes`. Tailwind’s `dark:` modifier provides alternate styles.
- **Dynamic Switching**: A toggle in the settings menu writes the chosen theme to localStorage and rehydrates on page load.

### Visual Style
- **Overall Feel**: Modern, flat design with subtle glassmorphism accents (semi-transparent panels with soft shadows) on dialogs and score overlays.

### Color Palette
- Primary: #4F46E5 (Indigo 600)
- Secondary: #ECC94B (Yellow 400)
- Accent: #38BDF8 (Sky 400)
- Background: #F9FAFB (Gray 50) for light, #1F2937 (Gray 800) for dark
- Surface/Card: #FFFFFF for light, #374151 (Gray 700) for dark
- Success: #48BB78 (Green 400)
- Danger: #F56565 (Red 400)

### Typography
- **Font Family**: Inter, with a fallback to system-ui.
- **Font Weights**: Regular (400) for body text, Medium (500) for buttons, and Bold (700) for headings.

## 4. Component Structure

### Organization
- **components/**: Houses reusable UI pieces. Suggested subfolder: `components/game/` for game-specific components (`GameBoard.tsx`, `Snake.tsx`, `Food.tsx`).
- **app/**: Contains page and layout files. e.g., `app/play/page.tsx` for the game screen, `app/dashboard/page.tsx` for the player dashboard.
- **lib/**: Utilities like authentication helpers (`lib/auth.ts`).
- **db/schema/**: Drizzle ORM schema files (extend with `game.ts` for scores).

### Reuse and Modularity
- Each component focuses on one responsibility: rendering the board, handling input, or displaying data. This makes testing and future changes straightforward.

## 5. State Management

### Local Component State
- **React Hooks**: `useState`, `useReducer` manage core game state (snake position, direction, food coordinates, score, and game-over flag).

### Shared or Global State
- **React Context** (optional): For global theme or authenticated user info across components.

### Data Fetching State
- **SWC / Fetch API**: Simple `fetch` calls to Next.js API routes for leaderboard and score submissions. Responses update local state.

## 6. Routing and Navigation

### Routing
- **Next.js App Router**: File-based routes under `app/`. Adding a `page.tsx` file automatically creates a route.
- **Dynamic Routes**: Use `[param]` syntax for any dynamic segments (e.g., `/api/scores/[id]`).

### Navigation
- **Link Component**: `next/link` to navigate between pages without full reloads.
- **Protected Routes**: Server components check authentication and redirect unauthenticated users to `/login`.

## 7. Performance Optimization

- **Code Splitting**: Next.js automatically splits code per page and dynamically imported component.
- **Lazy Loading**: Use `next/dynamic` for heavy components like the game board if initial load needs trimming.
- **Asset Optimization**: Tailwind CSS purge removes unused styles; Next.js optimizes images and fonts.
- **Memoization**: Use `React.memo` and `useCallback` to prevent unnecessary re-renders in the game loop.

## 8. Testing and Quality Assurance

### Unit and Integration Tests
- **Jest & React Testing Library**: Test small units—collision detection, score calculations, UI rendering.
- **Coverage**: Aim for at least 80% coverage on new game logic modules.

### End-to-End Tests
- **Cypress** (or Playwright): Script user flows like logging in, playing a quick game, submitting a score, and viewing the leaderboard.

### Linting and Formatting
- **ESLint**: Enforce code style and catch common bugs.
- **Prettier**: Auto-format code for consistency.

## 9. Conclusion and Overall Frontend Summary

This frontend setup—built on Next.js, React, and Tailwind—provides a scalable, maintainable, and high-performance foundation for a web-based Snake game. Key highlights:
- A **component-driven architecture** that keeps UI code modular and testable.
- **TypeScript** and **linting** tools that maintain code quality.
- **Theming** and **styling** powered by `next-themes` and Tailwind for a modern flat look with glassmorphism accents.
- A clear **state and routing** strategy leveraging React hooks and Next.js App Router.
- **Performance optimizations** baked in, from code splitting to CSS purging.
- A robust **testing** approach using Jest, React Testing Library, and end-to-end tests.

With these guidelines, anyone can confidently understand, extend, and maintain the frontend of the codeguide-starter-snake-game project, ensuring a smooth developer experience and an enjoyable game for players.