# Vocab Mastery: CAM Session - Task Breakdown

## Overview
This document provides a comprehensive task breakdown for implementing the Smart Vocabulary Mastery System. Tasks are organized by component and include detailed information about dependencies, complexity, and requirements.

---

## Task Summary Table

| Task ID | Title | Description | Status | Priority | Complexity | API Required | AI Required | Dependencies | Estimated Hours |
|---------|-------|-------------|--------|----------|------------|--------------|-------------|--------------|-----------------|
| **INFRA-001** | Setup MongoDB Collections | Create and configure all MongoDB collections with indexes | Completed | P0 | Medium | No | No | None | 8 |
| **INFRA-002** | Setup AI Service Integration | Configure OpenAI/Anthropic API client with error handling | Completed | P0 | Medium | No | Yes | None | 6 |
| **INFRA-003** | Setup AI Usage Tracking System | Implement centralized AI billing logs and tracking | Completed | P0 | Medium | Yes | No | INFRA-002 | 8 |
| **INFRA-004** | Setup Async Job Queue | Configure job queue for batch operations (Redis/Bull) | Not Started | P1 | Medium | No | No | None | 6 |
| **INFRA-005** | Setup File Storage | Configure storage for CSV/Anki exports (S3/local) | Not Started | P2 | Low | No | No | None | 4 |
| **AUTH-001** | Session Authorization Middleware | Ensure users can only access their own sessions | Not Started | P0 | Low | Yes | No | None | 4 |
| **SESS-001** | Create Session (Auto AI) | POST /api/v1/vocab/sessions - Auto generation mode | Completed | P0 | High | Yes | Yes | INFRA-001, INFRA-002, AI-001 | 12 |
| **SESS-002** | Create Session (Manual) | POST /api/v1/vocab/sessions/manual - Manual entry mode | Not Started | P0 | Medium | Yes | No | INFRA-001 | 8 |
| **SESS-003** | Get Session Details | GET /api/v1/vocab/sessions/{sessionId} | Completed | P0 | Low | Yes | No | INFRA-001 | 4 |
| **SESS-004** | List Sessions with Filters | POST /api/v1/vocab/sessions/search - Pagination, filtering | Completed | P0 | Medium | Yes | No | INFRA-001 | 6 |
| **SESS-005** | Advance Session Phase | POST /api/v1/vocab/sessions/{sessionId}/{phase}/transition | Completed | P0 | Medium | Yes | No | INFRA-001 | 6 |
| **SESS-006** | Complete Session | POST /api/v1/vocab/sessions/{sessionId}/complete | Completed | P1 | Medium | Yes | No | INFRA-001, WB-001 | 8 |
| **SESS-007** | Archive/Abandon Session | POST /api/v1/vocab/sessions/{sessionId}/archive (TBD) | Not Started | P2 | Low | Yes | No | INFRA-001 | 4 |
| **SESS-008** | Delete Session (Soft) | DELETE /api/v1/vocab/sessions/{sessionId} (TBD) | Not Started | P2 | Low | Yes | No | INFRA-001 | 4 |
| **SESS-009** | Get Topics List | GET /api/v1/vocab/topics | Not Started | P0 | Low | Yes | No | None | 4 |
| **SESS-010** | Get Subtopics List | GET /api/v1/vocab/topics/{topicId}/subtopics | Not Started | P0 | Low | Yes | No | None | 4 |
| **P1-001** | Get Vocabulary List | GET /api/v1/vocab/sessions/{sessionId}/discovery | Completed | P0 | Low | Yes | No | INFRA-001 | 4 |
| **P1-002** | Edit Vocabulary Word | PATCH /api/v1/vocab/sessions/{sessionId}/vocabulary/{wordId} | Not Started | P0 | Medium | Yes | No | INFRA-001 | 6 |
| **P1-003** | Get Edit Status | GET /api/v1/vocab/sessions/{sessionId}/edit-status | Not Started | P0 | Low | Yes | No | INFRA-001 | 3 |
| **P1-004** | Regenerate Vocabulary List | POST /api/v1/vocab/sessions/{sessionId}/discovery/regenerate | Completed | P0 | High | Yes | Yes | INFRA-002, AI-001 | 10 |
| **P1-005** | Lock Vocabulary List | POST /api/v1/vocab/sessions/{sessionId}/discovery/confirm | Completed | P0 | Medium | Yes | No | INFRA-001 | 5 |
| **P1-006** | Implement Rule of 3 Logic | Business logic for 3-action limit enforcement | Completed | P0 | Medium | No | No | P1-002, P1-004 | 6 |
| **P2-001** | Generate Narrative | POST /api/v1/vocab/sessions/{sessionId}/contextualization/regenerate | Completed | P0 | High | Yes | Yes | INFRA-002, AI-002 | 12 |
| **P2-002** | Get Current Narrative | GET /api/v1/vocab/sessions/{sessionId}/contextualization | Completed | P0 | Low | Yes | No | INFRA-001 | 4 |
| **P2-003** | Create Narrative Version | POST /api/v1/vocab/sessions/{sessionId}/narrative/versions | Not Started | P0 | High | Yes | Yes | INFRA-002, AI-002 | 10 |
| **P2-004** | List Narrative Versions | GET /api/v1/vocab/sessions/{sessionId}/narrative/versions | Not Started | P0 | Low | Yes | No | INFRA-001 | 4 |
| **P2-005** | Implement Version Limit | Business logic for max 5 versions per session | Not Started | P1 | Low | No | No | P2-003 | 3 |
| **P3-001** | Save Production Draft | POST /api/v1/vocab/sessions/{sessionId}/production/draft | Completed | P0 | Medium | Yes | No | INFRA-001 | 6 |
| **P3-002** | Submit for Evaluation | POST /api/v1/vocab/sessions/{sessionId}/production/submit | Completed | P0 | High | Yes | Yes | INFRA-002, AI-003 | 12 |
| **P3-003** | Get Evaluation | GET /api/v1/vocab/sessions/{sessionId}/production/history | Completed | P0 | Low | Yes | No | INFRA-001 | 4 |
| **P3-004** | Request AI Rewrite | POST /api/v1/vocab/sessions/{sessionId}/production/{attemptId}/rewrite | Abandoned | P0 | High | Yes | Yes | INFRA-002, AI-004 | 10 |
| **P3-005** | List Production Attempts | GET /api/v1/vocab/sessions/{sessionId}/production/history | Completed | P0 | Low | Yes | No | INFRA-001 | 4 |
| **P3-006** | Start New Attempt | Always available in Production Phase | Completed | P0 | Medium | Yes | No | INFRA-001 | 5 |
| **P3-007** | Auto-save Draft Logic | Implement 30-second auto-save functionality | Completed | P1 | Medium | No | No | P3-001 | 6 |
| **P3-008** | Vocabulary Usage Checker | Highlight used/unused words in real-time | Completed | P1 | Medium | No | No | P3-001 | 8 |
| **WB-001** | Sync Session to Wordbook | Business logic for syncing completed session words | Completed | P0 | High | No | No | INFRA-001 | 10 |
| **WB-002** | List Wordbook Words | GET /api/v1/vocab/wordbook - Pagination, filtering, sorting | Not Started | P0 | Medium | Yes | No | INFRA-001 | 6 |
| **WB-003** | Get Word Details | GET /api/v1/vocab/wordbook/{wordId} | Completed | P0 | Low | Yes | No | INFRA-001 | 3 |
| **WB-004** | Add Word Manually | POST /api/v1/vocab/wordbook | Not Started | P0 | Medium | Yes | No | INFRA-001 | 6 |
| **WB-005** | Delete Word (Soft) | DELETE /api/v1/vocab/wordbook/{wordId} | Not Started | P1 | Low | Yes | No | INFRA-001 | 4 |
| **WB-006** | Restore Deleted Word | POST /api/v1/vocab/wordbook/{wordId}/restore | Not Started | P2 | Low | Yes | No | INFRA-001 | 4 |
| **WB-007** | Get Words Due for Review | GET /api/v1/vocab/wordbook/due-review | Not Started | P1 | Medium | Yes | No | INFRA-001 | 6 |
| **WB-008** | Submit Review Rating | POST /api/v1/vocab/wordbook/{wordId}/review | Not Started | P1 | High | Yes | No | INFRA-001, SR-001 | 10 |
| **WB-009** | Implement Deduplication | Check normalized field for duplicate prevention | Not Started | P0 | Medium | No | No | WB-001, WB-004 | 6 |
| **BATCH-001** | Upload CSV | POST /api/v1/vocab/wordbook/import/csv | Not Started | P2 | High | Yes | No | INFRA-001, INFRA-004 | 12 |
| **BATCH-002** | Get Import Status | GET /api/v1/vocab/wordbook/import/{jobId}/status | Not Started | P2 | Low | Yes | No | INFRA-004 | 4 |
| **BATCH-003** | Export to CSV | POST /api/v1/vocab/wordbook/export (CSV format) | Not Started | P2 | Medium | Yes | No | INFRA-004, INFRA-005 | 10 |
| **BATCH-004** | Export to Anki | POST /api/v1/vocab/wordbook/export (Anki format) | Not Started | P2 | High | Yes | No | INFRA-004, INFRA-005 | 14 |
| **BATCH-005** | Get Export Download Link | GET /api/v1/vocab/wordbook/export/{jobId}/download | Not Started | P2 | Low | Yes | No | INFRA-004 | 4 |
| **BATCH-006** | Batch Sync Sessions | POST /api/v1/vocab/sessions/batch-sync | Not Started | P1 | High | Yes | No | INFRA-004, WB-001 | 12 |
| **BATCH-007** | Get Batch Sync Status | GET /api/v1/vocab/sessions/batch-sync/{jobId}/status | Not Started | P1 | Low | Yes | No | INFRA-004 | 4 |
| **BATCH-008** | CSV Parser & Validator | Implement CSV parsing with validation | Not Started | P2 | Medium | No | No | BATCH-001 | 8 |
| **BATCH-009** | Anki Package Generator | Implement .apkg file generation | Not Started | P2 | High | No | No | BATCH-004 | 12 |
| **ANAL-001** | Get Dashboard Data | GET /api/v1/vocab/analytics/dashboard | Not Started | P1 | Medium | Yes | No | INFRA-001 | 8 |
| **ANAL-002** | Get Session Analytics | GET /api/v1/vocab/analytics/sessions/{sessionId} | Not Started | P1 | Medium | Yes | No | INFRA-001 | 8 |
| **ANAL-003** | Calculate Mastery Distribution | Aggregate query for mastery levels | Not Started | P1 | Medium | No | No | INFRA-001 | 6 |
| **ANAL-004** | Generate Activity Heatmap | Calculate daily activity for last 90 days | Not Started | P1 | Medium | No | No | INFRA-001 | 6 |
| **ANAL-005** | Topic Coverage Analysis | Aggregate sessions by topic/subtopic | Not Started | P1 | Low | No | No | INFRA-001 | 4 |
| **AI-001** | AI Vocabulary Generator | Implement prompt + parsing for vocab generation | Completed | P0 | High | No | Yes | INFRA-002 | 12 |
| **AI-002** | AI Narrative Generator | Implement prompt + parsing for narrative generation | Completed | P0 | High | No | Yes | INFRA-002 | 14 |
| **AI-003** | AI Writing Evaluator | Implement prompt + parsing for evaluation | Completed | P0 | High | No | Yes | INFRA-002 | 16 |
| **AI-004** | AI Content Rewriter | Implement prompt + parsing for rewrite | Completed | P0 | High | No | Yes | INFRA-002 | 12 |
| **AI-005** | AI Code-Switching Translator | Implement mixed Vietnamese translation logic | Completed | P0 | High | No | Yes | INFRA-002 | 14 |
| **AI-006** | AI Response Validator | Validate AI responses match expected schema | Completed | P0 | Medium | No | No | AI-001, AI-002, AI-003, AI-004 | 8 |
| **AI-007** | AI Error Handler | Retry logic, fallback, error logging | Completed | P0 | Medium | No | No | INFRA-002 | 8 |
| **AI-008** | AI Usage Logger | Log all AI requests to tracking system | Completed | P0 | Medium | No | No | INFRA-003 | 6 |
| **AIUSG-001** | Get AI Usage History | GET /api/v1/vocab/ai-usage | Not Started | P1 | Low | Yes | No | INFRA-003 | 4 |
| **AIUSG-002** | Get AI Usage Summary | GET /api/v1/vocab/ai-usage/summary | Not Started | P1 | Medium | Yes | No | INFRA-003 | 6 |
| **AIUSG-003** | Set AI Usage Limits | PUT /api/v1/vocab/ai-usage/limits | Not Started | P1 | Medium | Yes | No | INFRA-001 | 6 |
| **AIUSG-004** | Get AI Usage Limits | GET /api/v1/vocab/ai-usage/limits | Not Started | P1 | Low | Yes | No | INFRA-001 | 3 |
| **AIUSG-005** | Implement Limit Enforcement | Block AI requests when limit exceeded | Not Started | P1 | Medium | No | No | AIUSG-003, AI-008 | 6 |
| **AIUSG-006** | Usage Limit Notifications | Email alerts at 80%, 100% usage | Not Started | P2 | Low | No | No | AIUSG-005 | 4 |
| **SR-001** | Implement SM-2 Algorithm | Spaced repetition calculation logic | Not Started | P1 | High | No | No | None | 10 |
| **SR-002** | Calculate Next Review Date | Update nextReviewAt based on rating | Not Started | P1 | Medium | No | No | SR-001 | 6 |
| **SR-003** | Update Mastery Strength | Adjust strength based on review performance | Not Started | P1 | Medium | No | No | SR-001 | 6 |
| **CRON-001** | Permanent Delete Cron Job | Delete soft-deleted items after 30 days | Not Started | P2 | Low | No | No | INFRA-001 | 4 |
| **CRON-002** | Export Cleanup Cron Job | Delete old export files after 7 days | Not Started | P2 | Low | No | No | INFRA-005 | 4 |
| **CRON-003** | Monthly Limit Reset Cron Job | Reset AI usage limits on 1st of month | Not Started | P2 | Low | No | No | AIUSG-003 | 3 |
| **TEST-001** | Unit Tests - Session Service | Test all session CRUD operations | Not Started | P0 | Medium | No | No | SESS-* | 12 |
| **TEST-002** | Unit Tests - Wordbook Service | Test all wordbook operations | Not Started | P0 | Medium | No | No | WB-* | 12 |
| **TEST-003** | Unit Tests - AI Services | Test AI integration with mocks | Not Started | P0 | High | No | No | AI-* | 16 |
| **TEST-004** | Unit Tests - Spaced Repetition | Test SM-2 algorithm accuracy | Not Started | P1 | Medium | No | No | SR-* | 8 |
| **TEST-005** | Integration Tests - Phase Flow | Test complete Phase 1→2→3 flow | Not Started | P0 | High | No | No | P1-*, P2-*, P3-* | 16 |
| **TEST-006** | Integration Tests - Batch Ops | Test CSV import/export, batch sync | Not Started | P2 | Medium | No | No | BATCH-* | 12 |
| **TEST-007** | E2E Tests - Complete Journey | Full user journey from session creation to completion | Not Started | P0 | High | No | No | All backend tasks | 20 |
| **TEST-008** | Load Tests - Concurrent Sessions | Test system under concurrent user load | Not Started | P1 | Medium | No | No | All backend tasks | 12 |
| **TEST-009** | AI Mock Service | Create mock AI service for testing | Not Started | P0 | Medium | No | No | None | 8 |
| **DOC-001** | API Documentation (OpenAPI) | Generate Swagger/OpenAPI spec | Not Started | P1 | Low | No | No | All API tasks | 8 |
| **DOC-002** | Developer Setup Guide | Document local development setup | Not Started | P1 | Low | No | No | None | 4 |
| **DOC-003** | Deployment Guide | Document production deployment | Not Started | P2 | Low | No | No | None | 6 |
| **FE-001** | Session Creation UI | Form for creating auto/manual sessions | Not Started | P0 | Medium | No | No | SESS-001, SESS-002 | 12 |
| **FE-002** | Session List UI | Display sessions with filters/sorting | Not Started | P0 | Medium | No | No | SESS-004 | 10 |
| **FE-003** | Phase 1 UI - Vocabulary Display | Show vocabulary list with edit capability | Not Started | P0 | High | No | No | P1-001, P1-002 | 16 |
| **FE-004** | Phase 1 UI - Rule of 3 Indicator | Show remaining edits, disable after 3 | Not Started | P0 | Medium | No | No | P1-006 | 8 |
| **FE-005** | Phase 2 UI - Narrative Display | Show English and mixed Vietnamese versions | Not Started | P0 | Medium | No | No | P2-002 | 12 |
| **FE-006** | Phase 2 UI - Version Switcher | Toggle between narrative versions | Not Started | P0 | Medium | No | No | P2-004 | 10 |
| **FE-007** | Phase 3 UI - Text Editor | Rich text editor with word count, auto-save | Completed | P0 | High | No | No | P3-001, P3-007 | 16 |
| **FE-008** | Phase 3 UI - Vocabulary Checklist | Show used/unused words in real-time | Completed | P0 | Medium | No | No | P3-008 | 12 |
| **FE-009** | Phase 3 UI - Evaluation Display | Show score, grammar errors, feedback | Completed | P0 | High | No | No | P3-003 | 14 |
| **FE-010** | Phase 3 UI - Comparison View | Side-by-side original vs. rewrite | Completed | P0 | Medium | No | No | P3-004 | 12 |
| **FE-011** | Wordbook UI - Word List | Display wordbook with filters/search | Not Started | P0 | Medium | No | No | WB-002 | 12 |
| **FE-012** | Wordbook UI - Review Session | Spaced repetition review interface | Not Started | P1 | High | No | No | WB-007, WB-008 | 16 |
| **FE-013** | Analytics Dashboard UI | Charts and statistics display | Not Started | P1 | High | No | No | ANAL-001 | 16 |
| **FE-014** | Batch Operations UI | Upload/export interface | Not Started | P2 | Medium | No | No | BATCH-001, BATCH-003 | 12 |
| **FE-015** | AI Usage Dashboard UI | Display usage history and limits | Not Started | P1 | Medium | No | No | AIUSG-001, AIUSG-002 | 10 |
| **FE-016** | Loading States & Animations | Implement loading indicators for AI operations | Completed | P0 | Low | No | No | All FE tasks | 8 |
| **FE-017** | Error Handling & Toasts | User-friendly error messages | Completed | P0 | Low | No | No | All FE tasks | 6 |
| **FE-018** | Responsive Design | Mobile/tablet optimization | Completed | P1 | Medium | No | No | All FE tasks | 16 |
| **AUDIO-001** | TTS Provider Interface | Create abstract TTS provider interface | Not Started | P0 | Medium | No | No | None | 6 |
| **AUDIO-002** | Web Speech API Provider | Implement Web Speech API provider | Not Started | P0 | Medium | No | No | AUDIO-001 | 8 |
| **AUDIO-003** | Azure TTS Provider | Implement Azure TTS provider with proxy | Not Started | P1 | High | Yes | No | AUDIO-001 | 12 |
| **AUDIO-004** | TTS Provider Factory | Factory pattern for provider selection | Not Started | P0 | Low | No | No | AUDIO-001, AUDIO-002 | 4 |
| **AUDIO-005** | Azure TTS Proxy Endpoint | POST /api/v1/audio/tts/azure - Proxy Azure requests | Not Started | P1 | Medium | Yes | No | AUDIO-003 | 8 |
| **AUDIO-006** | Azure Usage Tracking | Track Azure TTS character usage per user | Not Started | P1 | Medium | No | No | AUDIO-005 | 6 |
| **AUDIO-007** | User Audio Settings API | PUT/GET /api/v1/users/profile/audio-settings | Not Started | P1 | Medium | Yes | No | INFRA-001 | 6 |
| **AUDIO-008** | Azure Usage Stats API | GET /api/v1/audio/azure-usage | Not Started | P1 | Low | Yes | No | AUDIO-006 | 4 |
| **AUDIO-009** | TTS Test Endpoint | POST /api/v1/audio/test - Test TTS configuration | Not Started | P2 | Low | Yes | No | AUDIO-005 | 3 |
| **AUDIO-010** | API Key Encryption | Encrypt/decrypt Azure API keys in user profile | Not Started | P1 | Medium | No | No | AUDIO-007 | 6 |
| **FE-019** | Audio Player Component | Reusable audio player with play/pause/stop controls | Not Started | P0 | Medium | No | No | AUDIO-002 | 10 |
| **FE-020** | Word Audio Button | Play button for individual words | Not Started | P0 | Low | No | No | FE-019, P1-001 | 4 |
| **FE-021** | Sentence Audio Button | Play button for example sentences | Not Started | P0 | Low | No | No | FE-019, P1-001 | 4 |
| **FE-022** | Narrative Audio Player | Audio player for narrative paragraphs with progress | Not Started | P0 | Medium | No | No | FE-019, P2-002 | 8 |
| **FE-023** | TTS Settings UI | User profile page for TTS configuration | Not Started | P1 | High | No | No | AUDIO-007 | 12 |
| **FE-024** | Azure Usage Dashboard | Display Azure TTS usage statistics | Not Started | P1 | Medium | No | No | AUDIO-008 | 8 |
| **FE-025** | Transliteration Display | Show IPA phonetic notation for words | Not Started | P0 | Low | No | No | FE-003 | 3 |
| **TEST-010** | Unit Tests - TTS Providers | Test Web Speech and Azure TTS providers | Not Started | P0 | Medium | No | No | AUDIO-* | 10 |
| **TEST-011** | Integration Tests - Audio Flow | Test audio playback across all phases | Not Started | P1 | Medium | No | No | AUDIO-*, FE-019 | 8 |

