# System Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                          │
│              Next.js 15 (App Router) — Port 3000                │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTPS (Axios + JWT)
┌──────────────────────────▼──────────────────────────────────────┐
│                      SPRING BOOT API                            │
│                  Java 23 — Port 8080                            │
│                                                                 │
│  ┌─────────┐  ┌─────────┐  ┌──────────┐  ┌───────┐  ┌──────┐  │
│  │  auth   │  │  vocab  │  │ writing  │  │speak  │  │  ai  │  │
│  │ module  │  │ module  │  │  module  │  │module │  │module│  │
│  └─────────┘  └─────────┘  └──────────┘  └───────┘  └──────┘  │
│                                                                 │
│  ┌──────────────────┐  ┌──────────────┐  ┌────────────────┐    │
│  │   user module    │  │ admin module │  │ storage module │    │
│  └──────────────────┘  └──────────────┘  └────────────────┘    │
└───────┬───────────────────────────────────────────┬────────────┘
        │                                           │
   ┌────▼─────┐   ┌──────────┐           ┌─────────▼──────────┐
   │  MySQL   │   │ MongoDB  │           │ Google Gemini API  │
   │  port    │   │  port    │           │  (external, BYOK)  │
   │  3307    │   │  27017   │           └────────────────────┘
   └──────────┘   └──────────┘
                                         ┌────────────────────┐
                                         │ Cloudflare R2 /    │
                                         │ Bunny CDN          │
                                         │ (image storage)    │
                                         └────────────────────┘
```

## Backend Module Structure

Each module follows this layout:
```
modules/{feature}/
  controller/     ← REST controller (@RestController)
  service/        ← Business logic (@Service)
  entities/       ← JPA entities or MongoDB documents
  dto/            ← Request/Response DTOs (records or classes)
  mapper/         ← MapStruct mappers (interface, no impl needed)
  repository/     ← JPA/MongoDB repositories
  enums/          ← Feature-specific enums
```

### Module Responsibilities

| Module | DB | Responsibility |
|--------|----|----------------|
| `auth` | MySQL | JWT generation/validation, OAuth2 callback, password reset |
| `user` | MySQL | User CRUD, profile management, role assignment |
| `vocab` | MongoDB | CAM 3-phase vocabulary learning sessions, wordbook |
| `writing` | MongoDB | IELTS writing tasks, attempts, grading |
| `speaking` | MongoDB | IELTS speaking simulation sessions |
| `ai` | MongoDB | BYOK key management, usage tracking, provider orchestration |
| `storage` | — | Image upload abstraction (R2 / Bunny CDN) |
| `admin` | MySQL + MongoDB | Admin-only operations |
| `commons` | — | Shared validation, pagination utilities |

## Frontend Module Structure

```
app/
  (main)/           ← Dashboard group layout
  (practice)/       ← Practice mode group layout
  learning/
    vocabulary/cam-method/sessions/[id]/
      discover/     ← Phase 1: word curation
      learn/        ← Phase 2: contextualization + narrative
      production/   ← Phase 3: sentence writing + AI feedback
    speaking/simulation/sessions/[id]/[part]/
    writing/
    history/
    overview/
    settings/
  log-in/
  sign-up/
  oauth/callback/
```

## Authentication Flow

```
Email Login:
  POST /api/auth/login
    → validate credentials
    → issue accessToken (30min JWT) + refreshToken (7day JWT)
    → store refreshToken in HttpOnly cookie (or localStorage)

OAuth2 (Google):
  GET /oauth2/authorization/google
    → redirect to Google
    → callback: GET /login/oauth2/code/google
    → create/update user, issue tokens
    → redirect to frontend /oauth/callback?token=...

Token Refresh:
  POST /api/auth/refresh
    → validate refreshToken
    → issue new accessToken
```

## AI Integration Architecture

```
Feature Service (e.g., VocabAIService)
  → AIOrchestratorService
      → AIUserManagementService (get & decrypt user's API key)
      → AIProviderFactory.getProvider(model)
          → GeminiProvider (current)
          → [Future: OpenAIProvider, ClaudeProvider, etc.]
      → call external AI API
      → AIUsageService (log tokens, cost)
      → return structured response
```

## Data Flow: Vocabulary Session Lifecycle

```
POST /vocab/sessions  →  Create session (MongoDB)
  ↓
Phase 1 - Discovery
  GET  .../discovery          → load word candidates
  POST .../discovery/confirm  → lock vocabulary list
  POST .../discovery/transition
  ↓
Phase 2 - Contextualization
  GET  .../contextualization   → narrative examples (AI-generated)
  POST .../contextualization/transition
  ↓
Phase 3 - Production
  GET  .../production          → prompt user to write sentences
  POST .../production/submit   → AI grades sentences
  POST .../production/draft    → save draft without grading
  ↓
POST .../complete    → mark done
POST .../sync-wordbook → push mastered words to wordbook
```

## Security Model

| Concern | Implementation |
|---------|---------------|
| Authentication | JWT Bearer tokens (Spring Security) |
| Authorization | `@RequireRole` annotation + `@CurrentUser` injection |
| OAuth2 | Google provider, handled by Spring Security OAuth2 |
| API Key Storage | AES-256 encryption via `AIEncryptionService` |
| CORS | Configured per `FRONTEND_URL` env variable |
| Password Reset | Time-limited token (hashed) in MySQL |
| Soft Delete | `deletedAt` field — never expose deleted entities |

## Deployment Architecture

```
docker-compose.yml (back-end)
  services:
    mysql:    image: mysql:8.0  → port 3307:3306
    mongodb:  image: mongo      → port 27017:27017
    app:      Dockerfile (multi-stage: build + runtime)
```

Multi-stage Dockerfile:
1. **Build stage**: Maven + JDK 23 → compile & package JAR
2. **Runtime stage**: JRE 23 slim → run JAR
