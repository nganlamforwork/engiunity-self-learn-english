# Feature: User management

**Status:** In progress (most done; one known bug)  
**Owner:** Le Vu Ngan Lam — nganlamforwork@gmail.com  
**Last updated:** 2025-01-30

---

## Project context

**Engiunity** is an **English Self-Learning website with AI**. This document covers **User management** only: registration, profile data (name, email), listing, update, delete, and change password. Learning-specific profile (e.g. level, progress, preferences) will be described in other requirement docs.

We need **user accounts** so that learners can have a persistent identity, save progress, and use AI features; admins need to manage users and access.

---

## Goal / Problem

The application must **manage users**:

- Allow **visitors** to **register** (name, email, password) so they become learners.
- Let **authenticated users** view and update user data (including themselves).
- Support **changing password** securely (current + new password).
- Allow **listing** users (e.g. for admin or future features) with sorting.
- Support **deleting** users (e.g. account removal or moderation).

Roles (USER, ADMIN) are in scope; who can update/delete which user (self vs admin) can be refined in backlog.

---

## User stories

1. **Registration**  
   As a **visitor**, I want to **create an account** with name, email, and password so that I can log in and use the English learning and AI features.

2. **List users**  
   As an **authenticated user** (or **admin**), I want to **see a list of users** (id, name, email) so that I can browse or manage users (permissions to be refined).

3. **View user**  
   As an **authenticated user**, I want to **view a user’s basic info** by id so that I can see their profile or details.

4. **Update user**  
   As an **authenticated user**, I want to **update my (or a user’s) name and email** so that my profile stays correct.  
   _(Refinement: restrict update to self only, or allow admin to update any user — to be decided in backlog.)_

5. **Delete user**  
   As an **authenticated user** (or **admin**), I want to **delete a user** so that we can remove accounts (e.g. on request or for moderation).  
   _(Refinement: only self, or only admin — to be decided in backlog.)_

6. **Change password**  
   As a **logged-in user**, I want to **change my password** by providing my current password and a new one so that I can keep my account secure.

---

## Acceptance criteria

### Registration

- [x] User can submit **name**, **email**, and **password**.
- [x] Email must be **unique**; if already registered, return **400** with a clear message (e.g. `{ "email": "Email is already registered." }`).
- [x] Email must be valid format and stored in a **consistent format** (e.g. lowercase).
- [x] Password must meet **length/strength rules** (e.g. min 6, max 25 characters); otherwise **400** with validation message.
- [x] On success, system creates the user with default role **USER** and returns **201 Created** with user data (id, name, email, createdAt) and **Location** header (e.g. `/users/{id}`).

### List users

- [x] **Authenticated** user can call the list endpoint (GET `/users`).
- [x] Response returns **list of users** with at least id, name, email (and optionally createdAt).
- [x] Support **sorting** by at least one field (e.g. `?sort=name` or `?sort=email`); default sort is defined (e.g. by name).

### View user

- [x] **Authenticated** user can request a user by **id** (GET `/users/{id}`).
- [x] If the id exists, return **200** with that user’s data (id, name, email, createdAt).
- [x] If the id does not exist, return **404**.

### Update user

- [x] **Authenticated** user can send an update (name, email) for a user by **id** (PUT `/users/{id}`).
- [x] If the user exists, update the allowed fields and return **200** with updated user data.
- [x] If the user does not exist, return **404**.
- [ ] **Refinement:** Validation for email format and **uniqueness when email is changed** (return 400 if new email already taken). Currently backend may not check uniqueness on update.
- [ ] **Refinement:** Authorization: restrict update to **self only** or allow **admin** to update any user (currently any authenticated user can update any user).

### Delete user

- [x] **Authenticated** user can delete a user by **id** (DELETE `/users/{id}`).
- [x] If the user exists, remove them and return **204 No Content**.
- [x] If the user does not exist, return **404**.
- [ ] **Refinement:** Authorization: restrict to **self only** (delete own account) or **admin only** (currently any authenticated user can delete any user).

### Change password

- [x] **Authenticated** user can call change-password for a user **id** (POST `/users/{id}/change-password`) with body `{ oldPassword, newPassword }`.
- [ ] If **current password** is wrong, return **401 Unauthorized**. _(Implemented but see known bug below.)_
- [ ] If current password is correct, **hash the new password** and save; return **204** or success. _(Implemented but see known bug below.)_
- [ ] New password must meet same rules as registration (e.g. min 6, max 25); otherwise **400** with validation message. _(Not yet: no validation on new password in request DTO.)_

