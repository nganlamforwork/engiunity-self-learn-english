# Vocab Mastery CAM Session - Documentation Summary

## 📋 Overview

This documentation package specifies the **Vocab Mastery CAM Session** feature, which implements the **Contextual & Active Mastery (CAM)** methodology. This is the primary learning mode focused on taking vocabulary from recognition to production.

---

## 📚 Documentation Files

### 1. [CAM Session Specification](./cam/cam-session-spec.md)
**Comprehensive technical and functional requirements for CAM sessions**

**Contents**:
- CAM methodology (Contextual, Active, Memorable)
- Detailed functional requirements for all 3 phases
- MongoDB schema design for sessions and production history
- AI integration specifications for CAM logic
- Audio (TTS) support architecture

---

### 2. [CAM User Stories](./cam/user-stories.md)
**User stories and acceptance criteria for the CAM flow.**

---

### 3. [CAM Task Breakdown](./cam/task-breakdown.md)
**Detailed implementation tasks for CAM implementation.**

**Key Highlights**:
- 3-phase learning journey (Discovery → Contextualization → Production)
- Rule of 3 editing system
- Code-switching translation for contextual learning
- Spaced repetition with SM-2 algorithm
- Comprehensive AI usage tracking

---

### 2. [User Stories & Acceptance Criteria](./04-vocab-mastery-user-stories.md)
**27 user stories organized into 8 epics**

**Epics**:
1. **Session Initialization** (3 stories) - Auto AI generation, manual entry, session management
2. **Phase 1: Discovery** (4 stories) - Vocabulary display, editing, regeneration, locking
3. **Phase 2: Contextualization** (4 stories) - Narrative generation, code-switching, multi-versioning
4. **Phase 3: Production** (5 stories) - Writing, AI evaluation, rewrite, multiple attempts
5. **Wordbook Management** (4 stories) - Personal vocabulary, spaced repetition, CRUD
6. **Admin & Batch** (3 stories) - CSV/Anki import/export, batch sync
7. **Analytics** (2 stories) - Dashboard, session analytics
8. **AI Usage** (2 stories) - Usage tracking, limits

**Each story includes**:
- User story format (As a... I want... So that...)
- Detailed acceptance criteria
- Required API endpoints
- AI integration requirements

---

### 3. [Task Breakdown](./04-vocab-mastery-task-breakdown.md)
**108 detailed implementation tasks**

**Task Categories**:
- Infrastructure (5 tasks, 32 hours)
- Session Management (10 tasks, 64 hours)
- Phase 1-3 Implementation (19 tasks, 146 hours)
- Wordbook & Spaced Repetition (12 tasks, 81 hours)
- Batch Operations (9 tasks, 80 hours)
- AI Integration (8 tasks, 90 hours)
- Analytics & Reporting (5 tasks, 32 hours)
- Testing (9 tasks, 116 hours)
- Frontend (18 tasks, 212 hours)
- Documentation (3 tasks, 18 hours)

**Each task includes**:
- Unique task ID
- Title and description
- Status, priority, complexity
- API/AI requirements
- Dependencies
- Estimated hours

---

## 📊 Project Statistics

### Scope Summary

| Metric | Count | Details |
|--------|-------|---------|
| **User Stories** | 27 | Across 8 epics |
| **API Endpoints** | 38 | RESTful APIs |
| **AI Integration Points** | 6 | Vocabulary gen, narrative gen, evaluation, rewrite, translation, tracking |
| **Database Collections** | 3 | Sessions, production history, wordbook |
| **Implementation Tasks** | 108 | Detailed breakdown |
| **Total Estimated Hours** | 915 | ~23 weeks (1 dev) or ~6 weeks (4 devs) |
| **Critical Path** | 158 hours | ~4 weeks minimum |

### Task Distribution

**By Priority**:
- P0 (Critical): 58 tasks (53.7%)
- P1 (High): 31 tasks (28.7%)
- P2 (Medium): 19 tasks (17.6%)

**By Complexity**:
- Low: 35 tasks (avg 4.1 hours)
- Medium: 50 tasks (avg 7.8 hours)
- High: 23 tasks (avg 13.2 hours)

**By Component**:
- Backend: 73 tasks (603 hours)
- Frontend: 18 tasks (212 hours)
- Testing: 9 tasks (116 hours)
- Infrastructure: 8 tasks (84 hours)

---

## 🎯 Key Features

### Learning Methodology: CAM (Contextual & Active Mastery)

**Phase 1: Discovery (Input)**
- Dual-language definitions (English-English + Vietnamese)
- Contextual usage examples
- "Rule of 3" editing system (max 3 actions)
- AI-powered vocabulary generation

**Phase 2: Contextualization (Contextual Input)**
- AI-generated thematic narratives
- Code-switching translation (Vietnamese with English keywords)
- Multi-version support (up to 5 versions)
- Topic-aligned storytelling

**Phase 3: Active Production (Output)**
- User writing with AI coaching
- Comprehensive evaluation (grammar, logic, vocabulary)
- Optional AI rewrite for perfect examples
- Multiple attempt tracking

### Advanced Features

**Spaced Repetition**
- SM-2 algorithm implementation
- Automatic review scheduling
- Mastery strength tracking
- Personalized review intervals

**AI Integration**
- Granular usage tracking (per request)
- Cost auditing and limits
- Multiple AI providers support
- Retry logic and error handling

**Batch Operations**
- CSV import/export
- Anki deck generation (.apkg)
- Batch session synchronization
- Async processing with job queue

**Analytics**
- Learning dashboard
- Session analytics
- Mastery distribution
- Activity heatmap
- Topic coverage analysis

---

## 🏗️ Technical Architecture

