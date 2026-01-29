# Engiunity Backend

Spring Boot backend for the Engiunity application: user authentication (JWT), user management, and role-based access (USER / ADMIN).

## Quick Start

- **Java 23**, **Maven** (or `./mvnw`)
- **MySQL** — database `enginuity` (created automatically if `createDatabaseIfNotExist=true`)
- Set `JWT_SECRET` (see `.env.example`) for production
- Run: `./mvnw spring-boot:run`

## Documentation

- **Product requirements** (what we want — PO/PM style, before backlog): **[docs/requirements/](docs/requirements/)**
- **Current app** (features, design, architecture): **[docs/PROJECT_DOCUMENTATION.md](docs/PROJECT_DOCUMENTATION.md)**

It covers:

- Project overview and tech stack
- Architecture (layers, modules, request flow)
- API features (auth, users, admin)
- Security (JWT, roles, CORS)
- Data model and configuration
- Suggested improvements

## Main endpoints (summary)

| Area  | Endpoints                                                                           |
| ----- | ----------------------------------------------------------------------------------- |
| Auth  | `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`                            |
| Users | `GET/POST /users`, `GET/PUT/DELETE /users/{id}`, `POST /users/{id}/change-password` |
| Admin | `GET /admin/hello` (ADMIN only)                                                     |

API docs (Swagger UI) are available when the app is running (SpringDoc).