---

## Summary Statistics

### By Component

| Component | Task Count | Total Hours | API Tasks | AI Tasks |
|-----------|------------|-------------|-----------|----------|
| **Infrastructure** | 5 | 32 | 1 | 1 |
| **Authentication** | 1 | 4 | 1 | 0 |
| **Session Management** | 10 | 64 | 10 | 1 |
| **Phase 1 (Discovery)** | 6 | 44 | 5 | 1 |
| **Phase 2 (Contextualization)** | 5 | 37 | 4 | 1 |
| **Phase 3 (Production)** | 8 | 65 | 6 | 2 |
| **Wordbook** | 9 | 59 | 7 | 0 |
| **Batch Operations** | 9 | 80 | 5 | 0 |
| **Analytics** | 5 | 32 | 2 | 0 |
| **AI Integration** | 8 | 90 | 0 | 5 |
| **AI Usage & Billing** | 6 | 29 | 4 | 0 |
| **Spaced Repetition** | 3 | 22 | 0 | 0 |
| **Cron Jobs** | 3 | 11 | 0 | 0 |
| **Audio & TTS** | 10 | 63 | 4 | 0 |
| **Testing** | 11 | 134 | 0 | 0 |
| **Documentation** | 3 | 18 | 0 | 0 |
| **Frontend** | 25 | 279 | 0 | 0 |
| **TOTAL** | **127** | **1063** | **49** | **11** |

