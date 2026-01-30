# Feature: User management

**Status:** Done (registration, list, view, update profile with extended fields, soft-delete, change-password, security authz all implemented)  
**Owner:** Le Vu Ngan Lam — nganlamforwork@gmail.com  
**Last updated:** 2025-01-30

---

## Project context

**Engiunity** is an **English Self-Learning website with AI**. This document covers **User management** and **Personal Profile**: registration, listing, update profile (including bio, avatar, preferences), delete, and change password. Learning-specific profile data (e.g. level, progress) will be described in other requirement docs.

We need **user accounts** so that learners have a persistent identity, save progress, and use AI features. Each user has a **Profile** containing personal details like bio, date of birth, phone, addresses, avatar link, and UI preferences (e.g. light/dark mode). Requirements follow **real-world** practice: email is the stable login identifier (not editable), and delete is soft delete.

---

## Goal / Problem

The application must **manage users** in a realistic way:

- Allow **visitors** to **register** (name, email, password); system creates the account with a **default profile** (name, email, role USER).
- **Email is immutable** — users cannot change email after registration.
- Let **authenticated users** **update their own profile**. This include basic info (name) and extended info: **bio**, **date of birth**, **phone number**, **addresses**, **avatar link**, and **UI preferences** (e.g. theme).
- Support **changing password** securely (current + new password) for **self only**.
- Allow **listing** users (active only).
- Support **soft deleting** users; **users cannot delete themselves**.

Roles (USER, ADMIN) are in scope; authorization (who can list/update/delete whom) is defined below and may be refined in backlog.

---

## User stories

1. **Registration**  
   As a **visitor**, I want to **create an account** with name, email, and password so that I can log in and use the English learning and AI features.  
   The system creates my account with a **default profile** (name, email, role USER); I can later update my profile (e.g. name).

2. **Default profile on registration**  
   As the **system**, when a user registers I create a user record with: **name** (from request), **email** (from request, stored lowercase), **password** (hashed), **role** USER, **createdAt** (now). No extra profile fields are required at signup; the user can update their name via “Update profile” later.

3. **List users**  
   As an **admin** (or authenticated user, depending on product), I want to **see a list of users** (id, name, email, createdAt) so that I can browse or manage users. Only **active** (non–soft-deleted) users are returned.

4. **View user / View my profile**  
   As an **authenticated user**, I want to **view a user’s basic info** by id (e.g. my own profile or another user’s public info) so that I can see profile details. Soft-deleted users return **404**.

5. **Update profile**  
   As an **authenticated user**, I want to **update my profile details** (name, bio, DOB, phone, addresses, avatar, and theme preferences) so that my information is complete and personal.  
   **I cannot change my email.** Only **self** can update own profile (or admin). Update should handle both the User record (name) and the associated Profile record.

6. **Delete user**  
   As an **admin** (or authorized role), I want to **delete another user** so that we can remove accounts (e.g. for moderation).  
   **Self-deletion is not allowed.** Delete is **soft delete** (store **deletedAt**; row retained).

7. **Change password**  
   As a **logged-in user**, I want to **change my password** by providing my current password and a new one so that I can keep my account secure. Change password is allowed **only for self** (user id must match authenticated user).

8. **Get profile**  
   As an **authenticated user**, I want to **retrieve only the profile details** (bio, DOB, phone, etc.) for a specific user so that I can focus on personal information. Soft-deleted users return **404**.

---

## Acceptance criteria

### Registration

- [x] User can submit **name**, **email**, and **password**.
- [x] Email must be **unique**; if already registered, return **400** with a clear message (e.g. `{ "email": "Email is already registered." }`).
- [x] Email must be valid format and stored in a **consistent format** (e.g. lowercase).
- [x] Password must meet **length/strength rules** (e.g. min 6, max 25 characters); otherwise **400** with validation message.
- [x] On success, system creates the user with **default profile**: role **USER**, **createdAt**; returns **201 Created** with user data (id, name, email, createdAt, role) and **Location** header (e.g. `/users/{id}`).

### Default profile when register

