# AI Integration - Master Overview

## Document Purpose

> [!NOTE]
> **Document Purpose**: This is the master overview document for AI integration. It provides high-level architecture, design principles, security overview, UI patterns, and implementation roadmap. For detailed implementation specs, see the sub-documents listed below.

---

## Overview

The **AI Integration** feature enables users to leverage AI models for vocabulary generation, narrative creation, writing evaluation, and content rewriting. This is a **no-budget project**—users provide their own Google AI API keys.

**Key Concept**: Users bring their own keys → Self-service AI usage → Complete control over costs

---

## Sub-Documents

Detailed implementation requirements are organized into focused sub-documents:

1. **[User Management & Configuration](./1-user-management.md)** - API key setup, model selection modes, usage tracking, alerts
2. **[Multiple API Keys Support](./2-multiple-api-keys.md)** - Managing up to 3 keys, priority ordering, retry modes,  failover logic
3. **[Usage Limits & Enforcement](./3-usage-limits.md)** - Daily/monthly limits, enforcement, reset times, blocking behavior
4. **[Constants & Enums](./constants-and-enums.md)** - All enums and constants (reference document)

---

## Design Principles

### 1. User-Owned Infrastructure
- **No free credits**: Users provide their own Google AI API keys
- **Full transparency**: Users see exact token usage and costs
- **Self-service**: Complete control over limits, models, and keys

### 2. Provider Extensibility
- **Current**: Google Gemini (4 models supported)
- **Future**: Designed to easily add OpenAI, Anthropic, etc.
- **Strategy Pattern**: Providers are pluggable implementations of a common interface
- **Zero business logic changes**: Adding new providers requires no changes to features

### 3. Flexible yet Controlled
- **Flexible Mode** (default): System recommends optimal models per feature, user can override
- **Strict Mode**: User chooses one model for all features
- **Multiple Keys**: Up to 3 API keys with priority ordering and automatic failover

### 4. Security First
- **AES-256 encryption** for all API keys at rest
- **Never logged** in plain text
- **Never exposed** to frontend after initial setup
- **HTTPS only** for transmission

### 5. Cost Transparency
- Real-time usage tracking (tokens, calls, cost)
- Per-feature and per-model breakdowns
- Configurable limits to prevent bill shock
- Alert system for threshold warnings

---

## Architecture Overview

> [!NOTE]
> **Database Architecture**: This project uses PostgreSQL + MongoDB. See [database-architecture.md](../database-architecture.md) for complete details on when to use each database. AI integration uses MongoDB for configuration, usage history, and alerts.

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
├─────────────────────────────────────────────────────────────┤
│ • API Key Setup UI          • Usage Dashboard               │
│ • Model Selection            • Alert Notifications          │
│ • Limit Configuration        • Cost Monitoring              │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS/REST API
┌──────────────────────▼──────────────────────────────────────┐
│                    Backend (Spring Boot)                     │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐  │
│  │            AI Service Layer                          │  │
│  │  • Usage limit checking                              │  │
│  │  • API key management (encryption/decryption)        │  │
│  │  • Model selection logic                             │  │
│  │  • Usage tracking & alerts                           │  │
│  └──────────────┬────────────────────────────────────────┘  │
│                 │                                            │
│  ┌──────────────▼────────────────────────────────────────┐  │
│  │     AI Provider Abstraction (Strategy Pattern)       │  │
│  │  • Provider interface                                │  │
│  │  • Factory for provider selection                    │  │
│  │  • Retry logic & error handling                      │  │
│  └──────────────┬────────────────────────────────────────┘  │
└─────────────────┼────────────────────────────────────────────┘
                  │
    ┌─────────────┴───────────────┬────────────────┐
    │                             │                │
