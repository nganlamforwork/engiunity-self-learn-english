# Development Standards

## General Principles

- **YAGNI**: Don't build what isn't asked for.
- **SOLID**: Each class/component has one reason to change.
- **DRY** within reason: extract shared logic only when used 3+ times.
- **Fail fast**: validate at system boundaries; trust internal contracts.
- **Explicit over implicit**: prefer readable code over clever code.

---

## Backend (Spring Boot / Java 23)

### Package Structure
```
com.engiunity.
  modules.{feature}.
    controller.   ← REST layer only, no business logic
    service.      ← All business logic lives here
    entities.     ← JPA entities or @Document classes
    dto.          ← Request/Response records or classes
    mapper.       ← MapStruct interfaces
    repository.   ← Spring Data interfaces only
    enums.        ← Feature-specific enums
  common.         ← Shared DTOs, annotations, exceptions
  config.         ← Spring @Configuration classes
  exceptions.     ← Global @ControllerAdvice error handlers
```

### Naming Conventions

| Artifact | Convention | Example |
|----------|-----------|---------|
| Controller | `{Feature}Controller` | `VocabController` |
| Service | `{Feature}Service` | `VocabMasteryService` |
| AI Service | `{Feature}AIService` | `VocabAIService` |
| Entity | `{Name}` (no suffix) | `VocabMasterySession` |
| DTO Request | `{Action}Request` | `CreateSessionRequest` |
| DTO Response | `{Name}Response` | `SessionOverviewResponse` |
| Mapper | `{Feature}Mapper` | `VocabMapper` |
| Repository | `{Entity}Repository` | `VocabMasterySessionRepository` |
| Enum | `UPPER_SNAKE_CASE` values | `DISCOVERY`, `COMPLETED` |

### Controller Rules
- One `@RestController` per feature group
- Use constructor injection (never `@Autowired` field injection)
- Return `ResponseEntity<T>` with appropriate HTTP status
- Use `@CurrentUser` annotation to get authenticated user — never parse JWT manually
- Use `@RequireRole("ADMIN")` for admin-only endpoints
- Keep method bodies lean — delegate immediately to service

```java
// Good
@PostMapping("/sessions")
public ResponseEntity<SessionResponse> createSession(
    @CurrentUser User user,
    @Valid @RequestBody CreateSessionRequest request
) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(vocabService.createSession(user, request));
}
```

### Service Rules
- Services own the transaction boundary (`@Transactional` at service level)
- Services call repositories directly — no repository calls in controllers
- Services may call other services but avoid circular dependencies
- AI calls always go through `AIOrchestratorService`, never directly to provider

### Entity / Document Rules
- MySQL entities: use `@Entity`, `@Table`, Lombok `@Data` + `@Builder`
- MongoDB documents: use `@Document`, `@Id` is `String` (ObjectId)
- Always include `createdAt` / `updatedAt` with `@CreatedDate` / `@LastModifiedDate`
- Soft-delete: add `deletedAt` field, never use `@Where(clause="deleted_at IS NULL")` globally — filter explicitly in repository methods

### DTO Rules
- Prefer Java records for immutable DTOs (Java 16+)
- Use `@Valid` on controller params; `@NotNull`, `@NotBlank`, etc. on DTO fields
- MapStruct maps between entity ↔ DTO — never do mapping manually in services

### AI Prompt Rules
- Prompts live in `resources/prompts/{feature}/` as `.txt` files
- Load via `@Value("classpath:prompts/...")` or resource loader
- Never hardcode prompt text in Java source
- Prompts include `{variable}` placeholders for dynamic data

### Error Handling
- Throw domain-specific exceptions (e.g., `SessionNotFoundException`)
- `@ControllerAdvice` catches and maps to standardized error response
- Never return `null` from service methods — throw instead
- Use HTTP 400 for validation errors, 404 for not found, 403 for unauthorized, 500 for unexpected

### Flyway
- Migration files: `V{n}__lowercase_description.sql`
- Never edit existing migrations
- Rollback = new migration (V{n+1}) that undoes changes

---

## Frontend (Next.js / TypeScript)

### File & Folder Naming
| Artifact | Convention | Example |
|----------|-----------|---------|
| Page component | `page.tsx` | `app/learning/writing/page.tsx` |
| Layout | `layout.tsx` | `app/learning/layout.tsx` |
| Component file | `PascalCase.tsx` | `VocabSessionCard.tsx` |
| Hook file | `use-kebab-case.ts` | `use-vocab-session.ts` |
| Service file | `kebab-case-service.ts` | `vocab-service.ts` |
| Type file | `kebab-case.types.ts` | `vocab.types.ts` |
| Util file | `kebab-case.ts` | `date-utils.ts` |
| Zod schema | `kebab-case-schema.ts` | `create-session-schema.ts` |