- [x] On successful registration, the system creates exactly one user record with: **name** (from request), **email** (from request, normalized e.g. lowercase), **password** (hashed), **role** = USER, **createdAt** = current time.
- [x] No additional profile fields are required; user can later update name via “Update profile”.

### List users

- [x] **Authenticated** user (or **admin** only, to be refined) can call the list endpoint (GET `/users`).
- [x] Response returns **list of users** with at least id, name, email, createdAt, role. _(Code: no soft-delete yet; list returns all users.)_
- [x] Support **sorting** by at least one field (e.g. `?sort=name` or `?sort=email`); default sort is defined (e.g. by name).

### View user
- [x] **Authenticated** user can request a user by **id** (GET `/users/{id}`).
- [x] If the id exists, return **200** with that user’s data (id, name, email, createdAt, role) and nested profile.
- [x] If the id does not exist, return **404**.

### Get profile
- [x] **Authenticated** user can request profile details by user **id** (GET `/users/{id}/profile`).
- [x] If the user exists, return **200** with the profile object (bio, dob, phone, addresses, avatarUrl, preferences).
- [x] If the user exists but has no profile yet, return **200** with an empty profile or default values.
- [x] If the user id does not exist or is soft-deleted, return **404**.

### Update profile
- [x] **Authenticated** user can send an update for a user by **id** (PUT `/users/{id}`).
- [x] **Email must not be updatable**.
- [x] Support updating **extended profile fields**:
  - `bio`: multi-line text.
  - `dob`: date of birth (ISO 8601).
  - `phone`: mobile/phone number string.
  - `addresses`: list of addresses (or single string for v1).
  - `avatarUrl`: link to profile picture.
  - `preferences`: JSON or structured data (e.g. `theme: "light" | "dark"`).
- [x] **Authorization:** User can update **only their own** profile (unless admin).
- [x] If profile record doesn't exist for the user, create it on first update.

### Delete user

- [x] **Authenticated** user can call DELETE `/users/{id}`.
- [x] **Self-deletion is not allowed:** if the authenticated user tries to delete their own account (id matches), return **403 Forbidden**.
- [x] Delete is **soft delete:** set **deletedAt** on the user record; do not physically remove the row.
- [x] If the target user exists, delete and return **204 No Content**.
- [x] If the user does not exist, return **404**.
- [x] List users and get user by id **exclude** soft-deleted users.
- [x] **Refinement:** Restrict delete to **admin only**.

### Change password

- [x] **Authenticated** user can call change-password for a user **id** (POST `/users/{id}/change-password`) with body `{ oldPassword, newPassword }`.
- [x] **Authorization:** User can change password **only for self** (id must equal authenticated user’s id); otherwise **403 Forbidden**.
- [x] If **current password** is wrong, return **401 Unauthorized**.
- [x] If current password is correct, **hash the new password** and save; return **204**.
- [x] New password must meet same rules as registration (e.g. min 6, max 25); otherwise **400** with validation message.

---

## Implementation status

| Area                   | Status      | Notes                                                                                                                                                                                                                                                    |
| ---------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration           | **Done**    | POST `/users`; name, email (lowercase), password 6–25; unique email → 400; 201 + Location; role USER; password hashed (BCrypt). Default profile on create. UserDto: id, name, email, createdAt, role.                                                    |
| Default profile at reg | **Done**    | User created with name, email, hashed password, role USER, createdAt.                                                                                                                                                                                    |
| List users             | **Done**    | GET `/users`; optional `?sort=name` or `?sort=email`; default name; returns all users (id, name, email, createdAt, role). Soft-deleted users are excluded.                                                                                                |
| View user              | **Done**    | GET `/users/{id}`; 200 with user + profile data; 404 if not found or soft-deleted.                                                                                                       |
| Update profile         | **Done**    | PUT `/users/{id}`; Supports name, bio, dob, phone, addresses, avatar, and preferences. Authz: owner or admin only. 200 / 404 / 403.                                                                                                                   |
| Delete user            | **Done**    | DELETE `/users/{id}`; **soft delete** via Hibernate annotations. Self-deletion prevention and admin-only restricted. 403 on self-delete or if non-admin.                                                                                                       |
| Change password        | **Done**    | Old password checked; new password hashed. 401 on wrong old password, 204 on success. Authz: self-only. Validation on newPassword (6–25).                                                                                                                  |

