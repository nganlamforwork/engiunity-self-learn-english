# Feature: User Self-Service

**Status:** Done (registration, view profile, update profile, change password)  
**Owner:** Le Vu Ngan Lam — nganlamforwork@gmail.com  
**Last updated:** 2026-01-31

---

## Project context

**Engiunity** is an **English Self-Learning website with AI**. This document covers **User Self-Service** and **Personal Profile**: registration, profile viewing, update profile (including bio, avatar, preferences), and change password.

Each user has a **Profile** containing personal details. Requirement follows **real-world** practice: email is the stable login identifier (not editable).

---

## Goal / Problem

The application must allow users to manage their own accounts:

- Allow **visitors** to **register** (name, email, password); system creates the account with a **default profile**.
- Let **authenticated users** **view and update their own profile** (bio, DOB, phone, addresses, avatar, and UI preferences).
- Support **changing password** securely (current + new password) for **self only**.
- **Email is immutable**.

---

## User stories

1. **Registration**  
   As a **visitor**, I want to **create an account** with name, email, and password so that I can log in and use the features.  

2. **View my profile**  
   As an **authenticated user**, I want to **view my own profile details** so that I can see my information.

3. **Update profile**  
   As an **authenticated user**, I want to **update my profile details** (name, bio, DOB, phone, addresses, avatar, and theme preferences) so that my information is complete and personal.  

4. **Change password**  
   As a **logged-in user**, I want to **change my password** by providing my current password and a new one so that I can keep my account secure.

---

## Acceptance criteria

### Registration
- [x] User can submit **name**, **email**, and **password**.
- [x] Email must be **unique**.
- [x] On success, return **201 Created**.

### View / Get Profile
- [x] **Authenticated** user can request their info by **id** (GET `/users/{id}`).
- [x] **Authenticated** user can request profile details by **id** (GET `/users/{id}/profile`).
- [x] Users can only view their own detailed profile (or as allowed by business rules).

### Update Profile
- [x] **Authenticated** user can update their data (PUT `/users/{id}`).
- [x] **Email must not be updatable**.
- [x] **Authorization:** User can update **only their own** profile.

### Change password
- [x] **Authenticated** user can call change-password for their **id** (POST `/users/{id}/change-password`).
- [x] **Authorization:** User can change password **only for self**.

---

## Implementation status

| Area            | Status   | Notes                                                                                             |
| --------------- | -------- | ------------------------------------------------------------------------------------------------- |
| Registration    | **Done** | POST `/users`.                                                                                    |
| View user       | **Done** | GET `/users/{id}`; 200 with user + profile data.                                                  |
| Update profile  | **Done** | PUT `/users/{id}`; owner only.                                                                    |
| Change password | **Done** | POST `/users/{id}/change-password`; self-only.                                                    |

---

## API contract (summary)

| Action           | Method | Endpoint                      | Request body                                        | Response (success)    | Response (error)                 |
| ---------------- | ------ | ----------------------------- | --------------------------------------------------- | --------------------- | -------------------------------- |
| Register User    | POST   | `/users`                      | `{ name, email, password }`                         | 201 + user + Location | 400, 409                         |
| Get User         | GET    | `/users/{id}`                 | —                                                   | 200 + user            | 401, 404                         |
| Update User      | PUT    | `/users/{id}`                 | `{ name?, email?, profile? }`                       | 200 + user            | 400, 401, 403, 404               |
| View Own Profile | GET    | `/users/{id}/profile`         | —                                                   | 200 + profile         | 401, 403, 404                    |
| Change Password  | POST   | `/users/{id}/change-password` | `{ oldPassword, newPassword }`                      | 200                   | 400, 401, 403                    |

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
