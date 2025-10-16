# Security Guideline Document for codeguide-starter-snake-game

This document defines security best practices and requirements for the **codeguide-starter-snake-game** project, a Next.js full-stack template extended to host a web-based Snake game with persistent user data. Implement these guidelines throughout your development lifecycle to ensure a robust, secure, and maintainable application.

---

## 1. Security by Design
- Integrate security reviews into every design and sprint planning session.
- Clearly define trust boundaries (e.g., client vs. server vs. database).
- Threat model new features (e.g., score submission endpoints) before implementation.
- Leverage automated security testing in CI/CD (SCA, ESLint security plugins).

## 2. Authentication & Access Control
1. **User Authentication**
   - Continue using the built-in authentication system (`better-auth`).
   - Enforce strong password policies: minimum 12 characters, mixed case, symbols.
   - Use bcrypt with per-user salt; consider migrating to Argon2 for future hardening.
2. **Session Management & JWTs**
   - Issue unguessable session IDs or signed JWTs; validate `exp` and `iat` on every API call.
   - Set session timeout: idle (15 min) and absolute (8 hr).
   - Store session tokens in `HttpOnly`, `Secure`, `SameSite=Strict` cookies.
3. **Role-Based Access Control (RBAC)**
   - Define a `player` role with minimal permissions: access to `/play`, `/api/scores`, `/api/leaderboard`.
   - Deny all other API routes by default; explicitly allow in route middleware.
4. **Multi-Factor Authentication (MFA)**
   - Plan MFA for high-score modifications or administrative actions.
   - Integrate TOTP or WebAuthn for optional second factor.

## 3. Input Handling & Processing
- **Server-Side Validation**: Validate all incoming JSON payloads (score submissions, leaderboard queries) using a schema validator (e.g., Zod).
- **Prevent Injection**:
  - Rely on Drizzle ORM’s parameterized queries to avoid SQL injection.
  - Never interpolate user input into raw SQL or OS commands.
- **XSS & Output Encoding**:
  - Encode all user-supplied strings (e.g., player names) when rendering in React.
  - Use a strict Content Security Policy to block inline scripts (`script-src 'self'; object-src 'none';`).
- **Redirect Validation**:
  - If redirecting after login/logout, validate `redirect` targets against an allow-list of internal paths.
- **File Uploads**: (If any future file uploads are introduced)
  - Limit file types and sizes; scan files for malware; store outside `/public`.

## 4. Data Protection & Privacy
- **Encryption in Transit**: Enforce HTTPS (TLS 1.2+) on Vercel and locally. Redirect HTTP → HTTPS.
- **Encryption at Rest**:
  - Rely on the database’s native encryption (e.g., Transparent Data Encryption).
  - Ensure backups are encrypted.
- **Secrets Management**:
  - Do not hard-code database credentials or API keys.
  - Store secrets in environment variables on Vercel or use a Vault service.
- **Least Privilege**:
  - Grant the database user only `INSERT`/`SELECT` on the `scores` table, and `SELECT`/`UPDATE` on `users` where needed.
- **Data Retention & Privacy**:
  - Comply with GDPR/CCPA: provide endpoints for users to delete their account and associated scores.
  - Mask or purge PII on user request.

## 5. API & Service Security
1. **Endpoint Protection**
   - Secure `/api/scores` (POST) and `/api/leaderboard` (GET) using session or JWT middleware.
   - Validate and sanitize request bodies with a shared validator.
2. **Rate Limiting & Throttling**
   - Apply per-user rate limits (e.g., 100 score submissions per day) using a middleware like `express-rate-limit` or Vercel Edge config.
3. **CORS**
   - Restrict CORS to your game’s origin(s) only. Avoid wildcards.
4. **API Versioning**
   - Prefix game endpoints with `/api/v1/` to manage future changes gracefully.
5. **Minimal Data Exposure**
   - Return only necessary fields in JSON responses (e.g., `username`, `score`, `createdAt`).

## 6. Web Application Security Hygiene
- **Security Headers** (via `next.config.js` or a custom server):
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `Content-Security-Policy` as above
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: no-referrer-when-downgrade`
- **CSRF Protection**
  - For state-changing requests (if not purely token-based), implement anti-CSRF tokens via `next-auth` or a similar library.
- **Cookie Security**
  - All cookies must include `HttpOnly`, `Secure`, and `SameSite=Strict`.
- **Clickjacking Defense**
  - Enforce `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`.
- **Subresource Integrity (SRI)**
  - When loading any external script or style, include `integrity` and `crossorigin` attributes.

## 7. Infrastructure & Configuration Management
- **Docker Hardening**:
  - Build images with a non-root user.
  - Minimize layers; exclude dev dependencies in production image.
  - Do not expose Postgres ports to the public internet; use Docker Compose network only.
- **Server Hardening**:
  - Disable default headers revealing frameworks/versions.
  - Keep the underlying Node.js and OS packages up to date.
- **CI/CD Security**:
  - Store environment variables securely in Vercel or GitHub Secrets.
  - Require reviews and passing tests before merging to `main`.
  - Scan pull requests with an SCA tool (e.g., Dependabot, Snyk).
- **Disable Debug in Production**:
  - Use `NODE_ENV=production` to turn off detailed error messages and stack traces.

## 8. Dependency Management
- Maintain a `package-lock.json` or `yarn.lock` for deterministic builds.
- Regularly audit dependencies (`npm audit`, `yarn audit`).
- Pin major versions of critical libraries (React, Next.js, Drizzle).
- Remove unused packages to reduce attack surface.

---

By adhering to these guidelines, the **codeguide-starter-snake-game** will maintain a strong security posture, protect user data, and ensure a reliable gaming experience for all players.
