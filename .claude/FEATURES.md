# Feature Specifications

## 1. Vocabulary Mastery — CAM Method

The CAM (Contextualization, Acquisition, Mastery) method is the core learning loop.

### Phase 1: Discovery
- User inputs a topic or uploads a word list
- AI suggests vocabulary candidates with CEFR levels
- User curates the final list (add/remove words)
- User confirms → list is locked for phases 2 and 3

### Phase 2: Contextualization
- AI generates a rich narrative (short story or passage) embedding all target words
- Each word enriched with: definition, synonyms, antonyms, pronunciation, part-of-speech, CEFR level
- Multiple narrative versions available; user can regenerate
- User studies the narrative before proceeding

### Phase 3: Production
- User writes original sentences using each target word
- AI evaluates each sentence: grammar, naturalness, collocation accuracy
- Detailed per-sentence feedback with score
- Draft save supported
- Production history tracked per session

### Completion
- User completes session → `POST /complete`
- Mastered words synced to wordbook → `POST /sync-wordbook`

### Wordbook
- Personal vocabulary database across all sessions
- Search, filter by CEFR, date, source session
- Edit definitions and notes
- Batch delete

---

## 2. IELTS Speaking Simulation

### Session Structure
- **Part 1**: 4-6 general questions about familiar topics
- **Part 2**: Cue card → 1 minute to prepare, 2 minutes to speak (written response)
- **Part 3**: 4-6 abstract discussion questions building on Part 2 topic

### AI Capabilities
- Generate contextually appropriate questions for each part
- Evaluate responses against IELTS criteria:
  - Fluency & Coherence
  - Lexical Resource
  - Grammatical Range & Accuracy
  - Pronunciation (inferred from text)
- Generate band scores (0–9 scale) per criterion
- Generate model answers for reference

### Session Management
- Search by topic, status, date
- Review past sessions with full feedback
- Soft-delete sessions

---

## 3. IELTS Writing Assistant

### Task Types
| Type | Subtypes |
|------|----------|
| Task 1 | Bar chart, Line graph, Pie chart, Table, Map, Process diagram, Mixed |
| Task 2 | Opinion essay, Discussion essay, Problem-solution, Advantages-disadvantages |

### Task Sources
- **SYSTEM**: Admin-created, visible to all users
- **USER**: Self-created tasks
- **AI**: Auto-generated tasks

### Writing Modes
- **Standard Mode**: Clean editor without AI interruption — focus on authentic practice
- **AI-Assisted Mode**: Real-time suggestions as you write

### Grading Criteria (IELTS Band Score 0–9)
- Task Achievement / Task Response
- Coherence & Cohesion
- Lexical Resource
- Grammatical Range & Accuracy

### Additional Features
- Sample answer generation at specified band levels
- Image upload for Task 1 illustrations (Cloudflare R2 / Bunny CDN)
- Word count tracking
- Timer support
- PDF export of attempts

---

## 4. AI Integration — BYOK Architecture

### Key Concept
Users bring their own API keys — the platform never provides shared AI quota.

### Supported Providers
| Provider | Models | Status |
|----------|--------|--------|
| Google Gemini | gemini-1.5-flash, gemini-1.5-pro | Active |
| OpenAI | gpt-4o, gpt-4o-mini | Planned |
| Anthropic Claude | claude-3-5-sonnet | Planned |

### Key Management
- Store up to multiple keys per user
- Keys encrypted with AES-256 before storage
- Keys masked on retrieval (only last 4 chars shown)
- Per-key labels for organization

### Usage Analytics
- Token consumption per feature, per model
- Estimated USD cost per request
- Aggregated dashboards by feature / time period
- Drill-down to individual request logs

### Model Suggestion
- `GET /ai/suggestion/model?feature=VOCAB` returns recommended model for each feature
- Helps users choose appropriate model tier (flash vs. pro) based on task complexity

---

## 5. Authentication & User Management

### Auth Methods
| Method | Flow |
|--------|------|
| Email/Password | Signup → Login → JWT |
| Google OAuth2 | Redirect → Callback → JWT |

### Token Strategy
| Token | Lifetime | Storage |
|-------|---------|---------|
| Access Token | 30 minutes | Memory / Authorization header |
| Refresh Token | 7 days | HttpOnly cookie or localStorage |

### Password Reset Flow
1. User submits email → `POST /auth/forgot-password`
2. System sends email with time-limited reset link
3. User clicks link → frontend sends token + new password to `POST /auth/reset-password`
4. Token is invalidated after use

### Roles
| Role | Capabilities |
|------|-------------|
| USER | All learning features, own data management |
| ADMIN | + System writing task management, user listing |
| SUPERADMIN | + Full admin access |

### Soft-Delete
- Users are soft-deleted (`deletedAt` set) — never hard-deleted
- All queries filter `WHERE deletedAt IS NULL`

---

## 6. File Storage

### Providers
| Provider | Config Value | Notes |
|----------|-------------|-------|
| Cloudflare R2 | `cloudflare-r2` | S3-compatible, default |
| Bunny CDN | `bunny-cdn` | Alternative CDN |

### Switching Providers
Set `app.storage.provider` in `application.yaml` (or env var) — no code change needed.

### Upload Flow
1. Client sends multipart form to `POST /upload/image`
2. `ImageStorageService` delegates to configured provider
3. Returns public CDN URL
4. URL stored on relevant MongoDB document

---

## 7. Progress & History

- Writing attempts history per task
- Speaking session history with scores
- Vocabulary session archive
- Wordbook growth over time
- AI usage and cost tracking per feature