### By Priority

| Priority | Task Count | Percentage |
|----------|------------|------------|
| **P0** | 68 | 53.5% |
| **P1** | 42 | 33.1% |
| **P2** | 17 | 13.4% |

### By Complexity

| Complexity | Task Count | Avg Hours |
|------------|------------|-----------|
| **Low** | 44 | 4.2 |
| **Medium** | 59 | 7.6 |
| **High** | 24 | 13.0 |

### By Status

| Status | Task Count |
|--------|------------|
| **Not Started** | 93 |
| **In Progress** | 0 |
| **Completed** | 34 |
| **Blocked** | 0 |

---

## Critical Path

The following tasks are on the critical path and must be completed sequentially:

1. **INFRA-001** → Setup MongoDB Collections (8h)
2. **INFRA-002** → Setup AI Service Integration (6h)
3. **INFRA-003** → Setup AI Usage Tracking (8h)
4. **AI-001** → AI Vocabulary Generator (12h)
5. **SESS-001** → Create Session (Auto AI) (12h)
6. **P1-004** → Regenerate Vocabulary List (10h)
7. **AI-002** → AI Narrative Generator (14h)
8. **P2-001** → Generate Narrative (12h)
9. **AI-003** → AI Writing Evaluator (16h)
10. **P3-002** → Submit for Evaluation (12h)
11. **AI-004** → AI Content Rewriter (12h)
12. **P3-004** → Request AI Rewrite (10h)
13. **WB-001** → Sync Session to Wordbook (10h)
14. **SESS-006** → Complete Session (8h)
15. **TEST-007** → E2E Tests (20h)

