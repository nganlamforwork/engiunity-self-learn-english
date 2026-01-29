# Engiunity Backend — Project Documentation

This document describes the **features**, **design**, and **architecture** of the Engiunity backend (engiunity-be).

---

## 1. Project Overview

**Engiunity** is a Spring Boot 3.4 backend application providing:

- User registration and authentication (JWT)
- User management (CRUD, profile-related data model)
- Role-based access (USER, ADMIN)
- REST API with validation and OpenAPI docs

**Tech stack:**

- **Java 23**, **Spring Boot 3.4.1**
- **Spring Security** (stateless, JWT)
- **Spring Data JPA** + **MySQL**
- **Flyway** for database migrations
- **MapStruct** for entity/DTO mapping
- **SpringDoc OpenAPI** for API documentation
- **Thymeleaf** (minimal use; index template present)
- **Lombok**, **Bean Validation**, **JJWT** for tokens

---

## 2. Architecture

### 2.1 High-Level Architecture

The application follows a **layered** and **module-oriented** structure:

```
┌─────────────────────────────────────────────────────────────────┐
│                        HTTP / REST API                           │
├─────────────────────────────────────────────────────────────────┤
│  Filters: LoggingFilter → JwtAuthenticationFilter                │
├─────────────────────────────────────────────────────────────────┤
│  Controllers (REST)                                              │
│  • AuthController    • UserController    • AdminController       │
├─────────────────────────────────────────────────────────────────┤
│  Services           • UserService (UserDetailsService)           │
│                     • JwtService                                 │
├─────────────────────────────────────────────────────────────────┤
│  Repositories       • UserRepository    • ProfileRepository      │
├─────────────────────────────────────────────────────────────────┤
│  Entities / Domain   • User, Profile, Role                       │
├─────────────────────────────────────────────────────────────────┤
│  Database (MySQL)    • Flyway migrations                         │
└─────────────────────────────────────────────────────────────────┘
```

- **Stateless** security: no server-side sessions; JWT in `Authorization: Bearer <token>` and optional refresh token in HTTP-only cookie.
- **CORS** is configured for `http://localhost:3000` (frontend).

### 2.2 Package Structure

```
com.engiunity
├── MainApplication.java
├── config/              # Security, CORS, global web config
├── exceptions/           # Global exception handling
├── filters/              # Request logging, JWT filter
└── modules/
    ├── auth/             # Login, refresh, /me, DTOs, JWT logic
    ├── commons/          # Shared validation (e.g. @Lowercase)
    └── user/             # User CRUD, admin, entities, repositories, mapper
```

- **config**: `SecurityConfig`, `WebConfig` (CORS).
- **exceptions**: `GlobalExceptionHandler` (validation errors), `ProductNotFoundException` (defined but not wired to a product feature).
- **filters**: `LoggingFilter` (logs request URI), `JwtAuthenticationFilter` (validates Bearer token and sets `SecurityContext`).
- **modules**: feature-based; each module can contain controllers, DTOs, entities, repositories, and services.

### 2.3 Request Flow (Authenticated)

1. Request hits **LoggingFilter** (logs URI).
2. **JwtAuthenticationFilter**:
   - If `Authorization: Bearer <token>` is present, parses JWT and validates.
   - On success: sets `SecurityContext` with user id as principal and `ROLE_<Role>`.
   - On missing/invalid/expired token: continues without authentication (then Security may return 401/403).
3. **SecurityFilterChain** allows/denies by URL and role.
4. Controller uses `SecurityContextHolder` (e.g. `/auth/me`) or path variable for user id.

---

## 3. Features

### 3.1 Authentication (`/auth`)

| Feature       | Method | Endpoint        | Access        | Description                                                         |
| ------------- | ------ | --------------- | ------------- | ------------------------------------------------------------------- |
| Login         | POST   | `/auth/login`   | Public        | Email + password → access token; refresh token in HTTP-only cookie. |
| Refresh token | POST   | `/auth/refresh` | Public        | Uses cookie `refreshToken` → new access token.                      |
| Current user  | GET    | `/auth/me`      | Authenticated | Returns current user DTO (id, name, email, createdAt).              |

- **Login**: Validates credentials via `AuthenticationManager`, loads user from `UserRepository`, generates access and refresh JWTs; sets `refreshToken` cookie (path `/auth/refresh`, HttpOnly, Secure).
- **Refresh**: Reads `refreshToken` from cookie; if valid, issues new access token.
- **Me**: Reads user id from `SecurityContext` (set by JWT filter) and returns `UserDto`.

Bad credentials on login are handled in-controller and return 401.

### 3.2 User Management (`/users`)

| Feature         | Method | Endpoint                      | Access        | Description                                                                     |
| --------------- | ------ | ----------------------------- | ------------- | ------------------------------------------------------------------------------- |
| List users      | GET    | `/users`                      | Authenticated | All users; optional sort by `name` or `email` (default `name`).                 |
| Get user        | GET    | `/users/{id}`                 | Authenticated | Single user by id.                                                              |
| Register        | POST   | `/users`                      | Public        | Create user (name, email, password); role set to USER.                          |
| Update user     | PUT    | `/users/{id}`                 | Authenticated | Update name/email (no authz check: any authenticated user can update any user). |
| Delete user     | DELETE | `/users/{id}`                 | Authenticated | Delete user by id (no authz check).                                             |
| Change password | POST   | `/users/{id}/change-password` | Authenticated | Old + new password (see note below).                                            |