### Database Schema (MongoDB)

**Collections**:
1. **vocab_mastery_sessions** - Core session data
   - Configuration (topic, level, word count)
   - Journey tracking (phases, states)
   - Content (vocabulary list, narratives)
   - Sync status

2. **vocab_production_history** - Writing attempts
   - User drafts
   - AI evaluations
   - AI corrections
   - Attempt tracking

3. **vocab_wordbook** - Personal vocabulary
   - Lexical data
   - Source tracking
   - Mastery statistics
   - Spaced repetition data

**All timestamps**: Epoch Milliseconds (Long)

### API Structure

**Endpoints** (38 total):
- `/api/v1/vocab/sessions/*` - Session management (10)
- `/api/v1/vocab/sessions/{id}/vocabulary/*` - Phase 1 (5)
- `/api/v1/vocab/sessions/{id}/narrative/*` - Phase 2 (4)
- `/api/v1/vocab/sessions/{id}/production/*` - Phase 3 (7)
- `/api/v1/vocab/wordbook/*` - Wordbook CRUD (7)
- `/api/v1/vocab/analytics/*` - Analytics (2)
- `/api/v1/vocab/ai-usage/*` - AI tracking (4)

### AI Integration

**AI Services**:
1. **Vocabulary Generator** - Topic-based word list generation
2. **Narrative Generator** - Thematic paragraph creation
3. **Code-Switching Translator** - Mixed Vietnamese translation
4. **Writing Evaluator** - Grammar, logic, vocabulary analysis
5. **Content Rewriter** - Perfect rewrite generation

**Tracking**:
- Every AI call logged with `aiRequestId`
- Token usage tracked per request
- Centralized billing logs
- User-level usage reports

---

## 🚀 Implementation Roadmap

### Phase 1: Foundation (Weeks 1-2)
- Setup MongoDB collections
- Configure AI service integration
- Implement session management
- Build AI vocabulary generator

**Deliverable**: Can create sessions and generate vocabulary

### Phase 2: Learning Flow (Weeks 3-5)
- Implement Phase 1 (Discovery)
- Implement Phase 2 (Contextualization)
- Implement Phase 3 (Production)
- Build all AI services

**Deliverable**: Complete learning journey

### Phase 3: Wordbook & Retention (Week 6)
- Build wordbook CRUD
- Implement spaced repetition (SM-2)
- Session-to-wordbook sync

**Deliverable**: Personal vocabulary management

### Phase 4: Batch & Analytics (Week 7)
- CSV/Anki import/export
- Analytics dashboard
- Batch synchronization

**Deliverable**: Admin features and insights

### Phase 5: AI Usage & Admin (Week 8)
- AI usage tracking UI
- Usage limits and alerts
- Cron jobs (cleanup, reset)

**Deliverable**: Complete backend

### Phase 6: Frontend (Weeks 9-12)
- Build all UI components
- Responsive design
- E2E testing

**Deliverable**: Production-ready application

---

## ⚠️ Critical Considerations

### Development Guidelines

1. **Timestamp Format**: MUST use Epoch Milliseconds (Long/Number)
2. **AI Tracking**: Every AI call MUST be logged independently
3. **State Machine**: Maintain session state integrity
4. **Locking Mechanism**: Vocabulary list locked after Phase 1
5. **Code-Switching**: English keywords MUST NOT be translated

### High-Risk Areas

| Risk | Mitigation |
|------|------------|
| AI narrative quality inconsistent | Multiple prompt templates, A/B testing |
| AI evaluation accuracy varies | Validation against human feedback |
| Code-switching translation errors | Comprehensive test cases, manual QA |
| Anki package format complexity | Use existing libraries (genanki) |
| E2E tests flaky with AI | Use AI mocks for deterministic testing |

### Performance Optimization

- Database indexes on all query fields
- Cursor-based pagination for large datasets
- Async processing for batch operations
- AI response caching for identical inputs
- Rate limiting on AI-heavy endpoints

### Security Requirements

- User authorization on all endpoints
- Input sanitization before AI processing
- CSV validation and size limits
- Secure API key storage
- Data isolation in multi-tenant setup

---

## 📖 How to Use This Documentation

### For Product Managers
1. Review [User Stories](./04-vocab-mastery-user-stories.md) for feature understanding
2. Check [Requirements](./04-vocab-mastery.md) for detailed specifications
3. Use [Task Breakdown](./04-vocab-mastery-task-breakdown.md) for project planning

### For Developers
1. Start with [Requirements](./04-vocab-mastery.md) for technical architecture
2. Reference [Task Breakdown](./04-vocab-mastery-task-breakdown.md) for implementation order
3. Use [User Stories](./04-vocab-mastery-user-stories.md) for acceptance criteria

### For QA Engineers
1. Use [User Stories](./04-vocab-mastery-user-stories.md) for test case creation
2. Reference [Requirements](./04-vocab-mastery.md) for edge cases
3. Follow [Task Breakdown](./04-vocab-mastery-task-breakdown.md) testing tasks

### For Stakeholders
1. Review this summary for project overview
2. Check statistics for scope understanding
3. Review roadmap for timeline expectations

---

## 🔗 Quick Links

- [Requirements Specification](./04-vocab-mastery.md)
- [User Stories & Acceptance Criteria](./04-vocab-mastery-user-stories.md)
- [Task Breakdown](./04-vocab-mastery-task-breakdown.md)
- [Project Documentation](../PROJECT_DOCUMENTATION.md)

---

## 📝 Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-01-30 | Initial comprehensive documentation |

---

**Total Documentation**: 3 files, ~15,000 lines, covering all aspects of the Smart Vocabulary Mastery System from requirements to implementation tasks.
