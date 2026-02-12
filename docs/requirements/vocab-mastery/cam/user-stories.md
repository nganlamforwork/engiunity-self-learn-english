# Vocab Mastery: CAM Session - User Stories & Acceptance Criteria

## Epic 1: Session Initialization & Management

### US-1.1: Auto AI Vocabulary Generation
**As a** language learner  
**I want to** create a vocabulary learning session by selecting a topic, sub-topic, and CEFR level  
**So that** the AI can generate relevant vocabulary words for me to learn

**Acceptance Criteria**:
- [x] User can select from predefined topics (Technology, Business, Daily Life, etc.)
- [x] User can select sub-topics based on chosen topic
- [x] User can select CEFR level (A1-C2)
- [x] User can specify word count (10-20 words)
- [x] System filters out words from previous sessions
- [x] System filters out words already in user's wordbook
- [x] System generates vocabulary list within 10 seconds
- [ ] User receives notification if insufficient unique words available
- [x] Session is created with status "new"

**API Requirements**:
- [x] `POST /api/v1/vocab/sessions` - Create new session
- [x] `GET /api/v1/vocab/topics` - Get available topics
- [x] `GET /api/v1/vocab/topics/{topicId}/subtopics` - Get subtopics

**AI Requirements**:
- AI vocabulary generation based on topic/subtopic/level
- Filtering algorithm for duplicate detection
- Thematic coherence validation

---

### US-1.2: Manual Vocabulary Entry
**As a** language learner  
**I want to** create a session with my own word list  
**So that** I can learn vocabulary from specific sources (articles, books, etc.)

**Acceptance Criteria**:
- [x] User can input 10-20 words manually
- [x] System validates word format (no special characters, proper English)
- [x] System checks for duplicates within the input list
- [x] System checks against user's wordbook
- [x] System notifies user of duplicate words
- [x] User can choose to include or exclude duplicates
- [x] Session skips Phase 1 vocabulary generation
- [x] Session proceeds directly to Phase 2 (narrative generation)

**API Requirements**:
- [x] `POST /api/v1/vocab/sessions/manual` - Create manual session (handled via sourceTag)
- [ ] `POST /api/v1/vocab/validate` - Validate word list

**AI Requirements**:
- None for word list creation
- AI used only for Phase 2 narrative generation

---

### US-1.3: View Active Sessions
**As a** language learner  
**I want to** see all my active learning sessions  
**So that** I can continue learning from where I left off

**Acceptance Criteria**:
- [x] User can view list of all sessions
- [x] Sessions are grouped by status (new, learning, completed)
- [ ] Each session shows: topic, sub-topic, level, progress, last updated
- [x] User can filter by status, topic, level, date range
- [x] User can sort by creation date, last updated, progress
- [x] Pagination supports 20 sessions per page
- [x] Deleted sessions are not shown

**API Requirements**:
- [x] `GET /api/v1/vocab/sessions` - List sessions with filters
- [x] `GET /api/v1/vocab/sessions/{sessionId}` - Get session details

**AI Requirements**: None

---

## Epic 2: Phase 1 - Vocabulary Discovery

### US-2.1: View Vocabulary List
**As a** language learner  
**I want to** see detailed information for each vocabulary word  
**So that** I can understand meaning, usage, and context

**Acceptance Criteria**:
- [x] Each word displays: word, POS, English definition, Vietnamese definition
- [x] Each word shows English example sentence with word in bold
- [x] Each word shows Vietnamese translation of example
- [x] Words are displayed in a clean, readable format
- [ ] User can navigate between words (next/previous)
- [ ] User can see progress indicator (word X of Y)

**API Requirements**:
- [x] `GET /api/v1/vocab/sessions/{sessionId}/vocabulary` - Get vocabulary list

**AI Requirements**: None (data already generated)

---

