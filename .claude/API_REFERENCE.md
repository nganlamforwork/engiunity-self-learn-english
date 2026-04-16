# API Reference

Base URL: `http://localhost:8080/api`
All protected endpoints require: `Authorization: Bearer <accessToken>`
OpenAPI Docs: `http://localhost:8080/swagger-ui.html`

---

## Authentication (`/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/login` | No | Email + password login → returns accessToken + refreshToken |
| POST | `/auth/refresh` | No | Exchange refreshToken → new accessToken |
| GET | `/auth/me` | Yes | Get current authenticated user profile |
| POST | `/auth/forgot-password` | No | Send reset email |
| POST | `/auth/reset-password` | No | Complete reset with token + new password |

OAuth2 endpoints are handled by Spring Security:
- `GET /oauth2/authorization/google` → redirect to Google
- `GET /login/oauth2/code/google` → callback, issues tokens, redirects to `{FRONTEND_URL}/oauth/callback?token=...`

---

## Vocabulary Mastery (`/v1/vocab`)

### Session Lifecycle

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/vocab/sessions` | Create new session |
| GET | `/v1/vocab/sessions/{id}` | Get session overview |
| POST | `/v1/vocab/sessions/{id}/complete` | Mark session as completed |
| POST | `/v1/vocab/sessions/{id}/archive` | Archive session |
| POST | `/v1/vocab/sessions/{id}/unarchive` | Restore archived session |
| DELETE | `/v1/vocab/sessions/{id}` | Soft-delete session |
| POST | `/v1/vocab/sessions/{id}/sync-wordbook` | Sync mastered words to wordbook |
| POST | `/v1/vocab/sessions/search` | Search/filter sessions |
| GET | `/v1/vocab/sessions/last-active` | Get most recently active session |

### Phase 1 — Discovery

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/vocab/sessions/{id}/discovery` | Load discovery state |
| POST | `/v1/vocab/sessions/{id}/discovery/regenerate` | AI-regenerate word candidates |
| PUT | `/v1/vocab/sessions/{id}/discovery/vocabulary` | Update curated word list |
| POST | `/v1/vocab/sessions/{id}/discovery/confirm` | Lock vocabulary list |
| POST | `/v1/vocab/sessions/{id}/discovery/transition` | Advance to Phase 2 |

### Phase 2 — Contextualization

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/vocab/sessions/{id}/contextualization` | Load narrative + enrichment data |
| POST | `/v1/vocab/sessions/{id}/contextualization/regenerate` | AI-regenerate narrative |
| GET | `/v1/vocab/sessions/{id}/narrative/versions` | List narrative version history |
| POST | `/v1/vocab/sessions/{id}/contextualization/transition` | Advance to Phase 3 |

### Phase 3 — Production

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/vocab/sessions/{id}/production` | Load production prompts |
| POST | `/v1/vocab/sessions/{id}/production/submit` | Submit sentences → AI feedback |
| POST | `/v1/vocab/sessions/{id}/production/draft` | Save draft (no grading) |
| GET | `/v1/vocab/sessions/{id}/production/history` | Past production attempts |

### Wordbook

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/vocab/wordbook/search` | Search wordbook entries |
| GET | `/v1/vocab/wordbook/{id}` | Get single word entry |
| PUT | `/v1/vocab/wordbook/{id}` | Update word entry |
| DELETE | `/v1/vocab/wordbook/{id}` | Remove from wordbook |
| POST | `/v1/vocab/wordbook/batch-delete` | Batch remove entries |

---

## IELTS Writing (`/v1/writing`)

### Tasks

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/writing/tasks/search` | Search tasks (type, subtype, source) |
| GET | `/v1/writing/tasks/{id}` | Get task details |
| POST | `/v1/writing/tasks` | Create personal task (JSON) |
| POST | `/v1/writing/tasks` (multipart) | Create task with image upload |
| POST | `/v1/writing/tasks/ai` | AI-generate a task |
| PATCH | `/v1/writing/tasks/{id}` | Update task |
| DELETE | `/v1/writing/tasks/{id}` | Soft-delete task |
| GET | `/v1/writing/tasks/{id}/samples` | Get sample answers |
| POST | `/v1/writing/tasks/{id}/sample-answer/create` | AI-generate sample answer |

### Attempts

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/writing/attempts` | Submit attempt → AI grading |
| GET | `/v1/writing/attempts/{id}` | Get attempt with feedback |
| GET | `/v1/writing/attempts/by-task/{taskId}` | List attempts for a task |

---

## IELTS Speaking Simulation (`/v1/speaking/simulation`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/speaking/simulation/sessions` | Create session (Part 1, 2, 3) |
| GET | `/v1/speaking/simulation/sessions/{id}` | Get session state |
| POST | `/v1/speaking/simulation/sessions/{id}/responses` | Submit response to question |
| POST | `/v1/speaking/simulation/sessions/search` | Search/filter sessions |
| DELETE | `/v1/speaking/simulation/sessions/{id}` | Soft-delete session |

---

## AI Management (`/ai`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/ai/suggestion/model` | Get recommended model for a feature |
| GET | `/ai/keys` | List user's stored API keys (masked) |
| POST | `/ai/keys` | Add API key (stored encrypted) |
| DELETE | `/ai/keys/{id}` | Remove API key |
| GET | `/ai/usage` | Usage summary with cost analytics |
| GET | `/ai/usage/{id}` | Detailed usage log for specific entry |

---

## User Profile (`/v1/user`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/user/profile` | Get own profile |
| PUT | `/v1/user/profile` | Update profile |
| POST | `/v1/user/change-password` | Change password |

---

## File Upload (`/upload`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/upload/image` | Upload image → returns CDN URL |

---

## Admin (`/admin`) — ADMIN role required

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/users` | List all users |
| POST | `/admin/writing/tasks` | Create system writing task |
| PUT | `/admin/writing/tasks/{id}` | Update system task |
| DELETE | `/admin/writing/tasks/{id}` | Delete system task |

---

## Common Response Patterns

### Success
```json
{
  "success": true,
  "data": { ... },
  "message": "..."
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Session not found",
    "details": {}
  }
}
```

### Pagination
```json
{
  "content": [...],
  "page": 0,
  "size": 20,
  "totalElements": 100,
  "totalPages": 5,
  "last": false
}
```
