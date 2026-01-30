# Feature: User management

**Status:** In progress (registration, list, view, change-password logic done; update/delete/authz/soft-delete not aligned with spec)  
**Owner:** Le Vu Ngan Lam — nganlamforwork@gmail.com  
**Last updated:** 2025-01-30

---

## Project context

**Engiunity** is an **English Self-Learning website with AI**. This document covers **User management** only: registration, profile data, listing, update profile, delete, and change password. Learning-specific profile (e.g. level, progress, preferences) will be described in other requirement docs.

We need **user accounts** so that learners have a persistent identity, save progress, and use AI features; admins need to manage users and access. Requirements follow **real-world** practice: email is the stable login identifier (not editable), profile updates are limited to allowed fields, and delete is soft delete with no self-deletion.

---

## Goal / Problem

The application must **manage users** in a realistic way:

- Allow **visitors** to **register** (name, email, password); system creates the account with a **default profile** (name, email, role USER).
- **Email is immutable** — users cannot change email after registration (email is the login identifier; change would require verification flows, which are out of scope).
- Let **authenticated users** **update their own profile** (e.g. name only; no email change).
- Support **changing password** securely (current + new password) for **self only**.
- Allow **listing** users (e.g. admin or future features) with sorting; list excludes soft-deleted users.
- Support **deleting** users (moderation); **users cannot delete themselves**. Only admins (or authorized roles) may delete accounts. Delete is **soft delete**: set **deletedAt** (row retained).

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
   As an **authenticated user**, I want to **update my profile** (e.g. **name**) so that my display name stays correct.  
   **I cannot change my email** — email is set at registration and is immutable. Only **self** can update own profile (or admin can update other users’ profiles, to be refined). Request body contains only updatable fields (e.g. `name`); **email must not be accepted** in update.

6. **Delete user**  
   As an **admin** (or authorized role), I want to **delete another user** so that we can remove accounts (e.g. for moderation).  
   **Self-deletion is not allowed.** Delete is **soft delete** (store **deletedAt**; row retained).

7. **Change password**  
   As a **logged-in user**, I want to **change my password** by providing my current password and a new one so that I can keep my account secure. Change password is allowed **only for self** (user id must match authenticated user).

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
- [x] If the id exists, return **200** with that user’s data (id, name, email, createdAt, role). _(Code: no soft-delete; any existing id returns 200.)_
- [x] If the id does not exist, return **404**.

### Update profile

- [x] **Authenticated** user can send an update for a user by **id** (PUT `/users/{id}`) with body (e.g. **name**).
- [ ] **Email must not be updatable** — request body must not allow changing email. _(Code: UpdateUserRequest accepts email; mapper updates both name and email.)_
- [ ] **Authorization:** User can update **only their own** profile (id = authenticated user’s id); otherwise **403 Forbidden**. _(Code: no authz check; any authenticated user can update any user by id.)_
- [x] If the user exists, update the fields and return **200** with updated user data.
- [x] If the user does not exist, return **404**.

### Delete user

- [x] **Authenticated** user can call DELETE `/users/{id}`.
- [ ] **Self-deletion is not allowed:** if the authenticated user tries to delete their own account (id matches), return **403 Forbidden**. _(Code: no check; any user can delete any id.)_
- [ ] Delete is **soft delete:** set **deletedAt** on the user record; do not physically remove the row. _(Code: hard delete via `userRepository.deleteById(id)`; no deletedAt column.)_
- [x] If the target user exists, delete and return **204 No Content**. _(Code: physical delete.)_
- [x] If the user does not exist, return **404**.
- [ ] List users and get user by id **exclude** soft-deleted users. _(Code: no soft-delete; all users listed.)_
- [ ] **Refinement:** Restrict delete to **admin only**.

### Change password

- [x] **Authenticated** user can call change-password for a user **id** (POST `/users/{id}/change-password`) with body `{ oldPassword, newPassword }`.
- [ ] **Authorization:** User can change password **only for self** (id must equal authenticated user’s id); otherwise **403 Forbidden**. _(Code: no authz check; any authenticated user can change any user’s password.)_
- [x] If **current password** is wrong, return **401 Unauthorized**. _(Code: uses `PasswordEncoder.matches(oldPassword, user.getPassword())`.)_
- [x] If current password is correct, **hash the new password** and save; return **204**. _(Code: uses `passwordEncoder.encode(request.getNewPassword())`.)_
- [ ] New password must meet same rules as registration (e.g. min 6, max 25); otherwise **400** with validation message. _(Code: no validation on newPassword in ChangePasswordRequest.)_