### Component Rules
- Functional components only (no class components)
- Props typed with `interface` (for objects) or inline type
- Use `React.FC<Props>` only if children typing is needed; otherwise plain function
- Extract hooks for complex state logic — keep component rendering lean
- Prefer composition over prop drilling beyond 2 levels → use context or state
- Use `cn()` (clsx + tailwind-merge) for all conditional classNames

```tsx
// Good
function SessionCard({ session, onArchive }: SessionCardProps) {
  const { isLoading, mutate: archive } = useArchiveSession();
  return (
    <div className={cn("rounded-lg p-4", session.isActive && "border-primary")}>
      ...
    </div>
  );
}
```

### Data Fetching
- **Server state** (API data): use `@tanstack/react-query`
  - `useQuery` for reads
  - `useMutation` for writes → invalidate related queries on success
- **Client state** (UI-only): use Zustand (lightweight) or Redux (global/persisted)
- Never fetch in `useEffect` — use React Query

```tsx
// Good
const { data: session, isLoading } = useQuery({
  queryKey: ['vocab-session', id],
  queryFn: () => vocabService.getSession(id),
});
```

### API Client
- All HTTP calls through `lib/api-client.ts` (Axios instance)
- Service classes in `lib/services/` — never call `axios` directly in components
- JWT refresh handled by Axios interceptor — don't manage tokens in components

### Forms
- React Hook Form + Zod for all forms
- Schema in `form-schemas/` folder
- Use `zodResolver` from `@hookform/resolvers/zod`

### State Management Decision Tree
1. **Server data** (API responses) → React Query
2. **Form state** → React Hook Form
3. **Page/component-local UI** → `useState` / `useReducer`
4. **Cross-component transient state** → Zustand
5. **Persistent global state** (auth, preferences) → Redux + Redux Persist

### TypeScript Rules
- Enable strict mode (already configured)
- No `any` — use `unknown` + type guards if truly dynamic
- Export types/interfaces from `types/` folder when shared across modules
- DTOs that mirror backend responses go in `types/`

### Error Handling
- API errors caught by Axios interceptor → show toast via Sonner
- Form errors displayed inline using RHF `formState.errors`
- `error-boundary.tsx` wraps page-level components for unexpected errors

---

## Git & Versioning

### Branch Naming
```
feature/{kebab-description}   ← new feature
fix/{kebab-description}       ← bug fix
chore/{kebab-description}     ← tooling, config
refactor/{kebab-description}  ← refactoring
```

### Commit Message Format (Conventional Commits)
```
feat: add speaking simulation Part 3 endpoint
fix: correct token refresh race condition
chore: bump spring boot to 3.4.2
refactor: extract AI usage tracking to dedicated service
docs: update API reference for writing module
```

### PR Guidelines
- One concern per PR — keep diffs small and reviewable
- All new endpoints must be documented in `.claude/API_REFERENCE.md`
- Flyway migrations reviewed carefully — production data risk
- AI prompts treated as code — include in PR diff

---

## Environment Variables

### Backend `.env` Required Keys
```
DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_EXTERNAL_PORT
MONGODB_URI
JWT_SECRET
AI_ENCRYPTION_SECRET          ← 32-byte key, base64-encoded
GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD
CLOUDFLARE_R2_ACCOUNT_ID
CLOUDFLARE_R2_ACCESS_KEY_ID
CLOUDFLARE_R2_SECRET_ACCESS_KEY
CLOUDFLARE_R2_BUCKET_NAME
CLOUDFLARE_R2_PUBLIC_BASE_URL
FRONTEND_URL                  ← e.g., http://localhost:3000
```

### Frontend `.env.local` Required Keys
```
NEXT_PUBLIC_API_BASE_URL      ← e.g., http://localhost:8080/api
```

---

## Testing Guidelines

### Backend
- Unit test service layer with mocked repositories
- Integration test with `@SpringBootTest` for critical flows (auth, AI integration)
- Use H2 in-memory DB for unit tests; real MySQL for integration tests
- Test Flyway migrations in CI by running full migration sequence

### Frontend
- Unit test utilities and hooks with Vitest
- Component tests with React Testing Library
- E2E tests with Playwright for critical user flows (login, vocab session lifecycle)
