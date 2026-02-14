# Input Configuration - Question Management

## Overview

The Input Configuration module handles how users obtain question sets for their speaking practice sessions. It provides flexibility between AI-powered automation and manual control, catering to different user needs and workflows.

## Configuration Methods

### 1. AI Auto-Generation

#### Purpose
- Rapidly create practice sessions without manual work
- Ensure contextual coherence between Parts 2-3
- Provide diverse topic coverage

#### User Flow

```mermaid
graph TD
    A[Start Configuration] --> B{Choose Topic or Random}
    B -->|Random| C[AI generates random topics]
    B -->|Choose| D[User selects topics]
    C --> E[Part 1 Topic]
    C --> F[Parts 2-3 Shared Topic]
    D --> E
    D --> F
    E --> G[AI generates Part 1 questions]
    F --> H[AI generates Part 2 cue card]
    H --> I[AI generates Part 3 based on Part 2 context]
    G --> J[Validate & Preview]
    I --> J
    J --> K[Create Session]
```

#### Topic Selection Options

**Part 1 Topics**:
- Random
- Work/Studies
- Hometown/Accommodation
- Family & Friends
- Hobbies & Interests
- Daily Routine
- Technology
- Food & Cooking

**Parts 2-3 Topics** (must be shared):
- Random
- People
- Places
- Objects
- Events
- Experiences
- Abstract Ideas

> **Note**: Part 1 and Parts 2-3 can have different topics, similar to real IELTS tests.

#### Context-Aware Part 3 Generation

**Enhancement Logic**:

1. AI generates Part 2 cue card first
2. System extracts key themes from cue card
3. AI uses Part 2 content as context for Part 3
4. Part 3 questions naturally extend Part 2 discussion

**Example**:
```
Part 2: "Describe a memorable journey you took"
→ AI extracts: journey, travel, experience, destination

Part 3 questions generated:
- "Why do people enjoy traveling to new places?"
- "How has tourism changed in your country?"
- "Do you think travel experiences are important for education?"
```

This mimics authentic IELTS format where Part 3 explores broader themes from Part 2.

#### API Integration

**Backend Endpoints**:
- `POST /api/v1/speaking/questions/generate`

**Generation Parameters**:
```typescript
{
  part: 1 | 2 | 3;
  topic?: string; // or "random"
  context?: string; // Part 2 cue card for Part 3 generation
  count?: number; // Optional question count override
}
```

**Default Question Counts**:
- Part 1: 8-10 questions
- Part 2: 1 cue card with 3-4 bullet points
- Part 3: 5-7 questions

### 2. Manual Import via Dialog

#### Purpose
- Practice specific forecast questions
- Use external question banks
- Customize practice to personal needs

#### User Interface

**Multi-tab Form**:
```
┌─────────────────────────────────────┐
│ [Part 1] [Part 2] [Part 3]         │
├─────────────────────────────────────┤
│ Part 1 Questions                    │
│                                     │
│ Question 1:                         │
│ ┌─────────────────────────────────┐ │
│ │ Do you work or study?           │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Topic: [Work/Studies  ▼]           │
│ Difficulty: [Medium  ▼]            │
│ Source: Cambridge 17                │
│ Notes: Common opening question      │
│                                     │
│ [+ Add Question] [Remove]           │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 8 questions added               │ │
│ │ ✓ Valid for Part 1              │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

#### Validation Rules

**Part 1**:
- Minimum: 4 questions
- Maximum: 12 questions
- Each question: 10-100 characters

**Part 2**:
- Exactly 1 cue card topic
- Minimum: 3 bullet points
- Maximum: 6 bullet points
- Topic description: 20-200 characters
- Each bullet: 10-80 characters

**Part 3**:
- Minimum: 4 questions
- Maximum: 8 questions
- Each question: 15-150 characters (typically longer/more complex than Part 1)

#### Metadata Fields

```typescript
interface QuestionMetadata {
  source?: string; // e.g., "Cambridge 17", "Forecast Q1 2024"
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  notes?: string; // Personal annotations
  tags?: string[]; // Custom categorization
}
```

**UI Features**:
- Auto-save to localStorage (prevent data loss)
- Drag-and-drop reordering
- Bulk edit metadata
- Preview before final save

### 3. CSV Bulk Import

#### Purpose
- Efficiently import large question banks
- Reuse question sets across sessions
- Share question sets with others

#### CSV Template Structure

**Download Template**: `GET /api/v1/speaking/templates/csv`

**Format**:
```csv
part,type,question_text,topic,source,difficulty,notes
1,question,"Do you work or study?",Work,Cambridge 17,Easy,Opening question
1,question,"What do you like about your job?",Work,Cambridge 17,Medium,
2,cuecard,"Describe a person who inspired you",People,Forecast 2024,Medium,
2,bullet,"Who this person is",People,,,
2,bullet,"How you met them",People,,,
2,bullet,"What they did to inspire you",People,,,
3,question,"Why do people need role models?",People,Cambridge 17,Hard,Related to Part 2
3,question,"How can famous people influence society?",People,Forecast 2024,Hard,
```

#### Field Specifications

| Field | Required | Description | Validation |
|-------|----------|-------------|------------|
| `part` | Yes | 1, 2, or 3 | Must be integer 1-3 |
| `type` | Yes | question/cuecard/bullet | Must match part type |
| `question_text` | Yes | Question or bullet text | Non-empty, max 500 chars |
| `topic` | No | Topic category | Max 50 chars |
| `source` | No | Question source | Max 100 chars |
| `difficulty` | No | Easy/Medium/Hard | Enum validation |
| `notes` | No | Personal notes | Max 500 chars |

#### Import Flow

```mermaid
graph TD
    A[User uploads CSV] --> B[Frontend parses with PapaParse]
    B --> C{Valid format?}
    C -->|No| D[Show errors with row numbers]
    C -->|Yes| E[Validate data]
    E --> F{All rows valid?}
    F -->|No| G[Show validation errors]
    G --> H[Allow user to fix or skip invalid rows]
    F -->|Yes| I[Preview question set]
    H --> I
    I --> J{User confirms?}
    J -->|Yes| K[Save to session]
    J -->|No| L[Cancel import]