---

## Implementation status

| Area                   | Status      | Notes                                                                                                                                                                                                                                                    |
| ---------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration           | **Done**    | POST `/users`; name, email (lowercase), password 6–25; unique email → 400; 201 + Location; role USER; password hashed (BCrypt). Default profile on create. UserDto: id, name, email, createdAt, role.                                                    |
| Default profile at reg | **Done**    | User created with name, email, hashed password, role USER, createdAt.                                                                                                                                                                                    |
| List users             | **Done**    | GET `/users`; optional `?sort=name` or `?sort=email`; default name; returns all users (id, name, email, createdAt, role). No soft-delete filter (no deletedAt in schema).                                                                                |
| View user              | **Done**    | GET `/users/{id}`; 200 with user (id, name, email, createdAt, role); 404 if not found. No soft-delete check.                                                                                                                                             |
| Update profile         | **Partial** | PUT `/users/{id}`; UpdateUserRequest has **name and email** — both applied. No authz: any authenticated user can update any user by id. 200 / 404. **Missing:** name-only (reject/ignore email), self-only (or admin) authz.                             |
| Delete user            | **Partial** | DELETE `/users/{id}`; **hard delete** via `userRepository.deleteById(id)`. No self-deletion check; no admin-only. **Missing:** soft delete (deletedAt column + filter in list/get), 403 on self-delete, admin-only if desired.                           |
| Change password        | **Partial** | Old password checked with `PasswordEncoder.matches()`; new password saved with `passwordEncoder.encode()`. 401 on wrong current password, 204 on success. **Missing:** self-only authz (id = current user), validation on newPassword (e.g. @Size 6–25). |

**Backlog / refinements**

1. **Change password:** Add self-only authorization (403 if id ≠ current user); add validation on newPassword (e.g. @Size(min=6, max=25)) in ChangePasswordRequest.
2. **Update profile:** Restrict request body to **name only** (remove email from UpdateUserRequest or ignore in mapper); add authz: only self (or admin) can update.
3. **Delete user:** Add soft delete (deletedAt column, set on delete, exclude in list/get); add 403 when id = current user; optionally restrict to admin only.
4. **Authorization:** Optionally restrict list users to admin only.

---

## API contract (summary)

| Action          | Method | Endpoint                      | Request body                   | Response (success)    | Response (error)                 |
| --------------- | ------ | ----------------------------- | ------------------------------ | --------------------- | -------------------------------- |
| Register        | POST   | `/users`                      | `{ name, email, password }`    | 201 + user + Location | 400 validation / duplicate email |
| List users      | GET    | `/users?sort=name\|email`     | —                              | 200 + array of users  | 401 unauthenticated              |
| Get user        | GET    | `/users/{id}`                 | —                              | 200 + user            | 401, 404                         |
| Update profile  | PUT    | `/users/{id}`                 | `{ name? }` only (no email)    | 200 + user            | 400, 401, 403, 404               |
| Delete user     | DELETE | `/users/{id}`                 | —                              | 204                   | 401, 403 (self-delete), 404      |
| Change password | POST   | `/users/{id}/change-password` | `{ oldPassword, newPassword }` | 204                   | 400, 401, 403 (not self), 404    |

**User object (response)**  
At least: `id`, `name`, `email`, `createdAt` (formatted), `role`. Password is never returned. **Email immutable** in spec (update should not accept email; current code still accepts it). **Soft delete:** spec says store **deletedAt** and exclude in list/get; current code has no deletedAt (hard delete).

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
- Update **profile** (name only), view user, list users (active only), delete user (soft delete with **deletedAt**; no self-deletion), change password (self only).
- Authorization: update profile and change password **only for self**; delete **not allowed for self** (admin or authorized role only to be refined).
- Validation and clear error responses (400, 401, 403, 404).
- Password stored securely (hashed); never returned in API responses.
- Roles USER and ADMIN.

**Out of scope (for this feature)**

- Changing email (would require “change email” flow with verification; not in scope).
- Extended profile (bio, avatar, learning preferences, level) — separate “Profile” or “Learner profile” feature.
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
- Change password **does** verify current password (via PasswordEncoder.matches) and **does** hash the new password before saving. **Missing in code:** self-only authz, validation on newPassword. See backlog.
- **Delete user** is **soft delete**: set **deletedAt**, retain row; list and get-by-id exclude soft-deleted users.
- For an **English Self-Learning + AI** product, User management is the basis for learner identity; future features (progress, AI history, preferences) will reference the same user id and profile.