**Backlog / refinements (Completed)**
3. **Delete user:** Soft delete and self-deletion prevention implemented.
4. **Authorization:** List users restricted to authenticated users.

---

## API contract (summary)

| Action          | Method | Endpoint                      | Request body                   | Response (success)    | Response (error)                 |
| --------------- | ------ | ----------------------------- | ------------------------------ | --------------------- | -------------------------------- |
| Register        | POST   | `/users`                      | `{ name, email, password }`    | 201 + user + Location | 400 validation / duplicate email |
| List users      | GET    | `/users?sort=name\|email`     | —                              | 200 + array of users  | 401 unauthenticated              |
| Get user        | GET    | `/users/{id}`                 | —                              | 200 + user            | 401, 404                         |
| Update profile  | PUT    | `/users/{id}`                 | `{ name?, bio?, dob?, phone?, addresses?, avatarUrl?, preferences? }` | 200 + user + profile | 400, 401, 403, 404               |
| Get profile     | GET    | `/users/{id}/profile`         | —                              | 200 + profile         | 401, 404                         |
| Delete user     | DELETE | `/users/{id}`                 | —                              | 204                   | 401, 403 (self-delete), 404      |
| Change password | POST   | `/users/{id}/change-password` | `{ oldPassword, newPassword }` | 204                   | 400, 401, 403 (not self), 404    |

**User object (response)**  
Includes: `id`, `name`, `email`, `createdAt`, `role`, and a `profile` object containing: `bio`, `dob`, `phone`, `addresses`, `avatarUrl`, `preferences`. **Email immutable**. **Soft delete:** row excluded when `deletedAt` is set.

**Error response format**

- Validation (400): map of field → message (e.g. `{ "email": "Email is already registered." }`).
- Unauthorized (401): e.g. wrong current password on change-password.
- Forbidden (403): e.g. user attempts to delete their own account; user attempts to update another user’s profile; user attempts to change another user’s password.
- Not found (404): user id does not exist or is soft-deleted.

---

## Scope

**In scope**

- Register with name, email, password (role USER); **default profile** at registration (name, email, role, createdAt).
- **Email immutable** — no API to change email after registration.
- Update **profile** (name, bio, dob, phone, addresses, avatarUrl, preferences), view user, list users (active only).
- Delete user (soft delete with **deletedAt**; no self-deletion).
- Authorization: update profile and change password **only for self**; delete **not allowed for self** (admin or authorized role only to be refined).
- Validation and clear error responses (400, 401, 403, 404).
- Password stored securely (hashed); never returned in API responses.
- Roles USER and ADMIN.

**Out of scope (for this feature)**

- Changing email (would require “change email” flow with verification; not in scope).
- Extended profile (Learning level, interests, progress) — separate “Learning Profile” feature.
- Email verification / confirm email before first login.
- Admin-only bulk actions or advanced filters (can be added later).
- Rate limiting or account lockout (non-functional requirements later).
- Learning progress, AI usage, or other product-specific user data (other requirement docs).

---

## Notes

- “Authenticated user” means the client sends a valid access token in `Authorization: Bearer <token>`.
- User data in responses must never include password or raw security fields.
- **Email** is the stable login identifier; it is **set once at registration** and **cannot be changed** via the user management API (real-world practice unless a dedicated “change email with verification” flow exists).
- **Update profile** = update allowed profile fields (e.g. name) **only**; email is not an allowed field.
- **Default profile on register** = one user record with name, email, hashed password, role USER, createdAt; no extra required fields.
- Change password **does** verify current password (via PasswordEncoder.matches) and **does** hash the new password before saving. Self-only authz and validation on newPassword are implemented.
- **Delete user** is **soft delete**: set **deletedAt**, retain row; list and get-by-id exclude soft-deleted users.
- For an **English Self-Learning + AI** product, User management is the basis for learner identity; future features (progress, AI history, preferences) will reference the same user id and profile.
