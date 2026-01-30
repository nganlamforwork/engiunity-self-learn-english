# Back-end manual tests (curl)

This folder holds **real HTTP tests** you run against a running backend with `curl`.  
These are **not** JUnit unit tests; they hit the real server.

## Quick start

1. Start the backend (from `back-end`):
   ```bash
   ./mvnw spring-boot:run
   ```
2. In another terminal, run the auth curl tests:
   ```bash
   ./test/curl-test-auth.sh
   ```
   Or from repo root:
   ```bash
   ./back-end/test/curl-test-auth.sh
   ```

## Scripts

| Script              | What it tests                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `curl-test-auth.sh` | Auth APIs: login, refresh, me, plus validation/401 cases (see `docs/requirements/01-auth.md`) |

## Optional: different base URL

```bash
BASE_URL=http://localhost:9090 ./test/curl-test-auth.sh
```

## Requirements

- Backend running (default: `http://localhost:8080`)
- `JWT_SECRET` set (e.g. in `.env` or `export JWT_SECRET=...`)
- MySQL up and Flyway applied (e.g. `enginuity` DB)

See the comment block at the top of each `.sh` file for full details.
