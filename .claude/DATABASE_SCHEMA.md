# Database Schema

## MySQL — Relational Data

### Flyway Migration History
| Version | File | Description |
|---------|------|-------------|
| V1 | `V1__init.sql` | Create `users`, `profiles`, `module` tables |
| V2 | `V2__add_audit_columns.sql` | Add `updated_at`, `updated_by`, `deleted_by` |
| V3 | `V3__add_created_by_columns.sql` | Add `created_by` |
| V4 | `V4__add_user_provider.sql` | Add `provider` column; make `password` nullable |
| V5 | `V5__add_reset_password_token.sql` | Add `reset_password_token`, `reset_password_expires_at` |

> **Rule**: Never modify existing migrations. Always add `V{n+1}__description.sql`.

### Table: `users`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| name | VARCHAR(255) | NOT NULL | Display name |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Login identifier |
| password | VARCHAR(255) | NULLABLE | Null for OAuth2 users |
| role | VARCHAR(50) | NOT NULL | `USER`, `ADMIN`, `SUPERADMIN` |
| provider | VARCHAR(50) | NULLABLE | `LOCAL`, `GOOGLE` |
| reset_password_token | VARCHAR(255) | NULLABLE | Hashed reset token |
| reset_password_expires_at | DATETIME | NULLABLE | Expiry for reset token |
| created_at | DATETIME | NOT NULL | |
| created_by | BIGINT | NULLABLE | FK self-ref |
| updated_at | DATETIME | NULLABLE | |
| updated_by | BIGINT | NULLABLE | |
| deleted_at | DATETIME | NULLABLE | Soft-delete |
| deleted_by | BIGINT | NULLABLE | |

### Table: `profiles`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| user_id | BIGINT | FK → users.id CASCADE DELETE | |
| bio | TEXT | NULLABLE | |
| phone_number | VARCHAR(20) | NULLABLE | |
| date_of_birth | DATE | NULLABLE | |
| addresses | TEXT | NULLABLE | JSON string |
| avatar_url | VARCHAR(500) | NULLABLE | CDN URL |
| preferences | TEXT | NULLABLE | JSON string |
| created_at | DATETIME | NOT NULL | |
| created_by | BIGINT | NULLABLE | |
| updated_at | DATETIME | NULLABLE | |
| updated_by | BIGINT | NULLABLE | |
| deleted_at | DATETIME | NULLABLE | |
| deleted_by | BIGINT | NULLABLE | |

### Table: `module`

| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT |
| name | VARCHAR(100) | NOT NULL |

---

## MongoDB — Document Data

### Collection: `vocab_mastery_sessions`

```json
{
  "_id": "ObjectId",
  "userId": "String (indexed)",
  "topic": "String",
  "phase": "DISCOVERY | CONTEXTUALIZATION | PRODUCTION | COMPLETED",
  "status": "ACTIVE | ARCHIVED",

  "sessionConfig": {
    "targetWordCount": "Number",
    "cefrLevel": "A1|A2|B1|B2|C1|C2"
  },

  "learningJourney": {
    "discovery": {
      "wordCandidates": ["WordCandidate"],
      "confirmedVocabulary": ["String"],
      "confirmedAt": "ISODate"
    },
    "contextualization": {
      "narrativeVersions": ["NarrativeVersion"],
      "activeNarrativeVersion": "Number"
    },
    "production": {
      "prompts": ["ProductionPrompt"],
      "submissions": ["Submission"]
    }
  },

  "syncStatus": {
    "syncedToWordbook": "Boolean",
    "syncedAt": "ISODate"
  },

  "createdAt": "ISODate",
  "updatedAt": "ISODate",
  "archivedAt": "ISODate (nullable)",
  "deletedAt": "ISODate (nullable)"
}
```

Indexes: `userId`, `{ userId, status }`, `deletedAt`

---

### Collection: `vocab_wordbook`

