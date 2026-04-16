# Extending the Project

Step-by-step guides for adding new capabilities without breaking existing patterns.

---

## Adding a New Backend Module

### 1. Create module folder structure
```
back-end/src/main/java/com/engiunity/modules/{feature}/
  controller/
  service/
  entities/
  dto/
  mapper/
  repository/
  enums/
```

### 2. Define the entity/document
- MySQL entity → annotate with `@Entity`, `@Table(name="...")`
- MongoDB document → annotate with `@Document(collection="...")`
- Always include audit fields: `createdAt`, `updatedAt`, `deletedAt`

### 3. Create the repository
```java
// MySQL (JPA)
public interface FeatureRepository extends JpaRepository<Feature, Long> {
    List<Feature> findByUserIdAndDeletedAtIsNull(Long userId);
}

// MongoDB
public interface FeatureRepository extends MongoRepository<Feature, String> {
    Optional<Feature> findByIdAndDeletedAtIsNull(String id);
}
```

### 4. Create DTOs (Request / Response)
```java
// Use Java records for immutability
public record CreateFeatureRequest(
    @NotBlank String title,
    @NotNull FeatureType type
) {}

public record FeatureResponse(String id, String title, FeatureType type) {}
```

### 5. Create MapStruct mapper
```java
@Mapper(componentModel = "spring")
public interface FeatureMapper {
    FeatureResponse toResponse(Feature entity);
    Feature toEntity(CreateFeatureRequest request);
}
```

### 6. Create service
```java
@Service
@RequiredArgsConstructor
@Transactional
public class FeatureService {
    private final FeatureRepository repository;
    private final FeatureMapper mapper;
    // business logic here
}
```

### 7. Create controller
```java
@RestController
@RequestMapping("/api/v1/feature")
@RequiredArgsConstructor
public class FeatureController {
    private final FeatureService service;

    @GetMapping("/{id}")
    public ResponseEntity<FeatureResponse> getById(
        @CurrentUser User user,
        @PathVariable String id
    ) {
        return ResponseEntity.ok(service.getById(user, id));
    }
}
```

### 8. Update documentation
- Add endpoints to `.claude/API_REFERENCE.md`
- Add schema to `.claude/DATABASE_SCHEMA.md` if new collections/tables
- Add feature spec to `.claude/FEATURES.md`

---

## Adding a New AI Provider

The AI system uses a strategy pattern via `AIProviderFactory`.

### 1. Create provider enum value
```java
// In AIProvider enum
OPENAI,
ANTHROPIC
```

### 2. Implement the provider interface
```java
@Component
public class OpenAIProvider implements AIProvider {

    @Override
    public AIProvider getProvider() {
        return AIProvider.OPENAI;
    }

    @Override
    public AIResponse complete(AIRequest request) {
        // call OpenAI API, return standardized response
    }
}
```

### 3. Register in factory
`AIProviderFactory` auto-discovers providers via Spring injection — just implement the interface and annotate with `@Component`.

### 4. Update model suggestion endpoint
Update `AISuggestionController` to include the new provider's models.

### 5. Update frontend constants
Add new provider to `lib/constants/ai-providers.ts` (or equivalent).

---

## Adding a New Storage Provider

Storage providers implement `ImageStorageService`.

### 1. Implement the interface
```java
@Service
@ConditionalOnProperty(name = "app.storage.provider", havingValue = "new-provider")
public class NewProviderImageStorageService implements ImageStorageService {

    @Override
    public String uploadImage(MultipartFile file, String folder) throws IOException {
        // upload to provider, return public URL
    }

    @Override
    public void deleteImage(String url) {
        // delete from provider
    }
}
```

### 2. Add configuration
Add required env vars to `application.yaml` and `.env.example`.

### 3. Set the provider
```yaml
app:
  storage:
    provider: new-provider
```

---

## Adding a New API Endpoint

### Checklist
- [ ] Service method with business logic
- [ ] Controller method with `@CurrentUser` / `@RequireRole` as needed
- [ ] Request DTO with validation annotations
- [ ] Response DTO
- [ ] MapStruct mapping updated
- [ ] OpenAPI annotations if needed (`@Operation`, `@ApiResponse`)
- [ ] Entry in `.claude/API_REFERENCE.md`
- [ ] Frontend service method in `lib/services/{feature}-service.ts`
- [ ] Frontend TypeScript types in `types/`

---

## Adding a Database Migration

### Backend (Flyway — MySQL)
1. Find the latest version number: check `back-end/src/main/resources/db/migration/`
2. Create: `V{n+1}__describe_the_change.sql`
3. Write idempotent SQL (use `IF NOT EXISTS`, `IF EXISTS`)
4. Test locally: restart Spring Boot — Flyway applies automatically
5. **Never edit existing migration files**

### MongoDB Schema Changes
MongoDB is schema-less — add new fields directly to entities.
- Add with a default value or make nullable
- Write a one-time migration script if backfilling existing documents
- Document the change in `.claude/DATABASE_SCHEMA.md`

---

## Adding a New Frontend Page

### 1. Create the route
```
app/learning/{feature}/page.tsx
app/learning/{feature}/layout.tsx  (if needed)
```

### 2. Create the service
```typescript
// lib/services/feature-service.ts
export class FeatureService {
  async getItems(params: SearchParams): Promise<PaginatedResponse<Item>> {
    const { data } = await apiClient.post('/v1/feature/search', params);
    return data;
  }
}
export const featureService = new FeatureService();
```

### 3. Create React Query hooks
```typescript
// hooks/use-feature.ts
export function useFeatureItems(params: SearchParams) {
  return useQuery({
    queryKey: ['feature-items', params],
    queryFn: () => featureService.getItems(params),
  });
}
```

### 4. Build the page component
- Use the hook for data fetching
- Handle loading and error states
- Keep page component thin — extract sub-components to `components/pages/learning/{feature}/`

---

## Environment Variable Additions

When adding new env vars:
1. Add to `.env.example` with a placeholder value and comment
2. Add to `application.yaml` using `${VAR_NAME}` pattern
3. Document in `.claude/DEVELOPMENT_STANDARDS.md` under "Environment Variables"
4. Never commit actual values — `.env` is in `.gitignore`
