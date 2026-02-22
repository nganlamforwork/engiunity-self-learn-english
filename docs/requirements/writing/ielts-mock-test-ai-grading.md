# IELTS Writing Mock Test with AI Grading

**Document purpose:** This is the single source of truth for the IELTS Writing mock test feature. Developers must follow the constraints, validation rules, and API contracts below to avoid misunderstanding and rework.

**Terminology:** In this doc, **task** (or **exam task**) = the writing đề thi that users see and answer. **AI prompt** = the text we send to the AI model for generation/grading (not the exam task).

---

## 1. Feature Overview

This feature provides an **IELTS Writing mock test** experience: users choose or generate a **writing task** (Task 1 or Task 2), write their response in a full-screen exam-like interface, submit, and receive **AI grading** aligned with IELTS criteria. Each attempt can also trigger **sample answer generation** in two modes: **REFINE** (improve the current attempt by +0.5–1.0 band, once per attempt) and **CREATE** (generate a new sample at a chosen band, 0.5–2.0, without duplicating band per task).

### 1.1 Goals

- Match **computer-delivered IELTS Writing** UX: full-screen, timer, word count, split view (task | response), resizable columns.
- Support three **task sources**: SYSTEM (admin-uploaded), USER (user-uploaded), AI (Task 2 only).
- Grade each **attempt** exactly **once** with IELTS-aligned criteria and **segment-level feedback** (highlight spans in the essay with error type, explanation, and improvement).
- Offer **sample answers**: REFINE tied to one attempt (once per attempt); CREATE independent of attempts, with band choice and no duplicate bands to control token usage.
- Allow **editing task name and metadata** (like Speaking Simulation) for SYSTEM and USER tasks (and AI after creation).

### 1.2 Users and Permissions

**We do not support:** learners as a separate role, or sharing tasks between users. Each user sees only SYSTEM tasks (visible to all) and their own USER/AI tasks.

| User type | Can list tasks | Can create | Can edit name/metadata | Can delete | Can start attempt | Can view grading / sample answers |
|-----------|----------------|------------|------------------------|------------|-------------------|-----------------------------------|
| **User** (logged-in) | SYSTEM + own USER/AI | USER, AI (Task 2) | Own USER/AI tasks | Own USER/AI | Any task they can see | Own attempts only |
| **Admin / Superadmin** | All (admin API: SYSTEM) | SYSTEM (Task 1 & Task 2) | SYSTEM (+ optionally any) | SYSTEM (+ optionally any) | Any | — |