**Critical Path Total**: ~158 hours (~4 weeks for 1 developer)

---

## Implementation Phases

### Phase 1: Foundation (Weeks 1-2)
**Goal**: Setup infrastructure and core session management

**Tasks**:
- INFRA-001 to INFRA-005
- AUTH-001
- SESS-001 to SESS-010
- AI-001, AI-002, AI-006, AI-007, AI-008
- TEST-009

**Deliverable**: Can create sessions and generate vocabulary

---

### Phase 2: Learning Flow (Weeks 3-5)
**Goal**: Implement all three learning phases

**Tasks**:
- P1-001 to P1-006
- P2-001 to P2-005
- P3-001 to P3-008
- AI-003, AI-004, AI-005
- TEST-001, TEST-003, TEST-005

**Deliverable**: Complete learning journey from discovery to production

---

### Phase 3: Wordbook & Retention (Week 6)
**Goal**: Implement wordbook and spaced repetition

**Tasks**:
- WB-001 to WB-009
- SR-001 to SR-003
- TEST-002, TEST-004

**Deliverable**: Personal vocabulary management with spaced repetition

---

### Phase 4: Batch & Analytics (Week 7)
**Goal**: Add batch operations and analytics

**Tasks**:
- INFRA-004, INFRA-005
- BATCH-001 to BATCH-009
- ANAL-001 to ANAL-005
- TEST-006

