# Vocab Mastery: CAM Session - Requirements Specification

> [!IMPORTANT]
> This document specifies the **CAM Session** (Contextual, Active, Memorable), a specialized AI-powered vocabulary learning mode. It implements cognitive science principles including Dual Coding, Contextual Encoding, Comprehensible Input, and Retrieval Practice to move vocabulary from recognition to long-term active mastery.

## Table of Contents
1. [Overview](#overview)
2. [Learning Methodology](#learning-methodology)
3. [Functional Requirements](#functional-requirements)
4. [Technical Architecture](#technical-architecture)
5. [AI Integration](#ai-integration)
6. [Administrative Features](#administrative-features)

---

## 1. Overview

### 1.1 Purpose
The Smart Vocabulary Mastery System is designed to move vocabulary learning from short-term recognition to long-term active mastery through three cognitive phases:
- **Discovery Phase**: Comprehensive exposure to word properties
- **Contextualization Phase**: Understanding words in thematic narratives
- **Active Production Phase**: Personal synthesis with AI coaching

### 1.2 Key Principles
- **Dual Coding**: Visual and verbal information processing
- **Contextual Encoding**: Learning words within meaningful contexts
- **Comprehensible Input**: Code-switching between Vietnamese and English
- **Retrieval Practice**: Active recall and production
- **Spaced Repetition**: Optimized review scheduling

---

## 2. Learning Methodology: Contextual & Active Mastery (CAM)

### 2.1 Phase 1: Discovery (Input)
**Objective**: Expose learners to semantic and syntactic properties of target vocabulary.

**Components**:
- English-to-English definitions (deep semantic understanding)
- Vietnamese equivalents (quick reference)
- Contextual usage examples (syntactic patterns)
- Dual-language sentence examples

### 2.2 Phase 2: Contextualization (Contextual Input)
**Objective**: Comprehend words within thematic narratives and optional bilingual support.

**Components**:
- **Primary Narrative**: Full AI-generated English paragraph (150-250 words)
- **Optional Code-switching**: Mixed Vietnamese translation with English keywords preserved for better comprehension
- **Multi-versioning**: Ability to generate different story styles/tones
- **Topic Alignment**: Content specifically tailored to the session topic

### 2.3 Phase 3: Active Production (Output)
**Objective**: Personal synthesis with AI-powered feedback.

**Components**:
- User-generated content using target vocabulary
- AI evaluation (grammar, logic, vocabulary integration)
- Optional AI rewrite for perfect examples
- Iterative improvement cycle

---

## 3. Functional Requirements

### 3.1 Session Initialization

#### 3.1.1 Session Modes

**Mode A: Auto AI Generation**
- **Input Parameters**:
  - Topic (e.g., "Technology", "Business", "Daily Life")
  - Sub-topic (e.g., "Smartphones", "Marketing", "Shopping")
  - CEFR Level (A1, A2, B1, B2, C1, C2)
  - Word Count (10-20 words)

- **AI Behavior**:
  - Generate vocabulary list based on topic/sub-topic/level
  - Filter against `previous_sessions` (avoid repetition)
  - Filter against `vocab_wordbook` (avoid mastered words)
  - Ensure thematic coherence

**Mode B: Manual Entry**
- **Input**: User-provided word list (from articles, books, etc.)
- **AI Behavior**:
  - Skip vocabulary generation
  - Proceed directly to Phase 2 (narrative generation)
  - Validate word list against wordbook

#### 3.1.2 Conflict Resolution
- **Duplicate Detection**: Check against existing sessions and wordbook
- **Filtering Logic**: Remove already mastered or recently practiced words
- **User Notification**: Inform user of filtered words

---

### 3.2 Phase 1: Vocabulary Discovery (Step 1)

#### 3.2.1 Content Delivery

For each word in the session, provide:

| Component | Description | Example |
|-----------|-------------|---------|
| **Word & POS** | Target word + Part of Speech | "innovative" (Adjective) |
| **Transliteration** | Phonetic pronunciation (IPA) | /ˈɪnəveɪtɪv/ |
| **English Definition** | Detailed Eng-Eng explanation | "Introducing new ideas; original and creative in thinking" |
| **Vietnamese Definition** | Concise Vietnamese meaning | "Sáng tạo, đổi mới" |
| **English Example** | Sentence with word in **bold** | "Apple is known for its **innovative** products." |
| **Vietnamese Translation** | Full sentence translation | "Apple nổi tiếng với các sản phẩm **innovative** của mình." |
| **Audio Support** | Text-to-Speech for word and example | 🔊 Play button (English only) |

#### 3.2.2 Word List Refinement: "Rule of 3"

> [!WARNING]
> Users have a **maximum of 3 actions** to finalize the vocabulary list. Every action counts toward this limit.

**Available Actions**:
1. **AI Regeneration**: Generate entirely new list (counts as 1 action)
2. **Manual Edit**: Click to edit word/definition/example (counts as 1 action per edit)
3. **Confirm**: Lock the list and proceed

**Tracking**:
- `editCount` field in `journey.phaseStates.discovery`
- System enforces 3-action maximum
- After 3 actions, list auto-locks

**Locking Mechanism**:
- Once confirmed or moved to Phase 2: `content.vocabularyList.isLocked = true`
- **No further edits allowed**
- Ensures data integrity for subsequent phases

---

### 3.3 Phase 2: Contextualization (Step 2)

#### 3.3.1 Narrative Generation

**AI Task**: Generate a thematic paragraph (150-250 words) that:
- Incorporates **all** target vocabulary words naturally
- Aligns with session topic/sub-topic
- Maintains narrative coherence
- Uses appropriate CEFR-level language

**Example Topic**: "Technology - Smartphones"
```
The smartphone industry has become incredibly innovative in recent years. 
Companies compete to release devices with cutting-edge features...
```

#### 3.3.2 Mixed Translation (Code-Switching)

> [!IMPORTANT]
> **Critical Logic**: Target English words MUST NOT be translated in the Vietnamese version.

**Vietnamese Translation Example**:
```
Ngành công nghiệp smartphone đã trở nên cực kỳ innovative trong những năm gần đây.
Các công ty cạnh tranh để release các thiết bị với cutting-edge features...
```

**Purpose**: 
- Learners bridge gaps between known Vietnamese and new English terms
- Comprehensible Input principle in action
- Natural language acquisition process

#### 3.3.3 Multi-Versioning

**Regeneration Feature**:
- Users can request AI to regenerate narrative
- Each version stored independently with unique `versionId`
- Separate `aiUsageHistory` per version
- Users can compare different narrative styles

**Use Cases**:
- Change story tone (formal → casual)
- Different context (work → daily life)
- Variety for better retention

---

### 3.4 Phase 3: Active Production (Step 3)

#### 3.4.1 User Writing Task

**Requirements**:
- Write paragraph/story using target keywords
- Minimum word count: 100 words
- Must incorporate at least 70% of target vocabulary
- Can maintain session theme or create new context

#### 3.4.2 Step 3.1: Mandatory AI Evaluation

**AI Assessment Criteria**:

| Criterion | Weight | Description |
|-----------|--------|-------------|
| **Grammar** | 30% | Syntax errors, tense consistency, article usage |
| **Logic & Coherence** | 30% | Sentence flow, idea progression, narrative structure |
| **Vocabulary Integration** | 40% | Correct usage, contextual appropriateness, natural incorporation |

**Output Format**:
```json
{
  "score": 85,
  "overallFeedback": "Good narrative flow. Consider adding transition between paragraphs 2 and 3.",
  "grammarNotes": [
    "Line 2: 'is' should be 'are' (subject-verb agreement)",
    "Line 5: Missing article 'the' before 'smartphone'"
  ],
  "vocabAnalysis": [
    {
      "word": "innovative",
      "used": true,
      "correctContext": true,
      "userSentence": "...",
      "comment": "Correct usage in context",
      "suggestion": "No changes needed"
    },
    {
      "word": "cutting-edge",
      "used": true,
      "correctContext": false,
      "userSentence": "...",
      "comment": "Used as noun, should be adjective",
      "suggestion": "Use it to describe a noun, e.g., 'cutting-edge technology'"
    }
  ],
  "refinedVersion": {
    "text": "The smartphone industry...",
    "improvements": [
      "Fixed subject-verb agreement in the second sentence",
      "Optimized vocabulary placement for better flow"
    ]
  }
}
```

**AI Usage Tracking**:
- Log in `vocab_production_history.aiEvaluation.aiUsageHistory`
- Record tokens used, timestamp, request ID

#### 3.4.3 Step 3.2: Optional AI Rewrite (Correction)

> [!NOTE]
> This is a **separate, optional** AI call triggered by user request.

**AI Rewrite Task**:
- Preserve user's original ideas and intent
- Fix all grammar errors
- Improve logic and coherence
- Ensure perfect vocabulary usage
- Maintain user's writing style where possible

**Billing**:
- Independent AI call (separate from evaluation)
- Tracked in `vocab_production_history.aiCorrection.aiUsageHistory`
- User can see token usage breakdown

**Persistence**:
- All attempts saved in `vocab_production_history`
- Users can perform multiple attempts per session
- History shows progression over time

---

## 4. Technical Architecture

### 4.1 Database Schema (MongoDB)

> [!IMPORTANT]
> All timestamps MUST use **Epoch Milliseconds (Long/Number)** format.

#### 4.1.1 Collection: `vocab_mastery_sessions`

**Purpose**: Core session management and content storage.

```javascript
{
  "_id": ObjectId,
  "userId": ObjectId,
  
  // Session Configuration
  "config": {
    "topic": String,              // e.g., "Technology"
    "subTopic": String,           // e.g., "Smartphones"
    "level": String,              // CEFR: A1, A2, B1, B2, C1, C2
    "sourceTag": String,          // "VOCAB_AUTO" | "VOCAB_MANUAL"
    "wordCount": Number           // 10-20
  },
  
  // Learning Journey Tracking
  "journey": {
    "currentPhase": String,       // "DISCOVERY" | "CONTEXTUALIZATION" | "PRODUCTION"
    "overallStatus": String,      // "new" | "learning" | "completed" | "archived" | "deleted"
    "phaseStates": {
      "discovery": {
        "status": String,         // "not_started" | "in_progress" | "completed"
        "updatedAt": Number,      // Epoch millis
        "editCount": Number       // Max 3
      },
      "contextualization": {
        "status": String,
        "updatedAt": Number
      },
      "production": {
        "status": String,
        "updatedAt": Number
      }
    }
  },
  
  // Learning Content
  "content": {
    "vocabularyList": {
      "words": [
        {
          "word": String,
          "transliteration": String,  // IPA phonetic notation
          "pos": String,          // "Noun", "Verb", "Adjective", etc.
          "definition": {
            "en": String,         // English-to-English definition
            "vi": String          // Vietnamese translation
          },
          "example": {
            "en": String,         // English sentence with word bolded
            "vi": String          // Vietnamese translation
          }
        }
      ],
      "isLocked": Boolean,        // True after Phase 1 confirmation
      "aiUsageHistory": [
        {
          "aiRequestId": String,
          "usage": Number,        // Tokens consumed
          "timestamp": Number,    // Epoch millis
          "actionType": String    // "INITIAL_GEN" | "REGEN"
        }
      ]
    },
    
    "contextual_narratives": [
      {
        "versionId": String,      // UUID
        "text_en": String,        // English paragraph
        "text_mixed_vi": String,  // Vietnamese with English keywords
        "createdAt": Number,      // Epoch millis
        "aiUsageHistory": [
          {
            "aiRequestId": String,
            "usage": Number,
            "timestamp": Number
          }
        ]
      }
    ]
  },
  
  // Synchronization
  "syncStatus": {
    "isSyncedToWordbook": Boolean,
    "syncedAt": Number            // Epoch millis
  },
  
  // Soft Delete & Archive
  "archivedAt": Number | null,    // Epoch millis
  "deletedAt": Number | null,     // Epoch millis
  
  // Timestamps
  "createdAt": Number,            // Epoch millis
  "updatedAt": Number             // Epoch millis
}
```

**Indexes**:
```javascript
{ "userId": 1, "createdAt": -1 }
{ "userId": 1, "journey.overallStatus": 1 }
{ "userId": 1, "config.topic": 1, "config.level": 1 }
{ "deletedAt": 1 }  // For cleanup jobs
```

---

#### 4.1.2 Collection: `vocab_production_history`

**Purpose**: Store user writing attempts and AI feedback.

```javascript
{
  "_id": ObjectId,
  "sessionId": ObjectId,          // Reference to vocab_mastery_sessions
  "userId": ObjectId,
  
  // User's Written Content
  "userDraft": String,            // User's paragraph
  
  // AI Evaluation (Step 3.1)
  "aiEvaluation": {
    "score": Number,              // 0-100
    "grammarCheck": [String],     // List of grammar issues
    "logicConsistency": String,   // Coherence feedback
    "vocabularyIntegration": [String],  // Word usage feedback
    "aiUsageHistory": [
      {
        "aiRequestId": String,
        "usage": Number,
        "timestamp": Number       // Epoch millis
      }
    ]
  },
  
  // AI Correction (Step 3.2 - Optional)
  "aiCorrection": {
    "isRequested": Boolean,
    "correctedContent": String,   // AI-rewritten version
    "aiUsageHistory": [
      {
        "aiRequestId": String,
        "usage": Number,
        "timestamp": Number       // Epoch millis
      }
    ]
  },
  
  "attemptIndex": Number,         // 1st, 2nd, 3rd attempt, etc.
  "createdAt": Number             // Epoch millis
}
```

**Indexes**:
```javascript
{ "sessionId": 1, "attemptIndex": 1 }
{ "userId": 1, "createdAt": -1 }
```

---

#### 4.1.3 Collection: `vocab_wordbook`

**Purpose**: User's personal vocabulary database with mastery tracking.

```javascript
{
  "_id": ObjectId,
  "userId": ObjectId,
  "word": String,                 // Original word
  "normalized": String,           // Lowercase, trimmed (for deduplication)
  
  // Lexical Information
  "lexicalData": {
    "pos": String,
    "transliteration": String,  // IPA phonetic notation
    "def_en": String,
    "def_vi": String
  },
  
  // Source Tracking
  "sources": [
    {
      "type": String,             // "SESSION" | "MANUAL" | "UPLOAD"
      "referenceId": ObjectId,    // Session ID if from session
      "addedAt": Number           // Epoch millis
    }
  ],
  
  // Spaced Repetition
  "masteryStats": {
    "strength": Number,           // 0-100 (SM-2 algorithm)
    "lastPracticedAt": Number,    // Epoch millis
    "nextReviewAt": Number        // Epoch millis
  },
  
  // Soft Delete
  "isDeleted": Boolean,
  "deletedAt": Number | null,
  
  "createdAt": Number,
  "updatedAt": Number
}
```

**Indexes**:
```javascript
{ "userId": 1, "normalized": 1 }  // Unique compound index
{ "userId": 1, "masteryStats.nextReviewAt": 1 }
{ "userId": 1, "isDeleted": 1 }
```

---

### 4.2 State Machine: Session Journey

```mermaid
stateDiagram-v2
    [*] --> new: Session Created
    new --> learning: Start Phase 1
    
    learning --> learning: Phase Transitions
    learning --> completed: Finish Phase 3
    learning --> archived: User Archives
    learning --> deleted: User Deletes
    
    completed --> archived: User Archives
    completed --> deleted: User Deletes
    
    archived --> learning: User Restores
    archived --> deleted: User Deletes
    
    deleted --> [*]: Permanent Delete (Cron Job)
```

**State Definitions**:
- `new`: Session created, Phase 1 not started
- `learning`: Active session (any phase in progress)
- `completed`: Phase 3 successfully finished
- `archived`: Moved to archive (has `archivedAt`)
- `deleted`: Soft deleted (has `deletedAt`)

---

## 5. AI Integration

### 5.1 AI Usage Tracking

> [!CAUTION]
> Every AI request MUST be logged independently. Never overwrite metadata.

**Tracking Requirements**:
- Unique `aiRequestId` per request
- Token usage count
- Epoch millisecond timestamp
- Action type context

**Audit Trail**:
- Links to centralized `ai_billing_logs` collection
- User-level usage reports
- Cost calculation per session

### 5.2 AI Prompts

#### 5.2.1 Vocabulary Generation Prompt
```
Generate {wordCount} vocabulary words for the topic "{topic}" 
and sub-topic "{subTopic}" at CEFR level {level}.

For each word provide:
1. Word and part of speech
2. English-to-English definition (detailed)
3. Vietnamese translation (concise)
4. English example sentence with word in context
5. Vietnamese translation of the example sentence

Exclude these words: {excludedWords}

Return as JSON array.
```

#### 5.2.2 Narrative Generation Prompt
```
Write a coherent {length}-word paragraph about "{topic} - {subTopic}" 
at CEFR {level} that naturally incorporates ALL of these words:
{wordList}

Requirements:
- Natural narrative flow
- All words used in appropriate context
- Engaging storytelling
- Appropriate complexity for {level}

Then provide a Vietnamese translation where the target English words 
are NOT translated (code-switching approach).
```

#### 5.2.3 Evaluation Prompt
```
Evaluate this English paragraph written by a {level} learner:

{userDraft}

Target vocabulary: {wordList}

Provide:
1. Overall score (0-100)
2. Grammar errors with line numbers
3. Logic and coherence feedback
4. Vocabulary integration analysis (correct usage, mistakes)

Return as structured JSON.
```

#### 5.2.4 Rewrite Prompt
```
Rewrite this paragraph to be grammatically perfect and logically coherent 
while preserving the author's original ideas and intent:

{userDraft}

Ensure all target words are used correctly: {wordList}
```

---

## 6. Audio Support Architecture

> [!IMPORTANT]
> Audio is **NOT stored** in the system. All audio is generated on-demand using Text-to-Speech (TTS) services.

### 6.1 Audio Support Scope

**Supported Content** (English Only):
- ✅ Individual vocabulary words
- ✅ English example sentences
- ✅ English narrative paragraphs (Phase 2)
- ❌ Vietnamese translations (NOT supported)
- ❌ User-written content (Phase 3) (NOT supported)

**Rationale**: Focus on helping users learn correct English pronunciation and listening comprehension.

---

### 6.2 TTS Provider Architecture (Open Principle)

> [!NOTE]
> System is designed with **Open/Closed Principle** to allow easy switching between TTS providers without code changes.

#### 6.2.1 Provider Interface

```typescript
interface TTSProvider {
  name: string;
  speak(text: string, options: TTSOptions): Promise<void>;
  stop(): void;
  pause(): void;
  resume(): void;
  isSupported(): boolean;
  getVoices(): Promise<Voice[]>;
}

interface TTSOptions {
  voice?: string;
  rate?: number;      // 0.5 - 2.0
  pitch?: number;     // 0.0 - 2.0
  volume?: number;    // 0.0 - 1.0
  lang?: string;      // Default: 'en-US'
}

interface Voice {
  id: string;
  name: string;
  lang: string;
  gender?: 'male' | 'female';
}
```

#### 6.2.2 Supported Providers

**1. Web Speech API (Default - Free)**
- **Availability**: Browser-based, no API key required
- **Scope**: All English content (words, sentences, paragraphs)
- **Pros**: Free, no server cost, instant
- **Cons**: Voice quality varies by browser/OS
- **Implementation**: `window.speechSynthesis`

**2. Microsoft Azure TTS (Free Tier - Optional)**
- **Availability**: User opt-in with API key
- **Scope**: Individual words and sentences ONLY (NOT paragraphs)
- **Free Tier**: 5 million characters/month
- **Pros**: High-quality neural voices
- **Cons**: Requires API key, rate limits
- **Implementation**: Azure Cognitive Services Speech SDK

**Future Providers** (Extensible):
- Google Cloud Text-to-Speech
- Amazon Polly
- ElevenLabs (premium)

---

### 6.3 User Profile Settings

Users can configure TTS preferences in their profile:

```javascript
// Extension to existing user profile schema
{
  "userId": ObjectId,
  "preferences": {
    "audio": {
      "ttsProvider": String,        // "web_speech" | "azure_tts"
      "azureConfig": {
        "apiKey": String,           // Encrypted, user-provided
        "region": String,           // e.g., "eastus"
        "voiceName": String         // e.g., "en-US-JennyNeural"
      },
      "webSpeechConfig": {
        "voiceName": String,        // Browser voice ID
        "rate": Number,             // 0.5 - 2.0 (default: 1.0)
        "pitch": Number             // 0.0 - 2.0 (default: 1.0)
      },
      "autoPlay": Boolean           // Auto-play on word display (default: false)
    }
  }
}
```

**Default Behavior**:
- New users: `ttsProvider = "web_speech"`
- Auto-play: Disabled (user must click play button)

---

### 6.4 Audio Implementation Rules

#### 6.4.1 Frontend Implementation

**Play Button UI**:
- 🔊 icon next to each word
- 🔊 icon next to English example sentence
- 🔊 icon for entire English narrative paragraph
- Loading state during TTS initialization
- Error state if TTS fails

**User Flow**:
1. User clicks 🔊 button
2. System checks user's `ttsProvider` setting
3. If `azure_tts` and content is word/sentence → Use Azure
4. If `azure_tts` and content is paragraph → Fallback to Web Speech
5. If `web_speech` → Use Web Speech API
6. Play audio (no storage)

**Error Handling**:
- If Azure fails → Automatic fallback to Web Speech
- If Web Speech unavailable → Show "Audio not supported in this browser"
- Rate limit exceeded → Show "Daily limit reached, using browser voice"

#### 6.4.2 Backend Implementation

**No Audio Storage**:
- Audio is NEVER saved to database
- Audio is NEVER uploaded to cloud storage
- All audio is generated client-side (Web Speech) or via API call (Azure)

**Azure TTS Integration** (Optional):
- User's Azure API key stored encrypted in user profile
- Backend proxies Azure TTS requests (for security)
- Track Azure API usage per user (for free tier monitoring)
- Endpoint: `POST /api/v1/audio/tts/azure`

**Request Flow**:
```
Frontend → Backend Proxy → Azure TTS API → Frontend (audio stream)
```

**Security**:
- User's Azure API key encrypted at rest
- API key never exposed to frontend
- Rate limiting per user (prevent abuse)

---

### 6.5 AI Prompt Updates (Transliteration)

#### 6.5.1 Updated Vocabulary Generation Prompt

```
Generate {wordCount} vocabulary words for the topic "{topic}" 
and sub-topic "{subTopic}" at CEFR level {level}.

For each word provide:
1. Word and part of speech
2. Transliteration (IPA phonetic notation)
3. English-to-English definition (detailed)
4. Vietnamese translation (concise)
5. English example sentence with word in context
6. Vietnamese translation of the example sentence

Exclude these words: {excludedWords}

Return as JSON array with structure:
{
  "word": string,
  "transliteration": string,  // IPA format
  "pos": string,
  "definition": { "en": string, "vi": string },
  "example": { "en": string, "vi": string }
}
```

---

### 6.6 Audio Feature Summary

| Feature | Web Speech API | Azure TTS | Storage |
|---------|----------------|-----------|---------|
| **Individual Words** | ✅ Supported | ✅ Supported (user opt-in) | ❌ Not stored |
| **Example Sentences** | ✅ Supported | ✅ Supported (user opt-in) | ❌ Not stored |
| **Narrative Paragraphs** | ✅ Supported | ❌ Not supported | ❌ Not stored |
| **Vietnamese Content** | ❌ Not supported | ❌ Not supported | ❌ Not stored |
| **API Key Required** | ❌ No | ✅ Yes (user-provided) | N/A |
| **Cost** | Free | Free tier (5M chars/month) | N/A |
| **Voice Quality** | Browser-dependent | High (neural voices) | N/A |

---

## 7. Administrative Features

### 7.1 Batch Operations

#### 6.1.1 Batch Upload
- **Format**: CSV, Anki deck (.apkg)
- **Validation**: Duplicate detection, format checking
- **Processing**: Async job with progress tracking

#### 6.1.2 Batch Export
- **Format**: CSV, Anki deck, JSON
- **Filters**: By topic, level, date range, mastery status
- **Content**: Full vocabulary data with examples

#### 6.1.3 Global Synchronization
- **Trigger**: Manual or automatic (after session completion)
- **Process**: Sync words from completed sessions to wordbook
- **Deduplication**: Check `normalized` field
- **Source Tracking**: Add session reference to `sources` array

### 7.2 Analytics & Reporting

**User Dashboard**:
- Total words learned
- Current mastery distribution
- Learning streak
- AI usage statistics
- Topic coverage heatmap

**Session Analytics**:
- Completion rate by phase
- Average time per phase
- AI regeneration frequency
- Writing improvement trends

---

## 8. Error Handling & Edge Cases

### 8.1 AI Service Failures

| Scenario | Handling |
|----------|----------|
| **Timeout** | Retry with exponential backoff (max 3 attempts) |
| **Rate Limit** | Queue request, notify user of delay |
| **Invalid Response** | Log error, prompt user to retry |
| **Partial Failure** | Save partial data, mark phase as incomplete |

### 8.2 Data Consistency

**Locking Mechanism**:
- Optimistic locking with version numbers
- Prevent concurrent edits to same session
- Transaction rollback on conflict

**Validation**:
- Schema validation on all writes
- Referential integrity checks
- Timestamp consistency verification

---

## 9. Development Notes

> [!WARNING]
> **Mandatory Developer Guidelines**

### 9.1 Timestamp Format
- **MUST** use Epoch Milliseconds (Long/Number)
- JavaScript: `Date.now()`
- Java: `System.currentTimeMillis()`
- MongoDB: Store as `NumberLong`

### 9.2 Session State Management
- Always update `updatedAt` on any change
- Update phase-specific `updatedAt` when phase changes
- Maintain state machine integrity

### 9.3 AI Cost Auditing
- Log EVERY AI call independently
- Never overwrite `aiUsageHistory` arrays
- Link to centralized billing logs
- Provide user-facing usage reports

### 9.4 Testing Requirements
- Unit tests for state transitions
- Integration tests for AI workflows
- E2E tests for complete learning journey
- Load tests for concurrent sessions

### 9.5 Audio Implementation
- NEVER store audio files
- Always generate TTS on-demand
- Implement proper fallback (Azure → Web Speech)
- Encrypt user's Azure API keys at rest

---

## 10. Future Enhancements

### 10.1 Planned Features
- Voice pronunciation practice with AI feedback
- Collaborative learning (share sessions)
- Gamification (badges, leaderboards)
- Mobile app with offline mode
- Integration with external content (news, podcasts)

### 10.2 AI Improvements
- Personalized difficulty adjustment
- Learning style adaptation
- Predictive vocabulary recommendations
- Automated topic discovery from user interests

---

## Appendix A: CEFR Level Guidelines

| Level | Description | Vocabulary Size |
|-------|-------------|-----------------|
| **A1** | Beginner | 500-1000 words |
| **A2** | Elementary | 1000-2000 words |
| **B1** | Intermediate | 2000-3000 words |
| **B2** | Upper Intermediate | 3000-4000 words |
| **C1** | Advanced | 4000-5000 words |
| **C2** | Proficiency | 5000+ words |

## Appendix B: Cognitive Science References

- **Dual Coding Theory**: Paivio, A. (1986)
- **Comprehensible Input**: Krashen, S. (1985)
- **Retrieval Practice**: Roediger & Butler (2011)
- **Spaced Repetition**: Ebbinghaus Forgetting Curve
