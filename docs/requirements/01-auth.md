# Feature: Authentication

**Status:** In progress (core done; refinements possible)  
**Owner:** Le Vu Ngan Lam — nganlamforwork@gmail.com  
**Last updated:** 2025-01-30

---

## Project context

**Engiunity** is an **English Self-Learning website with AI**. This document covers **Authentication** only. Other features (learning content, AI practice, progress, etc.) will be described in separate requirement docs.

Learners and admins need to **sign in securely** and **stay signed in** so they can use the app (lessons, AI exercises, dashboard) without re-entering credentials on every visit.

---

## Goal / Problem

Users need a secure way to **sign in** to the application and **stay signed in** across sessions. The system must:

- Identify who the user is (email + password).
- Issue tokens the client can use to call protected APIs (e.g. learning progress, AI practice).
- Allow **refreshing** the access token when it expires, without asking for password again.

---

## User stories

1. **Login**  
   As a **learner or admin**, I want to **log in with my email and password** so that I can access my account and use the English learning features.

2. **Stay signed in (refresh)**  
   As a **user**, I want the application to **get a new access token using my refresh token** so that I stay signed in without typing my password again when the access token expires.

3. **Current user**  
   As a **logged-in user**, I want to **see who I am** (my id, name, email, role) so that the app can show my profile, dashboard, or personalize the experience (e.g. “Welcome back, [name]”).

---

## Acceptance criteria

### Login

- [x] User can submit **email** and **password**.
- [x] If credentials are valid, the system returns an **access token** in the response body (e.g. JSON `{ "accessToken": "..." }`).
- [x] If credentials are valid, the system sets a **refresh token** in an HTTP-only cookie (path scoped to refresh endpoint) so the client can refresh without storing the token in JS.
- [x] If credentials are invalid, the system returns **401 Unauthorized** (no user details leaked).
- [x] Email and password are required; invalid format or missing fields return **400** with clear validation messages (e.g. field → message map).

### Refresh token

- [x] Client can call the refresh endpoint **without** sending credentials; the server uses the **refresh token from the cookie**.
- [x] If the refresh token is valid and not expired, the server returns a **new access token** in the response body.
- [x] If the refresh token is missing, invalid, or expired, the server returns **401 Unauthorized**.

### Current user (Me)

- [x] An **authenticated** user can call the “me” endpoint with the access token in `Authorization: Bearer <token>`.
- [x] The response returns the **current user’s** data (at least: id, name, email; optionally createdAt, role).
- [x] If the user is not authenticated or token is invalid/expired, the server returns **401**.

---

## Implementation status

| Area          | Status   | Notes                                                                                                                 |
| ------------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| Login         | **Done** | POST `/auth/login`; access token in body; refresh token in cookie; 401 on bad credentials; validation (LoginRequest). |
| Refresh token | **Done** | POST `/auth/refresh`; cookie `refreshToken`; returns new access token; 401 if invalid/expired.                        |
| Current user  | **Done** | GET `/auth/me`; Bearer token; returns UserDto (id, name, email, createdAt).                                           |

**Known / optional refinements**

- **Token expiration:** Access and refresh expiration are configurable (e.g. short-lived access, longer-lived refresh). Product may want to document or tune values (e.g. 1 min access for testing vs 15 min for production).
- **Cookie:** Refresh cookie is HttpOnly, path `/auth/refresh`, Secure. For local dev over HTTP, Secure may need to be toggled or cookie may not be sent (environment-specific).
- **Role in response:** “Me” can expose `role` (USER/ADMIN) if the frontend needs it for UI (e.g. show admin menu). Current UserDto may or may not include role; add to DTO if needed.

---

## API contract (summary)

| Action       | Method | Endpoint        | Request body          | Response (success)                                  | Response (error)                    |
| ------------ | ------ | --------------- | --------------------- | --------------------------------------------------- | ----------------------------------- |
| Login        | POST   | `/auth/login`   | `{ email, password }` | 200 + `{ accessToken }` + Set-Cookie (refreshToken) | 400 validation, 401 bad credentials |
| Refresh      | POST   | `/auth/refresh` | (none; cookie)        | 200 + `{ accessToken }`                             | 401 missing/invalid/expired         |
| Current user | GET    | `/auth/me`      | (none; Bearer header) | 200 + user object                                   | 401 unauthenticated                 |

**Headers**

- Login/Refresh: `Content-Type: application/json` where body is sent.
- Me and all protected APIs: `Authorization: Bearer <accessToken>`.

**Error response format**

- Validation (400): body as map of field name → error message (e.g. `{ "email": "Email is required.", "password": "Password must be between 6 to 25 characters" }`).
- Unauthorized (401): no body or minimal message; client should clear token and redirect to login.

---

## Scope

**In scope**

- Login with email + password.
- Issuing access token (short-lived) and refresh token (longer-lived).
- Storing refresh token in HTTP-only cookie; issuing new access token via refresh endpoint.
- Endpoint to return current user info for the authenticated user.
- Appropriate HTTP status codes (400, 401) and validation messages.

**Out of scope (for this feature)**

- Social login (Google, Facebook, etc.).
- “Forgot password” / reset password flow.
- Multi-factor authentication (MFA).
- Remember-me vs session timeout UX (can be refined later).
- Email verification before first login (may be a separate User/Registration requirement).

---

## Security & product notes

- Access token is sent in `Authorization: Bearer <token>` for all protected APIs (e.g. learning progress, AI exercises).
- Refresh token cookie should remain HttpOnly and path-scoped to reduce XSS risk; client never reads it in JS.
- Token expiration is configuration; product may define “short-lived access” and “longer-lived refresh” (e.g. 15 min / 7 days) and document for frontend (e.g. when to call refresh).
- For an **English Self-Learning + AI** product, Auth is the foundation; future features (e.g. learner vs admin roles, progress sync, AI usage) will all depend on a stable “current user” identity from this feature.