- **Register**: Validates `RegisterUserRequest` (name, email lowercase, password 6–25 chars); rejects duplicate email; hashes password with BCrypt; returns 201 with `UserDto` and `Location` header.
- **Change password**: Currently compares `request.getOldPassword()` with `user.getPassword()` (stored hash). This is incorrect; old password should be checked via `PasswordEncoder.matches(oldPassword, user.getPassword())`, and new password should be encoded before save.

### 3.3 Admin (`/admin`)

| Feature | Method | Endpoint       | Access | Description            |
| ------- | ------ | -------------- | ------ | ---------------------- |
| Hello   | GET    | `/admin/hello` | ADMIN  | Returns "Hello World". |

All `/admin/**` routes require role `ADMIN` (enforced in `SecurityConfig`).

### 3.4 Validation & Conventions

- **Auth DTOs**: `LoginRequest` (email, password), `RegisterUserRequest` (name, email with `@Lowercase`, password 6–25 chars).
- **Commons**: Custom `@Lowercase` annotation (e.g. for email) with `LowercaseValidator`.
- **GlobalExceptionHandler**: Catches `MethodArgumentNotValidException` and returns 400 with a map of field → validation message.
- **UserDto**: id, name, email, `createdAt` (formatted; note: `User` entity has no `createdAt` — mapper uses `LocalDateTime.now()` when mapping to DTO).

---

## 4. Design

### 4.1 Security Design

- **Stateless**: Session creation policy is `STATELESS`; no server-side session store.
- **JWT**: Access token in response body; refresh token in HTTP-only cookie (path `/auth/refresh`, Secure). Token payload includes subject (user id), email, name, role, issued at, expiration.
- **Config**: JWT secret and expiration (access/refresh) from `application.yaml` under `spring.jwt`; secret can be overridden with `JWT_SECRET` env (e.g. via spring-dotenv).
- **Password**: BCrypt via `PasswordEncoder`; used on registration and in `DaoAuthenticationProvider` for login.
- **CORS**: Only `http://localhost:3000` allowed; credentials allowed; all methods and headers allowed for `/ **`.

**Security matrix (summary):**

- Public: `POST /auth/login`, `POST /auth/refresh`, `POST /users`.
- Authenticated: all other `/users` and `/auth/me`.
- Admin only: `/admin/**`.
- OPTIONS: permitted for all.

### 4.2 Data Model

- **User**: id, name, email, password, role (USER | ADMIN). Table `users`.
- **Profile**: id (PK and FK to users), bio, phone_number, date_of_birth, loyalty_points; one-to-one with User. Table `profiles`. (Note: V1 migration does not add `loyalty_points`; add a migration if using this column.)
- **Role**: Enum USER, ADMIN; stored as string on User.
- **Module**: Table `module` (id, name) exists in V1 migration; no corresponding entity or feature in code yet (reserved for future use).

### 4.3 API Design

- REST over JSON; validation via Jakarta Bean Validation on request bodies.
- Success: 200 (OK), 201 (Created with `Location`), 204 (No Content for delete/change-password).
- Errors: 400 (validation), 401 (unauthorized), 403 (forbidden), 404 (not found).
- OpenAPI/Swagger: SpringDoc WebMVC UI is included; typically available at `/swagger-ui.html` (or as configured by SpringDoc).

### 4.4 Cross-Cutting

- **Logging**: `LoggingFilter` logs request URI to stdout.
- **Mapping**: MapStruct `UserMapper` for User ↔ DTOs and for `RegisterUserRequest` → User; no password or createdAt on entity for DTO mapping as noted above.
- **Exception**: `ProductNotFoundException` exists but is not used by any current endpoint (product feature not implemented).

---

## 5. Configuration

- **Application**: `application.yaml` — app name `enginuity`, datasource (MySQL `enginuity`), Flyway same DB, JPA `show-sql`, JWT settings.
- **Env**: `.env.example` shows `JWT_SECRET=`; production should set a strong secret and avoid committing real credentials.
- **DB migrations**: `src/main/resources/db/migration/` — V1 (tables `module`, `profiles`, `users`, FK profiles → users), V2 (add `role` to users with default 'USER').

---

## 6. Summary

| Area             | Summary                                                                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Purpose**      | Backend for Engiunity: auth (JWT + refresh cookie), user CRUD, admin-only area.                                                                                                                                                                                     |
| **Architecture** | Layered + modular; stateless JWT; filters → controllers → services → repositories → DB.                                                                                                                                                                             |
| **Features**     | Login/refresh/me, user list/get/create/update/delete/change-password, admin hello.                                                                                                                                                                                  |
| **Design**       | REST, validation, role-based access, CORS for localhost:3000, Flyway, MapStruct, OpenAPI.                                                                                                                                                                           |
| **Improvements** | Fix change-password to use PasswordEncoder; add authorization (e.g. user can only update/delete self); add `createdAt` on User and loyalty_points migration if needed; register LoggingFilter in security chain if desired; remove or use ProductNotFoundException. |

This document reflects the state of the project as of the current codebase and can be updated as new features or modules are added.