**Rules (DO / DON'T):**

- **DO** enforce ownership: a user can only edit/delete tasks where they are `ownerId` (USER/AI) or they have admin role (SYSTEM).
- **DON'T** allow changing `source`, `taskType`, `body`, `illustrationImageUrl`, `topic`, `subtopic`, `createdBy`, `ownerId` via the **edit** (PATCH) endpoint; PATCH is for **name and metadata only**.
- **DO** allow listing SYSTEM tasks to all logged-in users; USER/AI tasks only to owner. **DON'T** support sharing tasks between users or a separate "learner" role.

---

## 2. Sub-features and Implementation Order

1. **Task (exam) management** — CRUD; display name (§3.4); PATCH for name and metadata (§4).
2. **Test-taking UI** — Full-screen, timer, word count, draft, resizable two columns, submit on exit (§5).
3. **AI grading** — One per attempt; IELTS criteria; segment-level feedback (§6).
4. **Grading display** — Highlight segments by error type; popover or list linked to spans (§6.4).
5. **Sample answer generation** — REFINE (once per attempt); CREATE (per task, no duplicate band) (§7).
6. **AI feature tracking** — All AI calls recorded with Writing feature codes (§11).
7. **Supporting features** — Backlog (§13).

---

## 3. Exam Tasks (Writing Tasks)

### 3.1 Source Modes

| Mode | Description | Task 1 | Task 2 | Who creates | ownerId |
|------|-------------|--------|--------|--------------|---------|
| **SYSTEM** | Admin-uploaded, curated | Yes | Yes | Admin / Superadmin | `null` or system |
| **USER** | User-uploaded for self practice | Yes | Yes | Logged-in user | `userId` (required) |
| **AI** | AI-generated task (text only; we send an AI prompt to the model to generate it) | **No** | Yes only | Logged-in user | `userId` (required) |

**Constraints:**

- **DO** store `ownerId` as `null` (or dedicated system id) for SYSTEM; **DO** require non-null `ownerId` for USER and AI.
- **DON'T** allow creating an AI task with `taskType: TASK_1`; backend must reject (e.g. 400 Bad Request).
- Tasks are **not** tied to a session; one task = one exam task; one attempt = one submission for that task.

### 3.2 Task Data Model

**Storage:** Writing tasks are stored in **MongoDB** (collection `writing_tasks`) to allow flexible schema changes. Same database as Speaking Simulation sessions and AI config.

| Field | Type | Required | Editable via PATCH | Max length / constraints |
|-------|------|----------|--------------------|---------------------------|
| `id` | string (UUID) | — | No | — |
| `source` | enum: `SYSTEM` \| `USER` \| `AI` | Yes | No | — |
| `taskType` | enum: `TASK_1` \| `TASK_2` | Yes | No | — |
| `name` | string | No (see §3.4) | Yes | 1–200 chars; trim whitespace |
| `body` | string | Yes | No | 1–10000 chars |
| `illustrationImageUrl` | string (URL) or null | No | No | Valid URL if present; null for AI |
| `topic` | string (or topicId) | Yes | No | 1–100 chars |
| `subtopic` | string or null | No | No | 0–100 chars |
| `createdAt` | ISO 8601 | — | No | — |
| `updatedAt` | ISO 8601 | — | No | Updated on PATCH |
| `createdBy` / `uploadedBy` | user id or null | SYSTEM: optional; USER/AI: required | No | — |
| `ownerId` | user id or null | SYSTEM: null; USER/AI: required | No | — |
| `metadata` | object | No | Yes (partial) | See below |

**metadata** (all optional, all editable via PATCH):

| Subfield | Type | Max length |
|----------|------|------------|
| `difficulty` | enum `WritingTaskDifficulty`: `EASY` \| `MEDIUM` \| `HARD` (difficulty of the exam task, not AI prompt) | 20 chars |
| `sourceLabel` | string (e.g. "Cambridge 18") | 100 chars |
| `notes` | string | 500 chars |

**Validation on create:**

- **DO** reject if `body` is empty or whitespace-only.
- **DO** reject if `topic` is empty or whitespace-only.
- **DO** reject AI task if `taskType !== TASK_2`.
- **DO** reject USER/AI task if `ownerId` is missing or not the current user.

### 3.3 AI-Generated Tasks (Task 2 Only)

- **Inputs:** `taskType: TASK_2`, `topic` (required), `subtopic` (optional). No image.
- **Flow:** We send an **AI prompt** (text) to the model; it returns one exam task text. We store it as a task with `source: AI`, `taskType: TASK_2`, `illustrationImageUrl: null`, `ownerId: currentUserId`.
- **DO** generate the task text in **English** only; the AI prompt we send must ask for IELTS Task 2 format (e.g. essay question).
- **DO** record AI usage with feature code `WRITING_TASK_GEN`.

### 3.4 Display Name for Tasks (UI)

| Source | Who sets name at create | Rule |
|--------|-------------------------|------|
| **SYSTEM** | Admin | Admin **must** provide a name (recommended) or backend can allow null and FE shows fallback. |
| **USER** | User | User **should** provide a name; backend may allow null; FE shows fallback if null. |
| **AI** | Optional | **Leave empty** at create → backend or FE **auto-generates** from e.g. `"Task 2: {topic}"` + optional `{subtopic}` or first N chars of `body`. User can edit later. |

**Fallback when `name` is null or empty:**

- **DO** display in list/detail a fallback such as: `"[Task 1] {topic}"` or `"Task 2: {topic}"` or first 40 characters of `body` (truncated with "…"). Prefer a consistent rule (e.g. always "Task {1|2}: {topic}" when name is empty).
- **DON'T** show raw null or empty string in the UI.

**Frontend copy for users:**

- **Label:** "Display name" or "Task name".
- **Placeholder/hint:** "Short summary so you can find this task later (e.g. 'Cambridge 18 – Task 2: Environment', 'Bar chart – energy 2020')."
- **Examples:**  
  - Task 1: "Bar chart – energy consumption 2020"  
  - Task 2: "Opinion essay – technology and education"  
  - Task 2 (AI): "Task 2: Work – remote work"

---

## 4. Edit Name and Metadata (PATCH)

Only **name** and **metadata** (difficulty, sourceLabel, notes) are editable after creation. No other task fields may be changed via this endpoint.

### 4.1 Allowed Updates

- `name` — 1–200 chars, trim; empty string may be allowed (then fallback applies in UI).
- `metadata.difficulty` — optional enum or string.
- `metadata.sourceLabel` — optional string, max 100.
- `metadata.notes` — optional string, max 500.

### 4.2 API Contract: PATCH /api/v1/writing/tasks/:id

**Request:**

- Method: `PATCH`.
- Body (all fields optional; at least one required):  
  `{ "name": string?, "difficulty": string?, "sourceLabel": string?, "notes": string? }`
- **DO** accept partial payload; only sent fields are updated.
- **DO** trim `name`; reject if `name` length &gt; 200 (400).
- **DO** reject if body is empty or all fields are null/undefined (400).

**Authorization:**

- User: may PATCH only if `task.ownerId === currentUserId` (USER/AI tasks).
- Admin/Superadmin: may PATCH SYSTEM tasks (and optionally any task per product rule).

**Response:**

- 200 OK + full updated task resource (or minimal representation with updated fields).
- 400 Bad Request — validation error (e.g. name too long).
- 403 Forbidden — not owner and not admin.
- 404 Not Found — task id does not exist.

**DON'T** allow PATCH to change `body`, `taskType`, `source`, `topic`, `subtopic`, `illustrationImageUrl`, `ownerId`, `createdBy`.

### 4.3 Frontend

- Show **Edit** only when the current user can edit (owner or admin).
- Form: Name, Difficulty, Source (sourceLabel), Notes.
- On submit: PATCH with only changed fields; then refresh task in UI.

---

## 5. Taking the Test (Attempt Flow)

### 5.1 Rules

- **One attempt** = one `attemptId`, one `taskId`, one `userId`, one `startedAt`, one `submittedAt`, one `content`.
- A user may have **multiple attempts** for the same task (retry for practice).
- **DO** create the attempt when the user **enters** the test (e.g. "Start" or full-screen enter); store `startedAt` at that moment.
- **DO** set `submittedAt` when the user submits (exit full-screen or click Submit); store `content` as submitted (paragraphs preserved).

### 5.2 UI Requirements

- **Full-screen** mode while writing (exam-like).
- **Countdown timer:** e.g. 20 min for Task 1, 40 min for Task 2 (configurable per task type or per task).
- **Word count:** live count of words in response area; show minimum target (150 Task 1, 250 Task 2) and current count.
- **Two-column layout:** left = task (body + image if Task 1); right = response; **resizable** split (e.g. draggable divider; define min width for each column so neither collapses).
- **Draft area:** optional scratch space (not submitted as part of `content`).
- **Exit = submit:** Leaving full-screen or clicking Submit **must** submit the attempt (save `submittedAt` and `content`). **DO** confirm if user tries to close/leave with unsaved changes to avoid accidental loss.

### 5.3 Stored Attempt Data

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `attemptId` | string (UUID) | Yes | — |
| `taskId` | string | Yes | FK to task |
| `userId` | number/string | Yes | Owner of attempt |
| `startedAt` | ISO 8601 | Yes | Set when attempt is created |
| `submittedAt` | ISO 8601 | Yes | Set when user submits |
| `content` | string (or structured) | Yes | Full response; **preserve paragraphs** (e.g. newlines or array of paragraphs) |

Optional denormalized: `wordCount`, `taskType` (from task).

**Validation on submit (PUT):**

- **DO** reject if `content` is null/undefined (400). Empty string is allowed (user submitted blank).
- **DO** ensure `submittedAt` is set by server or client; prefer server-set to avoid cheating.
- **DON'T** allow submitting an attempt that was already submitted (idempotent: same attemptId submit again may return 200 with same data, or 409 if business rule forbids double submit).

### 5.4 Edge Cases

- **Timer expired:** When time is up, FE should auto-submit or block further editing and show "Time's up – submit now?". Backend accepts submit even if `submittedAt` is after the configured duration.
- **Very long content:** Define a max length (e.g. 5000 words or 30,000 chars); reject or truncate with 400 if exceeded.
- **Concurrent start:** One user starting the same task twice in quick succession should create two distinct attempts (two `attemptId`s).

---

## 6. AI Grading

### 6.1 Invocation and Idempotency

- **Exactly one** grading per attempt. **DO** make the grade endpoint **idempotent**: if the attempt already has a grading result, return **200 OK** with the existing result; **DON'T** run AI again or overwrite.
- Trigger: typically after submit (FE calls grade endpoint once). Optional: "Grade" button that calls the same endpoint (still idempotent).

### 6.2 Standards

- Use **IELTS Writing** band descriptors (Task Achievement, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy).
- All **AI prompts and instructions** must be **100% in English**.
- **DO** record usage with feature code `WRITING_GRADING`.

### 6.3 Output Structure (Segment-Level Feedback)

Backend **must** return data that allows the frontend to **locate each issue in the user's text** and highlight it.

**Required top-level:**

- `overallBand` — number, 0–9 in 0.5 steps (e.g. 6.5).
- `criteria` — object with per-criterion score and optional short feedback (see below).
- `segmentFeedback` — array of items; each item must include a **span** that can be found in the stored `content`.

**Segment feedback item:**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `span` | string | Yes | Exact substring of the user's response that contains the issue. **DO** use text that appears verbatim in `content` so FE can find it (or use `startIndex`/`endIndex` if you prefer; doc both so FE can implement). |
| `errorType` | string (enum) | Yes | e.g. `GRAMMAR`, `VOCABULARY`, `COHERENCE`, `TASK_ACHIEVEMENT` — use a fixed set so FE can map to highlight color. |
| `message` | string | Yes | Short description of the issue (English). |
| `suggestion` | string | Yes | How to fix (English). |
| `sampleSentence` | string | No but recommended | Corrected or improved example sentence. |

**Criteria object (example):**  
`TaskAchievement`, `CoherenceCohesion`, `LexicalResource`, `GrammaticalRangeAndAccuracy` — each with `score` (0–9, 0.5 step) and optional `feedback` string.

**Span matching:**

- **DO** ensure each `span` is a contiguous substring of the submitted `content`. If the model returns a paraphrase, backend should either map it back to the exact substring or use start/end index from the model output.
- **DON'T** return a span that does not exist in `content`; FE will be unable to highlight. If an issue cannot be mapped to exact text, omit that item from `segmentFeedback` or add a separate "general" feedback section.

**Example (conceptual):**

```json
{
  "overallBand": 6.5,
  "criteria": {
    "taskAchievement": { "score": 6.5, "feedback": "..." },
    "coherenceCohesion": { "score": 6.0, "feedback": "..." },
    "lexicalResource": { "score": 6.5, "feedback": "..." },
    "grammaticalRangeAndAccuracy": { "score": 6.5, "feedback": "..." }
  },
  "segmentFeedback": [
    {
      "span": "The graph show the changes.",
      "errorType": "GRAMMAR",
      "message": "Subject-verb agreement: 'graph' is singular.",
      "suggestion": "Use 'shows' instead of 'show'.",
      "sampleSentence": "The graph shows the changes."
    }
  ]
}
```

### 6.4 Frontend: Highlighting and Display

- **DO** highlight each segment in the essay using the `span` (or start/end index). Use a distinct color or style per `errorType` (e.g. grammar = red, vocabulary = blue).
- **DO** show on hover/click: error type, message, suggestion, sample sentence (e.g. in a popover). Reference: `front-end/components/ui/interactive-narrative.tsx` (span-based split + popover).
- **Alternative:** List of issues below the essay; each row links to the segment (scroll into view + highlight). **DO** ensure the list and in-text highlight use the same span so the user can see exactly where to change.
- **Edge case:** If a `span` is not found in the current `content` (e.g. encoding or normalization difference), **DO** show that feedback in the list only (without in-text highlight) or skip that item; **DON'T** break the whole page.

---

## 7. Sample Answer Generation

### 7.1 Modes: REFINE vs CREATE

| Mode | Input | Output | Stored with | Limit |
|------|--------|--------|-------------|--------|
| **REFINE** | Task + **user's attempt text** + target band increment | Improved essay at (current_band + increment) | **Attempt** | **Exactly one** REFINE per attempt |
| **CREATE** | Task + **target band** (no user text) | New sample essay at target band | **Task** | **One per band** per task; no duplicate band |

**REFINE:**

- **DO** require that the attempt **already has a grading** (has `overallBand`). If not, return 400 with message like "Grade this attempt first."
- **DO** allow only one REFINE per attempt. Second request for same attempt → return **200** with existing REFINE result (idempotent) or **409** with message "Sample already generated for this attempt."
- **DO** restrict `targetBandIncrement` to **0.5 or 1.0** (and cap so currentBand + increment ≤ 9.0). Reject 400 if invalid.
- **DO** record AI usage with `WRITING_SAMPLE_ANSWER_REFINE`.

**CREATE:**

- **DO** require **target band** (e.g. 6.0, 6.5, 7.0) in 0.5 steps, typically in range e.g. 4.0–9.0 (or product-defined).
- **DO** reject with **409** (or 400) if a sample for **this task at this band** already exists (e.g. "Sample at band 6.5 already exists for this task"). **DON'T** generate again to avoid token waste.
- **DO** record AI usage with `WRITING_SAMPLE_ANSWER_CREATE`.

### 7.2 Design for Future REFINE Bands

- Data model should allow storing **multiple** REFINE results per attempt in the future (e.g. +0.5 and +1.0 as two separate records). For now, "one per attempt" means one REFINE record per attempt; later you may add a "band increment" or "target band" to the record and allow several.

### 7.3 Frontend Explanation (Copy)

- **REFINE:** "Improves your current essay to a higher band (same ideas, better vocabulary and grammar). **One per submission.** Available after grading."
- **CREATE:** "Generates a new sample answer at the chosen band. You can request different bands; **each band is generated only once per task** to save tokens."

**DO** disable REFINE until the attempt is graded; **DO** disable CREATE for a band that already has a sample (e.g. grey out or hide that band option).

### 7.4 Language

- All AI prompts for REFINE and CREATE must be **100% in English**.

---

## 8. Backend Requirements (Summary)

- **Tasks:** CRUD; validation and length limits (§3.2); PATCH only for name and metadata (§4); ownership and source rules (§3.1).
- **Attempts:** Create on start; submit with content and timestamps; validation and max length (§5).
- **Grading:** One per attempt; idempotent; segment feedback with exact span or index; record `WRITING_GRADING` (§6).
- **Sample answers:** REFINE one per attempt, after grading; CREATE one per band per task; record feature codes (§7).
- **APIs:** See §10; auth and ownership on every mutation.

---

## 9. Frontend Requirements (Summary)

- **Task list/detail:** Display name or fallback (§3.4); filters (source, task type, topic); Edit only when user can edit (§4.3).
- **Test-taking:** Full-screen, timer, word count, resizable columns, submit on exit; confirm before leave with unsaved changes (§5.2).
- **Results:** Band + criteria; essay with highlighted segments by error type; popover or list with message, suggestion, sample sentence; handle missing span gracefully (§6.4).
- **Sample answers:** REFINE after grading, once per attempt; CREATE per task per band, disable already-generated bands; explain REFINE vs CREATE (§7.3).
- **AI usage:** Use Writing feature constants in usage/history (§11).

---

## 10. API Reference (Detailed)

Base path: `/api/v1/writing`. All endpoints require authentication unless stated otherwise.

### 10.1 Tasks

| Method | Path | Description | Request body | Response | Errors |
|--------|------|-------------|--------------|----------|--------|
| GET | `/tasks` | List tasks | — | 200 + list; support query `source`, `taskType`, `topic`, `page`, `limit` | 401 |
| GET | `/tasks/:id` | Get one task | — | 200 + task | 403, 404 |
| POST | `/tasks` | Create task (USER/SYSTEM; not AI) | See create schema below | 201 + task | 400, 401, 403 |
| PUT | `/tasks/:id` | Full replace (if supported) | — | — | Prefer PATCH for name/metadata only |
| **PATCH** | **`/tasks/:id`** | **Edit name and metadata only** | `{ name?, difficulty?, sourceLabel?, notes? }` | 200 + task | 400, 403, 404 |
| DELETE | `/tasks/:id` | Delete task | — | 204 or 200 | 403, 404 |
| POST | `/tasks/generate` | AI generate Task 2 (sends AI prompt to model; stores result as task) | `{ taskType: "TASK_2", topic, subtopic? }` | 201 + task | 400, 401 |

**Create task (POST) body (USER/SYSTEM):**  
`source`, `taskType`, `body`, `topic`, `name?`, `subtopic?`, `illustrationImageUrl?`, `metadata?`. For USER: `ownerId` = current user (or omit and set server-side).  
**Image upload:** Use `POST /api/v1/upload/image` (multipart `file`) to get a public URL; set that as `illustrationImageUrl`. See [Image upload setup](../../setup/image-upload-setup.md) (Cloudflare R2 / BunnyCDN).

### 10.2 Attempts

| Method | Path | Description | Request body | Response | Errors |
|--------|------|-------------|--------------|----------|--------|
| POST | `/attempts` | Start attempt | `{ taskId }` | 201 + attempt (attemptId, startedAt, …) | 400, 401, 403, 404 |
| GET | `/attempts/:id` | Get attempt | — | 200 + attempt | 403, 404 |
| PUT | `/attempts/:id` | Submit attempt | `{ content, submittedAt? }` | 200 + attempt | 400, 403, 404 |
| POST | `/attempts/:id/grade` | Trigger grading (idempotent) | — | 200 + grading (existing or new) | 400 (e.g. no content), 403, 404 |
| GET | `/attempts/:id/grading` | Get grading for attempt | — | 200 + grading or 404 | 403, 404 |
| POST | `/attempts/:id/sample-answer/refine` | Generate REFINE sample (once per attempt) | `{ targetBandIncrement: 0.5 \| 1.0 }` | 200/201 + sample | 400 (not graded), 409 (already exists), 403, 404 |
| GET | `/attempts/:id/sample-answers` | List REFINE samples for attempt | — | 200 + list | 403, 404 |

### 10.3 Sample Answers (CREATE)

| Method | Path | Description | Request body | Response | Errors |
|--------|------|-------------|--------------|----------|--------|
| POST | `/tasks/:id/sample-answer/create` | Generate CREATE sample at band | `{ targetBand: number }` | 201 + sample | 400 (invalid band), 409 (band already exists), 403, 404 |
| GET | `/tasks/:id/sample-answers` | List CREATE samples for task | — | 200 + list (include band per sample) | 403, 404 |

### 10.4 Error Codes (Suggested)

| Code | HTTP | Meaning |
|------|------|--------|
| `WRITING_TASK_NOT_FOUND` | 404 | Task id invalid |
| `WRITING_TASK_FORBIDDEN` | 403 | No permission to access/edit this task |
| `WRITING_PROMPT_VALIDATION` | 400 | Invalid body (e.g. missing body, invalid taskType for AI) |
| `WRITING_ATTEMPT_NOT_FOUND` | 404 | Attempt id invalid |
| `WRITING_ATTEMPT_FORBIDDEN` | 403 | Not owner of attempt |
| `WRITING_ATTEMPT_ALREADY_SUBMITTED` | 409 | Submit called again (if you disallow) or idempotent 200 |
| `WRITING_GRADING_NOT_READY` | 400 | REFINE requested but attempt not graded yet |
| `WRITING_SAMPLE_ALREADY_EXISTS` | 409 | REFINE already generated for this attempt, or CREATE for this band already exists |
| `WRITING_CONTENT_TOO_LONG` | 400 | Content exceeds max length |

---

## 11. AI Feature Constants (BE & FE)

| Code | When to record |
|------|-----------------|
| `WRITING_TASK_GEN` | After successfully generating an AI Task 2 (model returns task text; we store as task) |
| `WRITING_GRADING` | After each grading call (one per attempt) |
| `WRITING_SAMPLE_ANSWER_REFINE` | After each REFINE generation (one per attempt) |
| `WRITING_SAMPLE_ANSWER_CREATE` | After each CREATE generation (one per band per task) |

Backend: use in `AIFeature` enum and in usage/analytics. Frontend: use in AI feature list and usage/history.

---

## 12. Highlight Reference (FE)

- Split essay text by **span** (or by start/end index) from `segmentFeedback`.
- Render each segment with a wrapper: highlight class by `errorType` + popover (message, suggestion, sampleSentence). Reference: `front-end/components/ui/interactive-narrative.tsx`.
- If a span is not found in the text, show that item in the list only and do not break rendering.

---

## 13. Supporting Features (Backlog)

Optional/future: band history, compare with sample, quick-fix (copy suggestion), export/print, word-count and time warnings, favourites/tags, retry with previous feedback visible. See previous §13 in repo history; scope and prioritise in backlog. Core scope is §1–12.

---

## 14. Summary Checklist for Developers

- [ ] **Tasks:** source/taskType/ownerId rules; name 1–200 chars; PATCH only name + metadata; validation on create; display name fallback when null.
- [ ] **Attempts:** create on start; submit with content + timestamps; preserve paragraphs; max content length; idempotent submit if required.
- [ ] **Grading:** exactly one per attempt; idempotent; segmentFeedback with exact span or index; errorType enum; record WRITING_GRADING.
- [ ] **REFINE:** only after grading; exactly one per attempt; targetBandIncrement 0.5 or 1.0; idempotent or 409; record WRITING_SAMPLE_ANSWER_REFINE.
- [ ] **CREATE:** one per band per task; reject duplicate band (409); record WRITING_SAMPLE_ANSWER_CREATE.
- [ ] **APIs:** auth and ownership on all mutations; error codes as in §10.4; request/response shapes as above.
- [ ] **FE:** Edit only when allowed; disable REFINE until graded, disable CREATE for existing bands; explain REFINE vs CREATE; handle missing span in highlights.
- [ ] **Language:** All AI prompts and user-facing feedback in English.
