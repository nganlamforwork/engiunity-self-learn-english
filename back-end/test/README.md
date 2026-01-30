# Back-end manual tests (curl)

This folder holds **real HTTP tests** you run against a running backend with `curl`.  
These are **not** JUnit unit tests; they hit the real server.

## Quick start

1. Start the backend (from `back-end`):
   ```bash
   ./mvnw spring-boot:run
   ```
2. In another terminal, run the tests:
   ```bash
   ./test/curl-test-auth.sh
   ./test/curl-test-user.sh
   ```
   Or from repo root:
   ```bash
   ./back-end/test/curl-test-auth.sh
   ./back-end/test/curl-test-user.sh
   ```

## Scripts

| Script              | What it tests                                                            | Doc reference                  |
| ------------------- | ------------------------------------------------------------------------ | ------------------------------ |
| `curl-test-auth.sh` | Auth: login, refresh, me, validation (400), unauthorized (401)           | `docs/requirements/01-auth.md` |
| `curl-test-user.sh` | User: register, list, get, update, change-password, delete + error cases | `docs/requirements/02-user.md` |

## Expected response format (current API)

Success responses use a wrapper with `message` and optional `data`:

- `{ "message": "<text>", "data": <resource> }` (e.g. user, list of users)
- Auth login/refresh return `{ "accessToken": "<jwt>" }` (no wrapper)
- Auth `/me` returns raw user object `{ "id", "name", "email", "createdAt", "role" }`

Error responses use:

- `{ "message": "<text>", "code": "<CODE>" }` (e.g. `USER_NOT_FOUND`, `INVALID_CREDENTIALS`)
- Validation (400): `{ "message": "Validation failed", "code": "VALIDATION_ERROR", "errors": { "field": "error message" } }`

### Auth (01-auth.md)

| Action       | Method | Endpoint        | Expected success                          | Expected error                          |
| ------------ | ------ | --------------- | ----------------------------------------- | --------------------------------------- |
| Login        | POST   | `/auth/login`   | 200 + `{ "accessToken": "..." }` + cookie | 400 validation, 401 invalid credentials |
| Refresh      | POST   | `/auth/refresh` | 200 + `{ "accessToken": "..." }`          | 401 missing/invalid/expired token       |
| Current user | GET    | `/auth/me`      | 200 + user object                         | 401 no/invalid token                    |

### User (02-user.md – implemented cases)

| Action          | Method | Endpoint                      | Expected success                         | Expected error                        |
| --------------- | ------ | ----------------------------- | ---------------------------------------- | ------------------------------------- |
| Register        | POST   | `/users`                      | 201 + `{ "message", "data" }` + Location | 400 validation / EMAIL_ALREADY_EXISTS |
| List users      | GET    | `/users?sort=name\|email`     | 200 + `{ "message", "data": [ ... ] }`   | 401 unauthenticated                   |
| Get user        | GET    | `/users/{id}`                 | 200 + `{ "message", "data": { ... } }`   | 401, 404 USER_NOT_FOUND               |
| Update profile  | PUT    | `/users/{id}`                 | 200 + `{ "message", "data" }`            | 404 USER_NOT_FOUND                    |
| Change password | POST   | `/users/{id}/change-password` | 200 + `{ "message" }`                    | 401 INVALID_CURRENT_PASSWORD, 404     |
| Delete user     | DELETE | `/users/{id}`                 | 200 + `{ "message" }`                    | 404 USER_NOT_FOUND                    |

_When backlog items in 02-user.md are done (e.g. self-only authz, soft delete), update this table and the script._

## Optional: different base URL

```bash
BASE_URL=http://localhost:9090 ./test/curl-test-auth.sh
BASE_URL=http://localhost:9090 ./test/curl-test-user.sh
```

## Requirements

- Backend running (default: `http://localhost:8080`)
- `JWT_SECRET` set (e.g. in `.env` or `export JWT_SECRET=...`)
- MySQL up and Flyway applied (e.g. `enginuity` DB)
- For user tests: at least one user exists to log in (e.g. run auth script first or register `curltest@example.com`)

See the comment block at the top of each `.sh` file for full details and expected response bodies.
