# Feature: Admin

**Status:** Defined (roles and access in place; manage-user endpoints to be built)  
**Owner:** Le Vu Ngan Lam — nganlamforwork@gmail.com  
**Last updated:** 2025-01-30

---

## Project context

**Engiunity** is an **English Self-Learning website with AI**. This document covers the **Admin** feature: who can act as admin, what roles exist, and what admins can do (currently **manage users** and **roles** — roles are defined, not created/edited).

Admins need to **manage users** (list, view, update, delete, assign role) for moderation, support, and platform operations. **Superadmins** can **create** and **delete** admin accounts; regular admins cannot. **Roles** are predefined (USER, ADMIN, SUPERADMIN); there is no requirement to create or delete roles — only to assign them to users.

---

## Goal / Problem

- **Roles** are **defined**: USER (learner), ADMIN, and SUPERADMIN. Only users with role ADMIN or SUPERADMIN can access admin endpoints.
- **ADMIN** can **manage users**: list, view, update (name, email, role), delete — but **cannot create** a new user with role ADMIN and **cannot delete** a user who has role ADMIN.
- **SUPERADMIN** can do everything ADMIN can, plus **create** users with role ADMIN and **delete** users with role ADMIN (e.g. create/remove admin accounts).

---

## Roles (defined)

| Role           | Description                             | Access                                                                                                                                     |
| -------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **USER**       | Learner; default for new registrations. | Can use learning and AI features; can manage own profile (see User feature).                                                               |
| **ADMIN**      | Platform administrator.                 | Can access all `/admin/**` endpoints; can manage users (list, view, update, delete, change role). **Cannot** create or delete ADMIN users. |
| **SUPERADMIN** | Top-level administrator.                | Same as ADMIN, plus **create** users with role ADMIN and **delete** users with role ADMIN.                                                 |

**In scope:** Roles are **defined** (enum/constants). No CRUD on roles — no “create role”, “delete role”, or “rename role” in this feature.

**Out of scope (for this feature):** Custom roles, permissions, or role hierarchy. Can be added later if needed.

---

## User stories

1. **Admin access**  
   As an **admin**, I want **only users with role ADMIN** to access admin endpoints so that learners cannot perform admin actions.

2. **List users (admin)**  
   As an **admin**, I want to **list all users** (with id, name, email, role, createdAt) so that I can browse and manage accounts.

3. **View user (admin)**  
   As an **admin**, I want to **view any user’s details** by id so that I can inspect an account (e.g. for support or moderation).

4. **Update user (admin)**  
   As an **admin**, I want to **update any user’s name, email, and role** so that I can correct data or promote/demote users (e.g. assign ADMIN).

5. **Delete user (admin)**  
   As an **admin**, I want to **delete any user** so that I can remove accounts (e.g. on request or for moderation).

6. **Change user role**  
   As an **admin**, I want to **change a user’s role** (USER ↔ ADMIN) so that I can grant or revoke admin access.

7. **Create admin (superadmin only)**  
   As a **superadmin**, I want to **create a new user with role ADMIN** (name, email, password) so that I can onboard new platform administrators.

8. **Delete admin (superadmin only)**  
   As a **superadmin**, I want to **delete a user who has role ADMIN** so that I can revoke admin access and remove admin accounts. Regular ADMIN cannot delete another ADMIN.

---

## Acceptance criteria

### Roles and access

- [ ] **Roles are defined:** USER, ADMIN, and SUPERADMIN (stored on user; e.g. enum or constant).
- [ ] All routes under **`/admin/**`** require role **ADMIN** or **SUPERADMIN**; users with only USER receive **403 Forbidden** (or **401\*\* if not authenticated).
- [ ] At least one **admin-only endpoint** exists (e.g. GET `/admin/hello`) so that access control can be verified.

### Manage users (admin / superadmin)

- [ ] **List users:** Admin or superadmin can call an endpoint (e.g. GET `/admin/users`) and receive a **list of all users** with at least id, name, email, role, createdAt. Support **sorting** (e.g. by name, email, createdAt) and optional **pagination** (can be added in backlog).
- [ ] **View user:** Admin or superadmin can request a user by id (e.g. GET `/admin/users/{id}`). If the user exists, return **200** with user data (id, name, email, role, createdAt). If not found, return **404**.
- [ ] **Update user:** Admin or superadmin can update a user by id (e.g. PUT `/admin/users/{id}`) with body `{ name?, email?, role? }`. If the user exists, update allowed fields and return **200** with updated user. If not found, return **404**. Validation: email format and uniqueness when email is changed; invalid role returns **400**.
- [ ] **Delete user:** Admin or superadmin can delete a user by id (e.g. DELETE `/admin/users/{id}`). If the target user has role **USER**, both can delete; if the target has role **ADMIN**, **only SUPERADMIN** can delete (ADMIN receives **403**). If not found, return **404**.
- [ ] **Change role:** Admin or superadmin can set a user’s role (USER or ADMIN) via the update-user endpoint (e.g. `role` in PUT body). Only SUPERADMIN can assign role ADMIN; ADMIN cannot create or promote users to ADMIN.

### Create admin (superadmin only)

- [ ] **Create user (admin):** SUPERADMIN can create a new user with role ADMIN via an endpoint (e.g. POST `/admin/users`) with body `{ name, email, password, role: "ADMIN" }`. Password must be hashed; validation same as registration (email unique, format, password length). Returns **201 Created** with user data (no password) and **Location** header. If a non-superadmin (e.g. ADMIN) calls with `role: "ADMIN"`, return **403 Forbidden**.
- [ ] **Create user (USER):** ADMIN or SUPERADMIN may be allowed to create users with role USER (e.g. for support); if not needed, POST `/admin/users` can be SUPERADMIN-only when role is ADMIN (product decision).