**Deliverable**: Import/export, analytics dashboard

---

### Phase 5: AI Usage & Admin (Week 8)
**Goal**: AI usage tracking and administrative features

**Tasks**:
- AIUSG-001 to AIUSG-006
- CRON-001 to CRON-003
- DOC-001 to DOC-003

**Deliverable**: Complete backend with monitoring

---

### Phase 6: Frontend (Weeks 9-12)
**Goal**: Build complete user interface

**Tasks**:
- FE-001 to FE-018
- TEST-007, TEST-008

**Deliverable**: Full-stack application ready for production

---

## Risk Assessment

### High-Risk Tasks

| Task ID | Risk | Mitigation |
|---------|------|------------|
| **AI-002** | AI narrative quality inconsistent | Implement multiple prompt templates, A/B testing |
| **AI-003** | AI evaluation accuracy varies | Create evaluation rubric, validate against human feedback |
| **AI-005** | Code-switching translation errors | Build comprehensive test cases, manual QA |
| **BATCH-009** | Anki package format complexity | Use existing libraries (genanki), extensive testing |
| **TEST-007** | E2E tests flaky with AI | Use AI mocks for deterministic testing |
| **FE-007** | Rich text editor performance | Use proven libraries (Quill, TipTap), optimize rendering |

### Dependencies on External Services