### US-2.2: Edit Vocabulary Word (Rule of 3)
**As a** language learner  
**I want to** edit individual words, definitions, or examples  
**So that** I can customize the vocabulary list to my preferences

**Acceptance Criteria**:
- [ ] User can click on any word to edit it
- [ ] User can modify: word, definition (en/vi), example (en/vi)
- [ ] Each edit action counts toward 3-action limit
- [ ] System displays remaining actions (e.g., "2 edits remaining")
- [ ] After 3 actions, edit functionality is disabled
- [ ] User receives warning before final action
- [ ] Changes are saved immediately
- [ ] Edit count is tracked in session journey

**API Requirements**:
- `PATCH /api/v1/vocab/sessions/{sessionId}/vocabulary/{wordId}` - Edit word
- `GET /api/v1/vocab/sessions/{sessionId}/edit-status` - Get remaining edits

**AI Requirements**: None

---

### US-2.3: Regenerate Vocabulary List
**As a** language learner  
**I want to** request AI to generate a completely new vocabulary list  
**So that** I can get different words if I'm not satisfied

**Acceptance Criteria**:
- [ ] User can click "Regenerate" button
- [ ] Regeneration counts as 1 action toward 3-action limit
- [ ] System displays confirmation dialog before regenerating
- [ ] AI generates entirely new list with same parameters
- [ ] Previous list is replaced (not saved)
- [ ] Regeneration completes within 10 seconds
- [ ] User sees loading indicator during generation
- [ ] AI usage is tracked and logged

**API Requirements**:
- `POST /api/v1/vocab/sessions/{sessionId}/vocabulary/regenerate` - Regenerate list

**AI Requirements**:
- AI vocabulary generation (same as US-1.1)
- Token usage tracking
- Request ID logging

---

### US-2.4: Lock Vocabulary List
**As a** language learner  
**I want to** confirm my vocabulary list and proceed to next phase  
**So that** I can start learning the words in context

**Acceptance Criteria**:
- [x] User can click "Confirm & Continue" button
- [x] System sets `isLocked = true` on vocabulary list
- [x] No further edits are allowed after locking
- [x] Session phase changes from DISCOVERY to CONTEXTUALIZATION
- [x] Phase 1 status changes to "completed"
- [ ] User is automatically navigated to Phase 2
- [x] Lock action is irreversible

**API Requirements**:
- [x] `POST /api/v1/vocab/sessions/{sessionId}/vocabulary/lock` - Lock list

**AI Requirements**: None

---

## Epic 3: Phase 2 - Contextualization

### US-3.1: View AI-Generated Narrative
**As a** language learner  
**I want to** read a thematic paragraph containing all target words  
**So that** I can see how the words are used in context

**Acceptance Criteria**:
- [x] System generates narrative automatically when Phase 2 starts
- [x] Narrative is 150-250 words long
- [x] All target vocabulary words are included
- [x] Narrative aligns with session topic/sub-topic
- [x] Language complexity matches CEFR level
- [x] English version is displayed first
- [x] Target words are highlighted in the text
- [x] Generation completes within 15 seconds

**API Requirements**:
- [x] `GET /api/v1/vocab/sessions/{sessionId}/narrative` - Get current narrative
- [x] `POST /api/v1/vocab/sessions/{sessionId}/narrative/generate` - Generate narrative

**AI Requirements**:
- Narrative generation with vocabulary integration
- Topic/level-appropriate language
- Token usage tracking

---

### US-3.2: View Mixed Vietnamese Translation
**As a** language learner  
**I want to** see a Vietnamese translation with English keywords preserved  
**So that** I can understand the context while learning new English words

**Acceptance Criteria**:
- [x] Vietnamese translation is displayed below English version
- [x] Target English words are NOT translated (kept in English)
- [x] English words in Vietnamese text are highlighted
- [x] Translation maintains narrative coherence
- [ ] User can toggle between English-only and mixed view
- [ ] Tooltip shows Vietnamese meaning on hover over English words