### Delete admin (superadmin only)

- [ ] **Delete admin user:** When the target user has role ADMIN, only SUPERADMIN can delete. ADMIN attempting to delete an ADMIN user receives **403 Forbidden**. SUPERADMIN can delete any user (USER or ADMIN).

---

## Implementation status

| Area                   | Status       | Notes                                                                                                           |
| ---------------------- | ------------ | --------------------------------------------------------------------------------------------------------------- |
| Roles defined          | **Done**     | Enum `Role`: USER, ADMIN, SUPERADMIN; stored on User entity; used in SecurityConfig.                            |
| Admin route protection | **Done**     | `SecurityConfig`: `/admin/**` requires `hasAnyRole("ADMIN", "SUPERADMIN")`; 403 for USER.                       |
| Admin placeholder      | **Done**     | GET `/admin/hello` returns "Hello World"; used to verify admin access.                                          |
| List users (admin)     | **Not done** | No GET `/admin/users` yet. User list exists at GET `/users` (any authenticated user).                           |
| View user (admin)      | **Not done** | No GET `/admin/users/{id}`. User get exists at GET `/users/{id}` (any authenticated user).                      |
| Update user (admin)    | **Not done** | No PUT `/admin/users/{id}` with role. User update at PUT `/users/{id}` (any authenticated user; no role field). |
| Delete user (admin)    | **Not done** | No DELETE `/admin/users/{id}`. User delete at DELETE `/users/{id}` (any authenticated user).                    |
| Change user role       | **Not done** | Role is not exposed in User update; no admin-only endpoint to set role.                                         |
| Create admin           | **Not done** | No POST `/admin/users`; only SUPERADMIN can create users with role ADMIN.                                       |
| Delete admin           | **Not done** | Delete ADMIN user must be restricted to SUPERADMIN only; ADMIN cannot delete another ADMIN.                     |

**Summary:** Roles (USER, ADMIN, SUPERADMIN) and admin route access (ADMIN + SUPERADMIN) are in place. **Manage-user** and **create/delete admin** capabilities under `/admin/users` are not yet implemented.

---

## API contract (target)

| Action      | Method | Endpoint            | Request body                      | Response (success)    | Response (error)   | Who                                                    |
| ----------- | ------ | ------------------- | --------------------------------- | --------------------- | ------------------ | ------------------------------------------------------ |
| Admin hello | GET    | `/admin/hello`      | —                                 | 200 + message         | 401, 403           | ADMIN, SUPERADMIN                                      |
| List users  | GET    | `/admin/users`      | —                                 | 200 + list of users   | 401, 403           | ADMIN, SUPERADMIN                                      |
| Create user | POST   | `/admin/users`      | `{ name, email, password, role }` | 201 + user + Location | 400, 401, 403      | SUPERADMIN only when role=ADMIN                        |
| Get user    | GET    | `/admin/users/{id}` | —                                 | 200 + user            | 401, 403, 404      | ADMIN, SUPERADMIN                                      |
| Update user | PUT    | `/admin/users/{id}` | `{ name?, email?, role? }`        | 200 + user            | 400, 401, 403, 404 | ADMIN, SUPERADMIN (only SUPERADMIN can set role=ADMIN) |
| Delete user | DELETE | `/admin/users/{id}` | —                                 | 204                   | 401, 403, 404      | ADMIN (USER only), SUPERADMIN (any)                    |

**Headers:** All admin endpoints require `Authorization: Bearer <accessToken>` and the token must belong to a user with role **ADMIN** or **SUPERADMIN**.

**User object (admin responses):** At least id, name, email, **role** (USER | ADMIN | SUPERADMIN), createdAt. Password is never returned.

**Errors:**

- **401 Unauthorized:** Missing or invalid/expired token.
- **403 Forbidden:** Token valid but user is not ADMIN/SUPERADMIN; or ADMIN trying to create/delete ADMIN user (SUPERADMIN only).
- **404 Not Found:** User id does not exist (for GET/PUT/DELETE `/admin/users/{id}`).
- **400 Bad Request:** Validation (e.g. invalid email, duplicate email, invalid role).

---

## Scope

**In scope**

- Roles **defined:** USER, ADMIN, SUPERADMIN (no CRUD on roles).
- All `/admin/**` routes restricted to role ADMIN or SUPERADMIN.
- ADMIN can **manage users:** list, view, update (name, email; role to ADMIN only by SUPERADMIN), delete (USER only — cannot delete ADMIN).
- Admin can **change a user’s role** via update user; only SUPERADMIN can set role to ADMIN.

**Out of scope (for this feature)**

- Creating, deleting, or renaming roles.
- Custom permissions or role hierarchy.
- Admin-only “change password” for another user (can be added later if needed).
- Audit log of admin actions (can be added later).

---

## Notes

- **First admin:** There is no “sign up as admin” in registration; default role for new users is USER. The first ADMIN must be created via database seed/migration or a one-off script. Document how to create the first admin in deployment/ops docs.
- **Self-demotion:** If an admin changes their own role to USER, they will lose access to `/admin/**` on the next request; consider whether to allow or block changing own role (product decision).
- **Create/delete admin:** Only SUPERADMIN can create a user with role ADMIN (POST `/admin/users` with `role: "ADMIN"`) and delete a user who has role ADMIN. ADMIN cannot create or delete ADMIN users — returns 403.
- **Separation from User feature:** General user CRUD (including self-service update/delete) is in the **User** feature. Admin adds **admin-only** list, view, update (with role), delete, and (for SUPERADMIN) create admin — either as separate `/admin/users` endpoints or by reusing the same service with admin-only controllers and authorization checks.
