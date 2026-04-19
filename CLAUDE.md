# Engiunity — Claude Knowledge Base

This file is the primary context document for Claude Code. Read this before working on any task.

## Quick Reference

| Layer        | Technology                        |
|--------------|-----------------------------------|
| Backend      | Spring Boot 3.4.1, Java 23        |
| Frontend     | Next.js 15.1.4, React 19, TypeScript 5 |
| Relational DB | MySQL 8.0 (via Docker, port 3307) |
| Document DB  | MongoDB (via Docker, port 27017)  |
| AI Provider  | Google Gemini (extensible)        |
| Storage      | Cloudflare R2 / Bunny CDN         |
| Auth         | JWT + Google OAuth2               |

## Detailed Documentation

All in-depth references live in `.claude/`:

| File | Contents |
|------|----------|
| [ARCHITECTURE.md](.claude/ARCHITECTURE.md) | System design, module breakdown, data flow |
| [TECH_STACK.md](.claude/TECH_STACK.md) | Full dependency list with versions and roles |
| [API_REFERENCE.md](.claude/API_REFERENCE.md) | All REST endpoints, request/response shapes |
| [DATABASE_SCHEMA.md](.claude/DATABASE_SCHEMA.md) | MySQL + MongoDB schemas, Flyway migration history |
| [FEATURES.md](.claude/FEATURES.md) | Feature specs: Vocab CAM, Writing, Speaking, AI, Auth |
| [DEVELOPMENT_STANDARDS.md](.claude/DEVELOPMENT_STANDARDS.md) | Coding conventions, patterns, naming rules |
| [EXTENDING.md](.claude/EXTENDING.md) | How to add new modules, AI providers, storage providers |
| [skills/fe-visual-style.md](.claude/skills/fe-visual-style.md) | Frontend visual design: personality, tonal hierarchy per page type, color mood, typography feel |
| [skills/fe-implementation-rules.md](.claude/skills/fe-implementation-rules.md) | Frontend implementation rules: Tailwind classes, component APIs, spacing tokens, animation utilities |

## Key Paths

```
back-end/src/main/java/com/engiunity/
  modules/           ← Feature modules (auth, vocab, writing, speaking, ai, storage, user, admin)
  common/            ← Shared DTOs, exceptions, annotations
  config/            ← Security, JPA, OpenAPI configuration
  filters/           ← Logging filter
  exceptions/        ← Global error handling

back-end/src/main/resources/
  db/migration/      ← Flyway SQL migrations (never modify existing ones)
  prompts/           ← AI prompt templates (*.txt)
  application.yaml   ← Spring config

front-end/
  app/               ← Next.js App Router pages
  components/        ← React components (ui/, pages/, common/, settings/)
  lib/               ← Services, API client, utilities, constants
  store/             ← Redux Toolkit slices
  context/           ← React context providers
  hooks/             ← Custom React hooks
  types/             ← TypeScript type definitions
  form-schemas/      ← Zod validation schemas
```

## Critical Rules — Read Before Coding

1. **Never edit existing Flyway migrations** — create a new `V{n+1}__description.sql` file.
2. **AI prompts** are in `resources/prompts/` not hardcoded in Java; keep them there.
3. **API keys** are encrypted at rest (AES-256) via `AIEncryptionService` — never store plaintext.
4. **Soft-delete** is used for users, writing tasks, vocab sessions — set `deletedAt`, never hard-delete.
5. **MongoDB** stores learning sessions (flexible schema); **MySQL** stores relational data (users, profiles).
6. **BYOK model**: users provide their own AI keys — never bill or assume a shared key in features.
7. **Front-end API calls** go through `lib/api-client.ts` (Axios instance with JWT interceptors).
8. **Storage provider** is switchable via `app.storage.provider` config — keep the abstraction.