┌───▼──────────┐   ┌──────────────▼───┐   ┌───────▼─────────┐
│ Google       │   │   PostgreSQL     │   │    MongoDB      │
│ Gemini API   │   │                  │   │                 │
│ (user's key) │   │ • Users          │   │ • AI config     │
│              │   │ • Admin          │   │ • Usage history │
│ Future:      │   │ • Auth/roles     │   │ • AI alerts     │
│ • OpenAI     │   │                  │   │ • Learning data │
│ • Anthropic  │   │                  │   │   (speaking,    │
│              │   │                  │   │    writing)     │
└──────────────┘   └──────────────────┘   └─────────────────┘
```

### Component Responsibilities

**Frontend**:
- Collect and validate user API keys
- Display model options and recommendations
- Show usage statistics and costs
- Manage alert notifications

**Backend**:
- Encrypt/decrypt API keys (AES-256)
- Enforce usage limits (pre-request checks)
- Route requests to appropriate AI provider
- Track usage and calculate costs
- Generate alerts for thresholds/errors

**AI Provider Layer**:
- Abstract API differences between providers
- Handle retries and timeouts
- Map provider-specific errors to common error codes
- Return standardized responses

**PostgreSQL**:
- User accounts (id, email, password hash, roles)
- Admin accounts and permissions
- User profiles (name, preferences, created_at)
- Reference to MongoDB document for AI configuration

**MongoDB**:
- AI configuration (API keys, model modes, retry settings, limits)
- AI usage history (all requests with tokens, cost, timestamps)
- AI alerts (usage warnings, errors, threshold notifications)
- English learning data (speaking exercises, writing submissions, progress tracking)

---

## Provider Abstraction

### Design Pattern

The system uses **Strategy Pattern** + **Factory Pattern** to support multiple AI providers with zero business logic changes.

**Core Principle**: Open for extension (new providers), closed for modification (existing code)

### Provider Interface

All AI providers implement a common interface:

```java
public interface AIProvider {
    String getName();  // "google_gemini", "openai", "anthropic"
    
    // Generate AI content
    AIResponse generate(AIRequest request);
    
    // Check provider availability
    boolean isAvailable();
    
    // Get supported models
    List<AIModel> getSupportedModels();
}
```

**Request/Response Models**:
```java
public class AIRequest {
    private String model;              // e.g., "gemini-1.5-flash-002"
    private String prompt;
    private String systemInstruction;  // Optional
    private Double temperature;        // 0.0 - 2.0
    private Integer maxTokens;
    private ResponseFormat format;     // TEXT or JSON
}

public class AIResponse {
    private String content;            // Generated text
    private String model;              // Model used
    private TokenUsage usage;          // Input/output/total tokens
    private FinishReason finishReason; // STOP, LENGTH, SAFETY, ERROR
}
```

### Provider Factory

Routes requests to the correct provider:

```java
public class AIProviderFactory {
    private Map<String, AIProvider> providers;
    
    public void register(AIProvider provider) {
        providers.put(provider.getName(), provider);
    }
    
    public AIProvider getProvider(String name) {
        return providers.get(name);
    }
}

// Initialization
AIProviderFactory factory = new AIProviderFactory();
factory.register(new GoogleGeminiProvider(apiKey));
// Future: factory.register(new OpenAIProvider(apiKey));
// Future: factory.register(new AnthropicProvider(apiKey));
```

### Adding New Providers

**Example: Adding OpenAI**

1. **Implement the interface**:
```java
public class OpenAIProvider implements AIProvider {
    private OpenAI client;
    
    @Override
    public String getName() {
        return "openai";
    }
    
    @Override
    public AIResponse generate(AIRequest request) {
        // Map AIRequest → OpenAI API format
        // Call OpenAI API
        // Map response → AIResponse
    }
    
    @Override
    public List<AIModel> getSupportedModels() {
        return List.of(
            new AIModel("gpt-4o", "GPT-4o", ...),
            new AIModel("gpt-4o-mini", "GPT-4o Mini", ...)
        );
    }
}
```

2. **Register in factory**:
```java
factory.register(new OpenAIProvider(apiKey));
```

3. **No other code changes needed**
   - Business logic unchanged
   - Feature code unchanged
   - UI automatically lists new provider's models

### Benefits

- **Zero coupling**: Features don't depend on specific providers
- **Easy testing**: Mock provider for unit tests
- **Gradual rollout**: Add providers one at a time
- **User choice**: Users can switch providers in settings (future)



---

## Security Overview

### API Key Protection

**Storage**:
- Encrypted with AES-256-CBC
- Unique IV (initialization vector) per key
- Encryption key stored in environment variable `AI_KEY_ENCRYPTION_KEY`
- Keys stored in `users.aiConfiguration.apiKeys[]` array

**Transmission**:
- Plain text only during initial setup (over HTTPS)
- Never exposed in API responses (masked: "AIza...xY2Z")
- Never logged in plain text
- Backend decrypts only when making AI requests

**Access Control**:
- User can only access their own keys
- JWT authentication required for all AI endpoints
- Rate limiting on key management operations (5/minute)

### Request Security

**Input Validation**:
- All prompts sanitized
- Token limits enforced
- Model selection validated against enum
- Feature type validated against enum

**Safety Settings**:
- Google Gemini safety filters enabled (BLOCK_MEDIUM_AND_ABOVE)
- Content policy violations logged and alerted

### Data Privacy
- Usage history contains NO user prompts or AI responses
- Only metadata stored: tokens, cost, timestamps, model, feature
- TTL on usage history (90 days automatic cleanup)

---

## UI Overview

### Key User Flows

**1. Initial Setup** (First-time users):
```
Login → No API key detected → Setup modal → 
Enter API key → Validate → Encrypt & save → 
Choose model mode (Flexible/Strict) → Start using AI features
```

**2. Using AI Features**:
```
Select feature (e.g., Generate Vocabulary) →
(Flexible mode: See recommended model, can change) →
(Strict mode: Fixed model shown) →
Submit → Check limits → Make AI request → Track usage → Show result
```

**3. Managing Keys & Limits**:
```
Settings → AI Configuration →
• Add/remove API keys (up to 3)
• Set priority order (drag-and-drop)
• Choose retry mode
• Configure usage limits (daily/monthly)
• View usage stats & costs
```

### UI Components Required

**Setup & Configuration**:
- API key input form (password field, validation)
- Model selection dropdown (per feature or global)
- Usage limit configuration form
- API key management list (add/edit/delete/reorder)

**Monitoring & Alerts**:
- Usage summary cards (calls, tokens, cost, success rate)
- Usage history table (filterable, paginated)
- Alert bell icon with dropdown
- Cost trend charts
- Per-feature and per-model breakdowns

**States to Handle**:
- Empty state (no API key)
- Loading states (validation, AI request in progress)
- Error states (invalid key, limit exceeded, rate limit)
- Blocking state (limit exceeded, features disabled)

---

## Model Comparison

### Google Gemini Models Supported

| Model | Speed | Cost | Quality | Best For |
|-------|-------|------|---------|----------|
| **Flash-002** | Fast | Low | Good | Vocab, narratives, general tasks |
| **Flash-8B** | Fastest | Very Low | OK | High-volume, simple tasks |
| **Pro-002** | Moderate | High | Excellent | Evaluation, rewriting, complex tasks |
| **2.0-Flash-Exp** | Fast | Free | Good | Testing, experimentation |

### Recommended Model per Feature

- **Vocabulary Generation**: Flash-002 (fast, accurate, cost-effective)
- **Narrative Generation**: Flash-002 (creative, fast)
- **Code-Switching Translation**: Flash-002 (sufficient quality)
- **Writing Evaluation**: Pro-002 (detailed analysis needed)
- **Content Rewrite**: Pro-002 (high-quality output)

### Cost Examples

**Vocabulary Generation** (Flash-002):
- Input: ~800 tokens (prompt + context)
- Output: ~400 tokens (10 vocab words)
- Cost: ~$0.00015 per generation

**Writing Evaluation** (Pro-002):
- Input: ~1,500 tokens (essay + rubric)
- Output: ~800 tokens (detailed feedback)
- Cost: ~$0.006 per evaluation

**Daily Usage Estimate** (50K tokens/day):
- Mixed usage (50% Flash, 50% Pro): ~$5-10/month
- Flash only: ~$1-2/month
- Pro only: ~$15-25/month

---

## Implementation Phases

> [!NOTE]
> **Feature-Based Phases**: Each phase implements one complete feature as documented in the sub-documents. All specifications are ready for implementation.

### Phase 1: User Management & Configuration
**Document**: [1-user-management.md](./1-user-management.md)

**Features to Implement**:
- [ ] **Initial API Key Setup**
  - [ ] Onboarding flow with API key input
  - [ ] Client-side validation (format: "AIza", 39 chars)
  - [ ] Server-side validation via Google AI API test request
  - [ ] AES-256 encryption before storage
  - [ ] Default configuration setup
- [ ] **Model Selection Modes**
  - [ ] Flexible mode (system recommendations, user override)
  - [ ] Strict mode (one model for all features)
  - [ ] Mode selection UI in settings
  - [ ] Backend logic to determine model per request
- [ ] **Usage Tracking & History**
  - [ ] Track every AI request (tokens, cost, model, feature)
  - [ ] Usage summary dashboard (cards with metrics)
  - [ ] Usage history table (filterable, paginated)
  - [ ] Per-feature and per-model breakdowns
- [ ] **Alert System**
  - [ ] In-app alert notifications
  - [ ] Alert types: usage thresholds, errors, invalid keys
  - [ ] Alert history and status tracking

**Deliverables**:
- [ ] Users can set up API key securely
- [ ] Users can choose Flexible or Strict model mode
- [ ] All AI features work with usage tracking
- [ ] Users receive alerts for important events

---

### Phase 2: Multiple API Keys Support
**Document**: [2-multiple-api-keys.md](./2-multiple-api-keys.md)

**Features to Implement**:
- [ ] **Adding and Managing Keys**
  - [ ] Add up to 3 API keys with custom labels
  - [ ] Masked key display (first 4 + last 4 chars)
  - [ ] Edit key labels
  - [ ] Delete keys with re-normalization of priorities
  - [ ] Key validation status tracking
- [ ] **Priority Ordering**
  - [ ] Drag-and-drop reordering UI
  - [ ] Priority update API (atomic transactions)
  - [ ] Sequential priority enforcement (1, 2, 3)
- [ ] **Retry Mode Configuration**
  - [ ] "First Only" mode (fast, no failover)
  - [ ] "Retry in Order" mode (reliable, automatic failover)
  - [ ] Latency warning for retry mode
  - [ ] Mode selection UI with pros/cons
- [ ] **Retry Logic Execution**
  - [ ] Backend retry algorithm
  - [ ] Retryable vs non-retryable error handling
  - [ ] Update `lastUsed` timestamp per key
- [ ] **Per-Key Usage Tracking**
  - [ ] Track usage per API key
  - [ ] Display per-key statistics

**Deliverables**:
- [ ] Users can manage up to 3 API keys
- [ ] Priority-based ordering with reordering
- [ ] Automatic failover with retry modes
- [ ] Per-key usage tracking

---

### Phase 3: Usage Limits & Enforcement
**Document**: [3-usage-limits.md](./3-usage-limits.md)

**Features to Implement**:
- [ ] **Limit Configuration**
  - [ ] Enable/disable usage limits (master toggle)
  - [ ] Daily limit configuration (tokens, alert thresholds)
  - [ ] Monthly limit configuration (tokens, alert thresholds)
  - [ ] Configuration validation and persistence
- [ ] **Limit Enforcement & Blocking**
  - [ ] Pre-request limit checking (daily first, then monthly)
  - [ ] Return 429 error when limit exceeded
  - [ ] Blocking UI (banner, disabled features, countdown)
  - [ ] Calculate reset times (UTC-based)
- [ ] **Reset Time Handling**
  - [ ] Daily reset at midnight UTC
  - [ ] Monthly reset on 1st at midnight UTC
  - [ ] Frontend timezone conversion for display
  - [ ] Real-time countdown timer
  - [ ] Auto-unblock when reset time arrives

**Deliverables**:
- [ ] Users can configure daily/monthly limits
- [ ] Limits are enforced before requests
- [ ] Users see clear blocking state with reset time
- [ ] Usage automatically resets at UTC midnight

---

### Phase 4: Future Enhancements (Optional)
**Goal**: Extended capabilities beyond MVP

- [ ] **Additional Providers**
  - [ ] OpenAI provider implementation
  - [ ] Anthropic provider implementation
  - [ ] Provider selection UI
- [ ] **Advanced Features**
  - [ ] Budget allocation (monthly spending cap)
  - [ ] Cost prediction before requests
  - [ ] Usage analytics and trends
  - [ ] Email notifications for alerts
  - [ ] Export usage data (CSV, PDF)
- [ ] **Optimization**
  - [ ] Caching for limit checks (1-min TTL)
  - [ ] Request batching for high-volume users
  - [ ] Admin dashboard for monitoring

---

## Feature Checklist

### Core Features (Phase 1-3)

- [ ] **API Key Management**
  - [ ] Initial setup flow
  - [ ] Add/edit/delete keys
  - [ ] Encryption at rest (AES-256)
  - [ ] Validation with Google AI API
  - [ ] Multiple keys support (up to 3)
  - [ ] Priority ordering
  - [ ] Retry modes

- [ ] **Model Selection**
  - [ ] Flexible mode (recommendations)
  - [ ] Strict mode (one model for all)
  - [ ] Per-request override (Flexible mode)
  - [ ] Model comparison UI

- [ ] **AI Features**
  - [ ] Vocabulary generation
  - [ ] Narrative generation
  - [ ] Code-switching translation
  - [ ] Writing evaluation
  - [ ] Content rewriting
  - [ ] Speaking Simulation (question gen, grading, example response)
  - [ ] Writing Simulation (task gen, grading, sample answer REFINE/CREATE)

- [ ] **Usage Tracking**
  - [ ] Token counting
  - [ ] Cost calculation
  - [ ] Usage history
  - [ ] Per-feature breakdown
  - [ ] Per-model breakdown
  - [ ] Per-key breakdown

- [ ] **Usage Limits**
  - [ ] Daily token limits
  - [ ] Monthly token limits
  - [ ] Limit enforcement (blocking)
  - [ ] UTC-based resets
  - [ ] Timezone-adjusted display

- [ ] **Alert System**
  - [ ] Usage threshold alerts (80%, 90%, 100%)
  - [ ] Limit exceeded alerts
  - [ ] Invalid API key alerts
  - [ ] High cost warnings
  - [ ] Rate limit notifications
  - [ ] In-app notifications
  - [ ] (Optional) Email notifications

- [ ] **Security**
  - [ ] API key encryption
  - [ ] HTTPS-only transmission
  - [ ] No plain-text logging
  - [ ] JWT authentication
  - [ ] Rate limiting
  - [ ] Input validation

---

## Technical Decisions

> [!NOTE]
> **Database Architecture**: See [database-architecture.md](../database-architecture.md) for full details on PostgreSQL + MongoDB strategy.

### Why Google Gemini First?
- **Cost-effective**: Competitive pricing ($0.075-$5 per 1M tokens)
- **Generous quotas**: Good free tier for testing
- **JSON mode**: Native structured output support
- **Safety features**: Built-in content filtering
- **Performance**: Fast response times
- **Growing ecosystem**: Active development by Google

### Why Multiple API Keys?
- **Reliability**: Automatic failover if one key fails
- **Quota management**: Spread usage across multiple quotas
- **Separation**: Personal vs work vs backup keys
- **Cost control**: Different billing accounts

### Why Two Model Modes?
- **Flexibility for power users**: Those who want granular control
- **Simplicity for beginners**: Those who want "set and forget"
- **Cost optimization**: Advanced users can choose cheaper models for simple tasks
- **Quality assurance**: System defaults ensure good results

### Why User-Provided Keys?
- **Zero cost for us**: No budget required for AI infrastructure
- **Scalable**: No limits on number of users
- **Transparent**: Users see exact costs
- **Flexible**: Users can upgrade/downgrade their own quotas

---

## Error Handling Strategy

### Error Categories

**1. User Errors** (4xx):
- Invalid API key → Guide user to check key
- Limit exceeded → Show reset time, suggest increasing limit
- Invalid model selection → Show valid options

**2. Provider Errors** (from Google AI):
- Rate limit (429) → Retry with backoff OR try next key
- Quota exceeded → Try next key OR notify user
- Safety block → Show warning, don't retry
- Invalid request → Show error, don't retry

**3. System Errors** (5xx):
- Network timeout → Retry up to 3 times
- Internal error → Log, alert admins, show generic error to user

### Retry Strategy

**Retryable Errors**:
- `INVALID_API_KEY` → Try next key (if retry mode = retry_in_order)
- `RATE_LIMIT_EXCEEDED` → Try next key OR exponential backoff
- `QUOTA_EXCEEDED` → Try next key
- `NETWORK_ERROR` → Retry with exponential backoff

**Non-Retryable Errors**:
- `INVALID_REQUEST` → Bad prompt/parameters, fail immediately
- `CONTENT_POLICY_VIOLATION` → Safety filter triggered, fail immediately
- `MODEL_NOT_FOUND` → Invalid model ID, fail immediately

---

## Testing Strategy

### Unit Tests
- API key encryption/decryption
- Usage limit calculations
- Cost calculations
- Model selection logic (Flexible vs Strict)
- Retry logic
- Alert generation conditions

### Integration Tests
- End-to-end AI request flow
- Multiple key failover
- Limit enforcement  
- Usage tracking accuracy
- Alert delivery

### Manual Testing
- UI flows (setup, configuration, monitoring)
- Different user scenarios (power user, beginner)
- Error states (invalid key, limit exceeded, etc.)
- Performance under load

---

## Monitoring & Observability

### Metrics to Track

**Usage Metrics**:
- Total AI requests per day
- Requests per feature
- Requests per model
- Average tokens per request
- Total cost per day/month

**Performance Metrics**:
- AI request latency (p50, p95, p99)
- Limit check latency
- Retry frequency
- Success rate

**Error Metrics**:
- Invalid key errors
- Rate limit hits
- Safety blocks
- Network errors  
- Limit exceeded count

**User Metrics**:
- Active users using AI features
- Average cost per user
- Users hitting limits
- Alert frequency per user

---

## Success Criteria

### Phase 1 Success (User Management & Configuration):
- [ ] 80%+ users successfully set up API key on first try
- [ ] Users can choose between Flexible and Strict modes
- [ ] All AI features work with selected model
- [ ] Usage tracking is accurate (±1% token variance)
- [ ] Alerts are delivered within 5 seconds
- [ ] Zero API key leaks or security issues

### Phase 2 Success (Multiple API Keys):
- [ ] Users can add/manage up to 3 keys
- [ ] Priority ordering works with drag-and-drop
- [ ] Retry logic correctly fails over in "Retry in Order" mode
- [ ] Per-key usage tracking is accurate
- [ ] 95%+ request success rate with multi-key failover

### Phase 3 Success (Usage Limits):
- [ ] Limit configuration saves correctly
- [ ] Requests are blocked when limits exceeded
- [ ] Reset times are accurate (UTC midnight)
- [ ] Frontend countdown displays correct time in user's timezone
- [ ] Users feel in control of their spending

### Overall Success:
- [ ] 90%+ AI request success rate
- [ ] Average user cost < $5/month
- [ ] Zero security incidents
- [ ] Users understand and trust the system
- [ ] Documentation matches implementation 100%

---

## Related Documentation

- **[User Management & Configuration](./1-user-management.md)** - Detailed specs for API key setup, model modes, tracking, alerts
- **[Multiple API Keys](./2-multiple-api-keys.md)** - Multi-key management, priority, retry logic
- **[Usage Limits](./3-usage-limits.md)** - Daily/monthly limits, enforcement, reset times
- **[Constants & Enums](./constants-and-enums.md)** - All enum definitions and constants
- **[AI Prompts](./prompts/)** - Prompt templates for each AI feature

---

## Questions & Decisions Log

**Q**: Should we support model selection per request or per user?  
**A**: Both. Flexible mode allows per-request override, Strict mode is per-user global.

**Q**: How many API keys should users be able to add?  
**A**: Max 3. Enough for reliability, not too complex to manage.

**Q**: Should limits be enforced before or after the AI request?  
**A**: Before. Pre-request checking prevents wasted API calls.

**Q**: Should we cache usage counts for limit checks?  
**A**: Yes, for performance. Cache with 1-minute TTL, invalidate on updates.

**Q**: What happens if a user's API key is revoked mid-session?  
**A**: Next request fails, system marks key invalid, alerts user, uses next key if available.