**API Requirements**:
- Same as US-3.1 (narrative includes both versions)

**AI Requirements**:
- Code-switching translation logic
- Keyword preservation algorithm

---

### US-3.3: Regenerate Narrative
**As a** language learner  
**I want to** request a different narrative with the same vocabulary  
**So that** I can see various contexts and improve retention

**Acceptance Criteria**:
- [ ] User can click "Generate New Version" button
- [ ] System creates new narrative version (doesn't replace old)
- [ ] Each version has unique versionId
- [ ] User can switch between versions
- [ ] Version selector shows version number and creation date
- [ ] Maximum 5 versions per session
- [ ] Each generation is tracked independently for AI usage
- [ ] Generation completes within 15 seconds

**API Requirements**:
- `POST /api/v1/vocab/sessions/{sessionId}/narrative/versions` - Create new version
- `GET /api/v1/vocab/sessions/{sessionId}/narrative/versions` - List versions

**AI Requirements**:
- Multiple narrative generation
- Independent token tracking per version

---

### US-3.4: Proceed to Production Phase
**As a** language learner  
**I want to** move to the writing phase after reading narratives  
**So that** I can practice using the vocabulary actively

**Acceptance Criteria**:
- [x] User can click "Start Writing" button
- [x] Session phase changes to PRODUCTION
- [x] Phase 2 status changes to "completed"
- [ ] User is navigated to Phase 3 interface
- [x] All narrative versions are saved and accessible

**API Requirements**:
- [x] `POST /api/v1/vocab/sessions/{sessionId}/advance-phase` - Move to next phase

**AI Requirements**: None

---

## Epic 4: Phase 3 - Active Production

### US-4.1: Write Practice Paragraph
**As a** language learner  
**I want to** write my own paragraph using the target vocabulary  
**So that** I can practice active recall and production

**Acceptance Criteria**:
- [ ] User sees text editor with word count
- [ ] Minimum 100 words required
- [ ] Target vocabulary list is displayed as reference
- [ ] User can save draft without submitting
- [ ] User can see which words they've used (checklist)
- [ ] Warning if less than 70% of vocabulary is used
- [ ] User can submit for AI evaluation
- [ ] Draft is auto-saved every 30 seconds

**API Requirements**:
- `POST /api/v1/vocab/sessions/{sessionId}/production/draft` - Save draft
- `POST /api/v1/vocab/sessions/{sessionId}/production/submit` - Submit for evaluation

**AI Requirements**: None (evaluation is separate step)

---

### US-4.2: Receive AI Evaluation
**As a** language learner  
**I want to** get detailed feedback on my writing  
**So that** I can understand my mistakes and improve

**Acceptance Criteria**:
- [x] Evaluation is triggered automatically after submission
- [x] User sees overall score (0-100)
- [x] Grammar errors are listed with line numbers
- [x] Logic and coherence feedback is provided
- [x] Vocabulary integration analysis shows correct/incorrect usage
- [x] Each error is clickable to highlight in original text
- [x] Evaluation completes within 20 seconds
- [x] User can view evaluation history for multiple attempts

**API Requirements**:
- [x] `GET /api/v1/vocab/sessions/{sessionId}/production/{attemptId}/evaluation` - Get evaluation

**AI Requirements**:
- Grammar checking
- Logic analysis
- Vocabulary usage validation
- Structured feedback generation
- Token usage tracking

---

### US-4.3: Request AI Rewrite (Optional)
**As a** language learner  
**I want to** see a perfect version of my paragraph  
**So that** I can learn from the corrections and improve my writing

**Acceptance Criteria**:
- [ ] "Get Perfect Rewrite" button appears after evaluation
- [ ] Button shows estimated AI cost before clicking
- [ ] User confirms before AI rewrite is generated
- [ ] Rewrite preserves user's original ideas
- [ ] Rewrite fixes all grammar and logic errors
- [ ] Rewrite uses all vocabulary correctly
- [ ] Side-by-side comparison view (original vs. rewrite)
- [ ] Differences are highlighted
- [ ] Rewrite completes within 20 seconds
- [ ] AI usage is tracked separately from evaluation

**API Requirements**:
- `POST /api/v1/vocab/sessions/{sessionId}/production/{attemptId}/rewrite` - Request rewrite

**AI Requirements**:
- Content rewriting with idea preservation
- Grammar and logic correction
- Vocabulary optimization
- Token usage tracking

---

### US-4.4: Multiple Writing Attempts
**As a** language learner  
**I want to** practice writing multiple times for the same session  
**So that** I can improve my skills through iteration

**Acceptance Criteria**:
- [ ] User can start new attempt after receiving evaluation
- [ ] Each attempt is saved with attemptIndex
- [ ] User can view history of all attempts
- [ ] Comparison view shows improvement over attempts
- [ ] Scores are tracked over time
- [ ] No limit on number of attempts
- [ ] Session remains "learning" status until user marks complete

**API Requirements**:
- `GET /api/v1/vocab/sessions/{sessionId}/production/attempts` - List attempts
- `POST /api/v1/vocab/sessions/{sessionId}/production/new-attempt` - Start new attempt

**AI Requirements**: None (uses same evaluation/rewrite as US-4.2, 4.3)

---

### US-4.5: Complete Session
**As a** language learner  
**I want to** mark my session as completed  
**So that** the vocabulary is synced to my wordbook

**Acceptance Criteria**:
- [x] User can click "Complete Session" button
- [x] System shows summary: words learned, attempts made, scores
- [x] Session status changes to "completed"
- [x] All vocabulary is synced to wordbook
- [x] Sync status is updated with timestamp
- [ ] User receives confirmation notification
- [ ] Completed session moves to "Completed" tab

**API Requirements**:
- [x] `POST /api/v1/vocab/sessions/{sessionId}/complete` - Complete session

**AI Requirements**: None

---

## Epic 5: Wordbook Management

### US-5.1: View Personal Wordbook
**As a** language learner  
**I want to** see all vocabulary I've learned  
**So that** I can review and track my progress

**Acceptance Criteria**:
- [ ] User can view paginated list of all words
- [ ] Each word shows: word, POS, definitions, mastery strength
- [ ] User can filter by: source, mastery level, date added
- [ ] User can search by word or definition
- [ ] User can sort by: alphabetical, mastery, date added
- [ ] Pagination supports 50 words per page
- [ ] Deleted words are not shown

**API Requirements**:
- `GET /api/v1/vocab/wordbook` - List words with filters
- `GET /api/v1/vocab/wordbook/{wordId}` - Get word details

**AI Requirements**: None

---

### US-5.2: Review Vocabulary (Spaced Repetition)
**As a** language learner  
**I want to** review words that are due for practice  
**So that** I can maintain long-term retention

**Acceptance Criteria**:
- [ ] System calculates next review date based on mastery strength
- [ ] User sees count of words due for review
- [ ] User can start review session
- [ ] Review shows word with definition hidden
- [ ] User self-rates recall (Easy, Good, Hard, Again)
- [ ] Mastery strength is updated based on rating
- [ ] Next review date is recalculated
- [ ] Review session tracks progress (X of Y words)

**API Requirements**:
- `GET /api/v1/vocab/wordbook/due-review` - Get words due for review
- `POST /api/v1/vocab/wordbook/{wordId}/review` - Submit review rating

**AI Requirements**: None (uses SM-2 algorithm)

---

### US-5.3: Manual Word Addition
**As a** language learner  
**I want to** manually add words to my wordbook  
**So that** I can include vocabulary from any source

**Acceptance Criteria**:
- [ ] User can click "Add Word" button
- [ ] Form includes: word, POS, English definition, Vietnamese definition
- [ ] System validates word format
- [ ] System checks for duplicates
- [ ] User can add example sentences (optional)
- [ ] Word is added with source type "MANUAL"
- [ ] Initial mastery strength is set to 0
- [ ] Next review date is set to tomorrow

**API Requirements**:
- `POST /api/v1/vocab/wordbook` - Add word manually

**AI Requirements**: None

---

### US-5.4: Delete Word from Wordbook
**As a** language learner  
**I want to** remove words I no longer want to practice  
**So that** I can keep my wordbook relevant

**Acceptance Criteria**:
- [ ] User can click delete icon on any word
- [ ] Confirmation dialog appears
- [ ] Word is soft-deleted (isDeleted = true)
- [ ] Deleted word doesn't appear in wordbook
- [ ] Deleted word doesn't appear in filters for new sessions
- [ ] User can restore deleted words within 30 days
- [ ] Permanent deletion occurs after 30 days (cron job)

**API Requirements**:
- `DELETE /api/v1/vocab/wordbook/{wordId}` - Soft delete word
- `POST /api/v1/vocab/wordbook/{wordId}/restore` - Restore deleted word

**AI Requirements**: None

---

## Epic 6: Administrative & Batch Features

### US-6.1: Batch Upload from CSV
**As a** language learner  
**I want to** upload a CSV file with vocabulary words  
**So that** I can quickly import large word lists

**Acceptance Criteria**:
- [ ] User can upload CSV file (max 500 words)
- [ ] CSV format: word, pos, definition_en, definition_vi, example_en, example_vi
- [ ] System validates CSV format
- [ ] System shows preview of words to be imported
- [ ] User can review and deselect words before import
- [ ] Duplicate detection runs before import
- [ ] Import is processed asynchronously
- [ ] User receives notification when import completes
- [ ] Import errors are logged and shown to user

**API Requirements**:
- `POST /api/v1/vocab/wordbook/import/csv` - Upload CSV
- `GET /api/v1/vocab/wordbook/import/{jobId}/status` - Check import status

**AI Requirements**: None

---

### US-6.2: Export Wordbook to CSV/Anki
**As a** language learner  
**I want to** export my wordbook to CSV or Anki format  
**So that** I can use the vocabulary in other tools

**Acceptance Criteria**:
- [ ] User can select export format (CSV or Anki .apkg)
- [ ] User can filter words to export (by topic, level, date, mastery)
- [ ] Export includes all word data (definitions, examples, mastery stats)
- [ ] Export is generated asynchronously
- [ ] User receives download link when ready
- [ ] Download link expires after 24 hours
- [ ] Export file is deleted after 7 days

**API Requirements**:
- `POST /api/v1/vocab/wordbook/export` - Request export
- `GET /api/v1/vocab/wordbook/export/{jobId}/download` - Download file

**AI Requirements**: None

---

### US-6.3: Batch Sync Sessions to Wordbook
**As a** language learner  
**I want to** sync all completed sessions to my wordbook at once  
**So that** I don't have to sync each session individually

**Acceptance Criteria**:
- [ ] User can click "Sync All Completed Sessions"
- [ ] System finds all completed sessions not yet synced
- [ ] System shows count of sessions and words to sync
- [ ] User confirms before sync starts
- [ ] Sync is processed asynchronously
- [ ] Duplicate words are merged (not duplicated)
- [ ] Session sources are added to existing words
- [ ] User receives notification when sync completes
- [ ] Sync status is updated for all sessions

**API Requirements**:
- `POST /api/v1/vocab/sessions/batch-sync` - Sync all sessions
- `GET /api/v1/vocab/sessions/batch-sync/{jobId}/status` - Check sync status

**AI Requirements**: None

---

## Epic 7: Analytics & Reporting

### US-7.1: View Learning Dashboard
**As a** language learner  
**I want to** see my overall learning statistics  
**So that** I can track my progress and stay motivated

**Acceptance Criteria**:
- [ ] Dashboard shows: total words learned, current streak, words due today
- [ ] Mastery distribution chart (beginner, intermediate, advanced)
- [ ] Learning activity heatmap (last 90 days)
- [ ] Topic coverage breakdown
- [ ] AI usage statistics (tokens used, cost)
- [ ] Session completion rate
- [ ] Average time per phase
- [ ] Dashboard updates in real-time

**API Requirements**:
- `GET /api/v1/vocab/analytics/dashboard` - Get dashboard data

**AI Requirements**: None

---

### US-7.2: View Session Analytics
**As a** language learner  
**I want to** see detailed analytics for individual sessions  
**So that** I can understand my learning patterns

**Acceptance Criteria**:
- [ ] Session detail page shows: time spent per phase, AI usage, attempts
- [ ] Writing improvement chart (scores over attempts)
- [ ] Vocabulary integration rate
- [ ] Most common grammar errors
- [ ] Comparison with other sessions at same level
- [ ] AI regeneration frequency
- [ ] Narrative version comparison

**API Requirements**:
- `GET /api/v1/vocab/sessions/{sessionId}/analytics` - Get session analytics

**AI Requirements**: None

---

## Epic 8: AI Usage & Billing

### US-8.1: View AI Usage History
**As a** language learner  
**I want to** see detailed breakdown of my AI usage  
**So that** I can understand costs and optimize usage

**Acceptance Criteria**:
- [ ] User can view AI usage by: session, date range, action type
- [ ] Each entry shows: timestamp, action type, tokens used, cost
- [ ] Total usage and cost are displayed
- [ ] User can filter by action type (generation, evaluation, rewrite)
- [ ] User can export usage report to CSV
- [ ] Usage is updated in real-time

**API Requirements**:
- `GET /api/v1/vocab/ai-usage` - Get AI usage history
- `GET /api/v1/vocab/ai-usage/summary` - Get usage summary

**AI Requirements**: None (reads from tracking logs)

---

### US-8.2: Set AI Usage Limits
**As a** language learner  
**I want to** set monthly AI usage limits  
**So that** I can control costs

**Acceptance Criteria**:
- [ ] User can set monthly token limit
- [ ] User can set monthly cost limit
- [ ] System warns when 80% of limit is reached
- [ ] System blocks AI requests when limit is exceeded
- [ ] User can increase limit at any time
- [ ] Limit resets on 1st of each month
- [ ] User receives email notification at limit milestones

**API Requirements**:
- `PUT /api/v1/vocab/ai-usage/limits` - Set usage limits
- `GET /api/v1/vocab/ai-usage/limits` - Get current limits

**AI Requirements**: None

---

## Epic 9: Audio & Pronunciation

### US-9.1: Play Word Pronunciation
**As a** language learner  
**I want to** hear the pronunciation of vocabulary words  
**So that** I can learn correct pronunciation

**Acceptance Criteria**:
- [ ] 🔊 Play button appears next to each vocabulary word
- [ ] Clicking play button speaks the word using configured TTS provider
- [ ] Loading indicator shows during TTS initialization
- [ ] Audio uses user's configured voice settings (rate, pitch)
- [ ] If Azure TTS is configured, use it for individual words
- [ ] If Azure TTS fails, automatically fallback to Web Speech API
- [ ] Error message shown if audio not supported in browser
- [ ] User can stop playback by clicking stop button
- [ ] Transliteration (IPA) is displayed below the word

**API Requirements**:
- `POST /api/v1/audio/tts/azure` - Proxy Azure TTS request (if user has Azure configured)

**AI Requirements**: None (TTS only)

---

### US-9.2: Play Example Sentence Audio
**As a** language learner  
**I want to** hear the example sentences spoken  
**So that** I can understand natural pronunciation in context

**Acceptance Criteria**:
- [ ] 🔊 Play button appears next to each English example sentence
- [ ] Clicking play button speaks the entire sentence
- [ ] Audio uses user's configured TTS provider
- [ ] If Azure TTS is configured, use it for sentences
- [ ] Automatic fallback to Web Speech if Azure fails
- [ ] Vietnamese sentences do NOT have audio (not supported)
- [ ] User can pause/resume playback
- [ ] Playback speed respects user's rate setting

**API Requirements**:
- `POST /api/v1/audio/tts/azure` - Proxy Azure TTS request

**AI Requirements**: None (TTS only)

---

### US-9.3: Play Narrative Paragraph Audio
**As a** language learner  
**I want to** hear the English narrative paragraph read aloud  
**So that** I can practice listening comprehension

**Acceptance Criteria**:
- [ ] 🔊 Play button appears above English narrative paragraph
- [ ] Clicking play button reads entire paragraph
- [ ] ONLY Web Speech API is used (Azure NOT supported for paragraphs)
- [ ] User can pause/resume/stop playback
- [ ] Progress indicator shows which part is being read
- [ ] Target vocabulary words are highlighted during playback
- [ ] Vietnamese mixed translation does NOT have audio
- [ ] Playback controls: play, pause, stop, speed adjustment

**API Requirements**: None (client-side Web Speech API only)

**AI Requirements**: None (TTS only)

---

### US-9.4: Configure TTS Provider Settings
**As a** language learner  
**I want to** configure my preferred text-to-speech provider and voice settings  
**So that** I can customize audio quality and voice characteristics

**Acceptance Criteria**:
- [ ] User can access TTS settings in profile page
- [ ] User can choose between "Web Speech API" or "Microsoft Azure TTS"
- [ ] If Azure selected, user can input API key and region
- [ ] User can select voice from available voices (gender, accent)
- [ ] User can adjust speech rate (0.5x - 2.0x)
- [ ] User can adjust pitch (for Web Speech API)
- [ ] User can test settings with sample text
- [ ] Azure API key is encrypted before storage
- [ ] User can toggle auto-play on word display (default: off)
- [ ] Settings are saved to user profile

**API Requirements**:
- `PUT /api/v1/users/profile/audio-settings` - Update TTS settings
- `GET /api/v1/users/profile/audio-settings` - Get current settings
- `POST /api/v1/audio/test` - Test TTS configuration

**AI Requirements**: None

---

### US-9.5: View Audio Usage (Azure TTS)
**As a** language learner using Azure TTS  
**I want to** see my Azure TTS usage statistics  
**So that** I can monitor my free tier limits

**Acceptance Criteria**:
- [ ] User can view Azure TTS character usage (current month)
- [ ] Display shows: characters used, free tier limit (5M), percentage
- [ ] Warning shown at 80% of free tier limit
- [ ] Alert shown at 100% (automatic fallback to Web Speech)
- [ ] Usage resets on 1st of each month
- [ ] Historical usage chart (last 6 months)
- [ ] Breakdown by content type (words, sentences)
- [ ] Option to disable Azure TTS temporarily

**API Requirements**:
- `GET /api/v1/audio/azure-usage` - Get Azure TTS usage stats

**AI Requirements**: None

---

## Summary Statistics

| Epic | User Stories | API Endpoints | AI Integration Points |
|------|--------------|---------------|----------------------|
| **Session Initialization** | 3 | 5 | 1 |
| **Phase 1: Discovery** | 4 | 5 | 1 |
| **Phase 2: Contextualization** | 4 | 4 | 2 |
| **Phase 3: Production** | 5 | 7 | 2 |
| **Wordbook Management** | 4 | 6 | 0 |
| **Admin & Batch** | 3 | 5 | 0 |
| **Analytics** | 2 | 2 | 0 |
| **AI Usage** | 2 | 4 | 0 |
| **Audio & Pronunciation** | 5 | 4 | 0 |
| **TOTAL** | **32** | **42** | **6** |