---

## Implementation status

| Area            | Status                     | Notes                                                                                                                                                                                                                                                                                                                                   |
| --------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration    | **Done**                   | POST `/users`; name, email (lowercase), password 6–25; unique email → 400; 201 + Location; role USER; password hashed (BCrypt).                                                                                                                                                                                                         |
| List users      | **Done**                   | GET `/users`; optional `?sort=name` or `?sort=email`; default name; returns id, name, email, createdAt.                                                                                                                                                                                                                                 |
| View user       | **Done**                   | GET `/users/{id}`; 200 with user; 404 if not found.                                                                                                                                                                                                                                                                                     |
| Update user     | **Done** (refinement open) | PUT `/users/{id}`; name, email; 200 / 404. No authz check (any user can update any user). Email uniqueness on change not verified.                                                                                                                                                                                                      |
| Delete user     | **Done** (refinement open) | DELETE `/users/{id}`; 204 / 404. No authz check (any user can delete any user).                                                                                                                                                                                                                                                         |
| Change password | **Bug**                    | Endpoint exists; 404/204 behavior correct. **Known bug:** (1) Old password is compared with **plain text** to stored hash — must use `PasswordEncoder.matches(oldPassword, user.getPassword())`. (2) New password is saved **without hashing** — must encode before save. (3) No validation on `newPassword` (length, etc.) in request. |

**Backlog / refinements**

1. **Change password:** Fix old-password check (use PasswordEncoder), hash new password before save, add validation for new password (e.g. 6–25 chars).
2. **Update user:** Add email uniqueness check when email is changed; return 400 if new email already taken.
3. **Authorization:** Decide and implement who can update/delete whom (e.g. user can only update/delete self; admin can update/delete any user).

---

## API contract (summary)

| Action          | Method | Endpoint                      | Request body                   | Response (success)    | Response (error)                 |
| --------------- | ------ | ----------------------------- | ------------------------------ | --------------------- | -------------------------------- |
| Register        | POST   | `/users`                      | `{ name, email, password }`    | 201 + user + Location | 400 validation / duplicate email |
| List users      | GET    | `/users?sort=name\|email`     | —                              | 200 + array of users  | 401 unauthenticated              |
| Get user        | GET    | `/users/{id}`                 | —                              | 200 + user            | 401, 404                         |
| Update user     | PUT    | `/users/{id}`                 | `{ name?, email? }`            | 200 + user            | 400, 401, 404                    |
| Delete user     | DELETE | `/users/{id}`                 | —                              | 204                   | 401, 404                         |
| Change password | POST   | `/users/{id}/change-password` | `{ oldPassword, newPassword }` | 204                   | 400, 401, 404                    |

**User object (response)**  
At least: `id`, `name`, `email`, `createdAt` (formatted). Password is never returned.

**Error response format**

- Validation (400): map of field → message (e.g. `{ "email": "Email is already registered." }`).
- Unauthorized (401): e.g. wrong current password on change-password.
- Not found (404): user id does not exist.

---

## Scope

**In scope**

- Register with name, email, password (role USER).
- List users (sorted), get user by id, update user (name, email), delete user, change password.
- Validation and clear error responses (400, 401, 404).
- Password stored securely (hashed); never returned in API responses.
- Roles USER and ADMIN (admin-only routes, e.g. `/admin/**`, are separate; user CRUD currently does not enforce “self only” vs “admin”).

**Out of scope (for this feature)**

- Extended profile (bio, avatar, learning preferences, level) — separate “Profile” or “Learner profile” feature.
- Email verification / confirm email before first login.
- Admin-only bulk actions or advanced filters (can be added later).
- Rate limiting or account lockout (non-functional requirements later).
- Learning progress, AI usage, or other product-specific user data (other requirement docs).

---

## Notes

- “Authenticated user” means the client sends a valid access token in `Authorization: Bearer <token>`.
- User data in responses must never include password or raw security fields.
- Change password **must** verify current password (via PasswordEncoder) and **must** hash the new password before saving — currently both are incorrect and should be fixed in backlog.
- For an **English Self-Learning + AI** product, User management is the basis for learner identity; future features (progress, AI history, preferences) will reference the same user id and profile.