```json
{
  "_id": "ObjectId",
  "userId": "String",
  "word": "String",
  "definition": "String",
  "examples": ["String"],
  "synonyms": ["String"],
  "antonyms": ["String"],
  "cefrLevel": "String",
  "pronunciation": "String",
  "partOfSpeech": "String",
  "sourceSessionId": "String",
  "masteredAt": "ISODate",
  "createdAt": "ISODate",
  "deletedAt": "ISODate (nullable)"
}
```

---

### Collection: `writing_tasks`

```json
{
  "_id": "ObjectId",
  "title": "String",
  "instruction": "String",
  "taskType": "TASK_1 | TASK_2",
  "taskSubtype": "String (bar_chart, pie_chart, essay, etc.)",
  "source": "SYSTEM | USER | AI",
  "createdBy": "String (userId, nullable for SYSTEM)",
  "illustrationUrl": "String (CDN URL, nullable)",
  "isPublic": "Boolean",
  "tags": ["String"],
  "createdAt": "ISODate",
  "updatedAt": "ISODate",
  "deletedAt": "ISODate (nullable)"
}
```

Indexes: `source`, `taskType`, `taskSubtype`, `createdBy`, `deletedAt`

---

### Collection: `writing_attempts`

```json
{
  "_id": "ObjectId",
  "taskId": "String",
  "userId": "String",
  "content": "String (user's essay)",
  "wordCount": "Number",
  "timeTakenSeconds": "Number",

  "feedback": {
    "bandScore": "Number (0-9)",
    "taskAchievement": { "score": "Number", "comments": "String" },
    "coherenceCohesion": { "score": "Number", "comments": "String" },
    "lexicalResource": { "score": "Number", "comments": "String" },
    "grammaticalRange": { "score": "Number", "comments": "String" },
    "overallFeedback": "String",
    "improvements": ["String"]
  },

  "mode": "STANDARD | AI_ASSISTED",
  "createdAt": "ISODate"
}
```

---

### Collection: `speaking_simulation_sessions`

```json
{
  "_id": "ObjectId",
  "userId": "String",
  "topic": "String",
  "status": "IN_PROGRESS | COMPLETED",

  "parts": {
    "part1": {
      "questions": ["Question"],
      "responses": ["Response"]
    },
    "part2": {
      "cueCard": "Object",
      "response": "Response"
    },
    "part3": {
      "questions": ["Question"],
      "responses": ["Response"]
    }
  },

  "finalFeedback": {
    "overallBandScore": "Number",
    "fluencyCoherence": "Number",
    "lexicalResource": "Number",
    "grammaticalRange": "Number",
    "pronunciation": "Number",
    "detailedFeedback": "String"
  },

  "createdAt": "ISODate",
  "completedAt": "ISODate (nullable)",
  "deletedAt": "ISODate (nullable)"
}
```

---

### Collection: `ai_config`

```json
{
  "_id": "ObjectId",
  "userId": "String (unique)",
  "keys": [
    {
      "id": "String",
      "provider": "GOOGLE_GEMINI",
      "encryptedKey": "String (AES-256)",
      "label": "String",
      "createdAt": "ISODate"
    }
  ],
  "updatedAt": "ISODate"
}
```

---

### Collection: `ai_usage_history`

```json
{
  "_id": "ObjectId",
  "userId": "String (indexed)",
  "feature": "VOCAB | WRITING | SPEAKING",
  "action": "String (e.g., GENERATE_NARRATIVE)",
  "model": "String (e.g., gemini-1.5-flash)",
  "provider": "GOOGLE_GEMINI",
  "inputTokens": "Number",
  "outputTokens": "Number",
  "totalTokens": "Number",
  "estimatedCostUsd": "Number",
  "sessionId": "String (nullable)",
  "createdAt": "ISODate"
}
```

Indexes: `userId`, `{ userId, feature }`, `createdAt`