| Service | Tasks Affected | Fallback Plan |
|---------|----------------|---------------|
| **OpenAI/Anthropic API** | All AI-* tasks | Implement retry logic, queue system, multiple provider support |
| **MongoDB** | All INFRA, data tasks | Use transactions, implement backup strategy |
| **Redis (Job Queue)** | All BATCH tasks | Implement in-memory queue fallback |
| **S3/Storage** | BATCH-003, BATCH-004 | Use local filesystem for development |

---

## Notes

### Development Guidelines

1. **Timestamp Format**: All timestamps MUST use Epoch Milliseconds
2. **AI Tracking**: Every AI call MUST be logged in `aiUsageHistory`
3. **State Machine**: Maintain session state integrity across all operations
4. **Error Handling**: Implement comprehensive error handling for all AI operations
5. **Testing**: Write tests before implementation (TDD approach)
6. **Documentation**: Update API docs with each endpoint implementation

### Performance Considerations

- **Database Indexes**: Create indexes before load testing
- **AI Caching**: Consider caching AI responses for identical inputs
- **Pagination**: Implement cursor-based pagination for large datasets
- **Async Processing**: Use job queues for all batch operations
- **Rate Limiting**: Implement rate limiting on AI-heavy endpoints

### Security Considerations

- **Authorization**: Verify user ownership on all session/wordbook operations
- **Input Validation**: Sanitize all user inputs before AI processing
- **File Upload**: Validate CSV format and size limits
- **API Keys**: Secure storage of AI service API keys
- **Data Privacy**: Ensure user data isolation in multi-tenant setup
### Session Status Mappings

The system uses the following lifecycle statuses for sessions:
- **Not Started**: Maps to `SessionStatus.NEW`. Initial state before any learning actions.
- **Partial / In Progress**: Maps to `SessionStatus.LEARNING`. Set once user completes Discovery.
- **Completed**: Maps to `SessionStatus.COMPLETED`. Set via `/complete` endpoint.
- **Abandoned**: Maps to `SessionStatus.ARCHIVED` or `SessionStatus.DELETED`. Sessions that were never finished but are no longer active.

### API Endpoint Notes
- Filter/Search: `POST /api/v1/vocab/sessions/search` (supports complex criteria).
- Discovery Data: `GET /api/v1/vocab/sessions/{id}/discovery`.
- Contextualization Data: `GET /api/v1/vocab/sessions/{id}/contextualization`.
- Production Data: `GET /api/v1/vocab/sessions/{id}/production`.
- Evaluation History: `GET /api/v1/vocab/sessions/{id}/production/history`.