```

#### Error Handling

**Common Errors**:
```typescript
interface CSVValidationError {
  row: number;
  field: string;
  value: string;
  message: string;
  severity: 'error' | 'warning';
}
```

**Example Errors**:
```json
[
  {
    "row": 5,
    "field": "part",
    "value": "4",
    "message": "Part must be 1, 2, or 3",
    "severity": "error"
  },
  {
    "row": 12,
    "field": "type",
    "value": "cuecard",
    "message": "Part 1 cannot have cuecard type",
    "severity": "error"
  },
  {
    "row": 18,
    "field": "source",
    "value": "",
    "message": "Source is empty (optional field)",
    "severity": "warning"
  }
]
```

**UI Display**:
- ErrorMessages shown in dialog
- Rows with errors highlighted
- Option to auto-fix certain errors
- Option to proceed with warnings (skip invalid rows)

### 4. Partial Practice Selection

#### Business Rules

**Allowed Combinations**:
- ✅ Part 1 only
- ✅ Parts 2-3 only
- ✅ Parts 1-2-3 (Full test)
- ⚠️ Parts 1-2 only (Warning shown)
- ❌ Part 2 only (Not allowed)
- ❌ Part 3 only (Not allowed)

**Rationale**: Part 3 is designed as an extension of Part 2, so they should be practiced together.

#### User Interface

```
┌─────────────────────────────────────┐
│ Select Parts to Practice            │
├─────────────────────────────────────┤
│ ☑ Part 1: Quick Q&A (8 questions)  │
│ ☑ Part 2: Cue Card (Long Turn)     │
│ ☑ Part 3: Discussion (6 questions) │
│                                     │
│ ℹ️ Recommended: Practice Part 3    │
│    together with Part 2             │
└─────────────────────────────────────┘
```

**When Part 2 selected without Part 3**:
```
┌─────────────────────────────────────┐
│ ⚠️ Warning                          │
├─────────────────────────────────────┤
│ Part 3 is designed to extend the   │
│ discussion from Part 2. Practicing │
│ them together is recommended.       │
│                                     │
│ [Continue Anyway] [Add Part 3]     │
└─────────────────────────────────────┘
```

#### Status Management

**Bypassed Parts**:
- Status set to `Bypassed` at session creation
- Not shown in execution flow
- Not included in final grading
- Clearly indicated in session summary

**Example Session Summary**:
```
Session #123
Overall Band: 6.5 (based on Parts 1 & 2)

Part 1: Marked (6.0)
Part 2: Marked (7.0)
Part 3: Bypassed
```

## Task Breakdown

### Task: AI Question Generation Integration
- **Order**: 1
- **Description**: Integrate AI service for automated question generation with context-aware Part 3
- **Backend APIs**: `POST /api/v1/speaking/questions/generate`
- **Status**: ⏳ Not Started
- **Estimated Effort**: 5 days
- **Notes**: Implement prompt engineering for contextual Part 3 generation

### Task: Manual Question Dialog UI
- **Order**: 2
- **Description**: Build multi-tab form for manual question entry with validation
- **Backend APIs**: Uses session creation API
- **Status**: ⏳ Not Started
- **Estimated Effort**: 4 days
- **Notes**: Implement auto-save to prevent data loss

### Task: CSV Template & Import
- **Order**: 3
- **Description**: Create CSV template, parsing, validation, and preview UI
- **Backend APIs**: 
  - `GET /api/v1/speaking/templates/csv`
  - `POST /api/v1/speaking/questions/import-csv`
- **Status**: ⏳ Not Started
- **Estimated Effort**: 5 days
- **Notes**: Use PapaParse library for client-side parsing

### Task: Partial Practice Configuration
- **Order**: 4
- **Description**: Implement part selection UI with business rule enforcement
- **Backend APIs**: Session creation with part status management
- **Status**: ⏳ Not Started
- **Estimated Effort**: 2 days
- **Notes**: Show clear warnings for non-recommended configurations

### Task: Topic Management System
- **Order**: 5
- **Description**: Create topic taxonomy and selection interface
- **Backend APIs**: `GET /api/v1/speaking/topics` (list available topics)
- **Status**: ⏳ Not Started
- **Estimated Effort**: 3 days
- **Notes**: Allow admin to add/modify topic categories

## Technical Considerations

### Frontend Libraries
- **CSV Parsing**: PapaParse
- **Form Validation**: React Hook Form + Zod
- **Drag-and-Drop**: @dnd-kit/core

### Performance
- CSV parsing: Client-side for files < 10MB
- Auto-save interval: 2 seconds (debounced)
- AI generation timeout: 15 seconds

### Error Handling
- Network failures: Retry with exponential backoff
- Validation errors: Inline error messages
- AI failures: Fallback to manual entry with error notification
