# Simulation Mode - Detailed Specification

## Feature Overview

Simulation Mode is a typing-based IELTS Speaking test simulator that allows learners to practice speaking skills through written responses. This mode replicates the structure of the IELTS Speaking test (Parts 1-3) while utilizing text input to reduce costs and lower psychological barriers for beginners.

## Business Requirements

### Core Objectives

1. **Scaffolded Learning**: Provide a low-pressure environment for idea generation before advancing to voice practice
2. **Cost Efficiency**: Minimize AI token consumption through text processing
3. **Authentic Structure**: Replicate real IELTS Speaking test format and progression
4. **Flexible Practice**: Allow partial or full test attempts based on learner needs

### User Stories

1. **As a beginner learner**, I want to practice speaking ideas by typing so that I can focus on content without worrying about pronunciation
2. **As a cost-conscious user**, I want to choose between AI-generated and manual questions so that I can control my token spending
3. **As a test preparer**, I want to practice specific parts individually so that I can focus on weak areas
4. **As a learner**, I want immediate feedback after each part so that I can learn and correct mistakes quickly

## Functional Specifications

### A. Input Configuration

The system provides multiple ways for users to obtain question sets.

#### 1. AI Auto-Generation

**Feature**: Automatically generate questions using AI based on user preferences

**Configuration Options**:

| Option | Description | Logic |
|--------|-------------|-------|
| **Topic Selection** | Choose specific topic, subtopic or random | Separate selection for Part 1 and Parts 2-3 |
| **Part 1 Topic** | Work, Studies, Hometown, etc. | Can differ from Parts 2-3 |
| **Parts 2-3 Topic** | Events, Places, People, etc. | Must be shared between Part 2 & 3 |
| **Context Linking** | Part 3 from Part 2 context | AI generates Part 3 based on Part 2 cue card |

**Generation Flow**:
1. User selects topic(s) and subtopic(s) (subtopics are optional but we recommend user to choose) for Part 1 and Parts 2-3 (or chooses random)
2. AI generates Part 2 cue card first
3. AI analyzes Part 2 content and generates contextually related Part 3 questions
4. System validates question count and format
5. Question set saved to session

**Enhancement**: Context-aware Part 3 generation ensures coherence between Parts 2 and 3, mimicking real test conditions.

#### 2. Manual Import

**Feature**: Allow users to input custom questions from external sources

**Use Cases**:
- Practicing forecast questions (predicted exam topics)
- Using external question banks
- Replicating specific test experiences

**Input Methods**:

##### a. Dialog-based Manual Entry

**UI Components**:
- Multi-part form with tabs for Part 1, Part 2, Part 3
- Dynamic question addition/removal
- Metadata fields: topic, source, personal notes
- Real-time validation

**Fields**:
```typescript
interface ManualQuestion {
  part: 1 | 2 | 3;
  questionText: string;
  topic?: string;
  subtopic?: string;
  metadata?: {
    source?: string;
    difficulty?: 'Easy' | 'Medium' | 'Hard';
    notes?: string;
  };
}

interface CueCard {
  topic: string;
  bulletPoints: string[];
  instructions: string;
}
```

##### b. CSV Template Import

**Purpose**: Bulk import questions efficiently

**Process**:
1. User downloads CSV template from system
2. Fills template with questions offline
3. Uploads completed CSV file
4. Frontend parses and validates data
5. Preview before final import

**CSV Template Structure**:
```csv
part,type,question_text,topic,source,notes
1,question,"Do you work or study?",Work/Studies,Cambridge 17,
1,question,"What do you like about your job?",Work/Studies,Cambridge 17,
2,cuecard,"Describe a person who inspired you",People,Forecast Jan 2024,
2,bullet,"Who this person is",People,,
2,bullet,"How you met them",People,,
3,question,"Why do people need role models?",People,Cambridge 17,Related to Part 2
```

**Validation Rules**:
- Part number must be 1, 2, or 3
- Part 2 must include cuecard + bullets
- Minimum question counts: Part 1 (4), Part 2 (1 card + 3-4 bullets), Part 3 (4)
- Maximum question counts: Part 1 (12), Part 2 (1 card + 6 bullets), Part 3 (8)

#### 3. Partial Practice Selection

**Feature**: Choose which parts to practice

**Options**:

| Selection | Behavior | Constraint |
|-----------|----------|------------|
| **Part 1 Only** | Practice Part 1, bypass 2 & 3 | Allowed |
| **Parts 2-3 Only** | Skip Part 1, practice 2 & 3 | Part 3 must accompany Part 2 |
| **Parts 1-2 Only** | Practice 1 & 2, bypass 3 | Part 3 should accompany Part 2 (warning shown) |
| **Full Test** | Practice all parts | Default mode |

**Business Rule**: Part 3 is an extension of Part 2, so practicing Part 2 alone is discouraged. System shows warning if user attempts this.

**Status Handling**: Unselected parts are marked as `Bypassed` and excluded from grading calculations.

### B. Execution Flow

#### General Rules

1. **Sequential Progression**: Parts must be completed in order (1 → 2 → 3)
2. **Part Completion**: All questions in a part must be answered before proceeding
3. **No Backtracking**: Cannot return to previous parts after submission (based on grading mode)

#### Part 1: Quick Q&A

**Format**: Short answer questions (typically 4-12 questions)

**UI Flow**:
1. Display question
2. User types response (recommended 20-40 words)
3. Click "Next Question"
4. Progress indicator: "Question 3/8"
5. After last question, "Submit Part 1" becomes available

**Example Questions**:
- Do you work or are you a student?
- What do you like about your hometown?
- Do you prefer texting or calling?

**Expected Response Length**: 1-3 sentences per question

#### Part 2: Cue Card (Long Turn)

**Format**: Single topic with preparation time and extended response

**UI Flow**:

**Step 1: Cue Card Display**
```
Describe a book you recently read

You should say:
• What the book was about
• When you read it
• Why you chose to read it

And explain how you felt about this book
```

**Step 2: Preparation Phase (1 minute)**
- Countdown timer displayed
- Note-taking area provided (for brainstorming/outline)
- Notes are private (not graded, not sent to AI)
- User can organize thoughts in bullet points

**Enhancement**: This mirrors real test conditions where candidates receive 1 minute to prepare.

**Step 3: Response Input**
- Note area becomes read-only (remains visible for reference)
- Main response textarea unlocks
- User types full response (recommended 200-300 words)
- Word count indicator
- "Submit Part 2" button

**Expected Response Length**: Extended answer, 1-2 minutes of speaking equivalent

#### Part 3: Follow-up Discussion

**Format**: Discussion questions related to Part 2 topic (typically 4-6 questions)

**UI Flow**:
1. Display question (more abstract/analytical than Part 1)
2. User types response (recommended 50-80 words)
3. Click "Next Question"
4. Progress indicator: "Question 2/5"
5. After last question, "Submit Part 3" becomes available

**Example Questions** (following Part 2 about books):
- Why do you think reading is important for children?
- How has technology changed the way people read?
- Do you think physical books will disappear in the future?

**Expected Response Length**: More developed than Part 1, analytical depth required

### C. Grading System

#### Grading Mode Selection

Users choose grading mode during test configuration (before starting):

##### Mode 1: Per-Part Grading (Rolling Assessment)

**Flow**:
1. Complete Part 1
2. AI grades Part 1 immediately
3. View score breakdown and feedback
4. Review mistakes and AI suggestions
5. Proceed to Part 2
6. Repeat grading cycle

**Purpose**: 
- Immediate learning and error correction
- Build confidence progressively
- Suitable for practice and learning mode

**UX Consideration**: User must acknowledge feedback before proceeding to next part

##### Mode 2: Final Grading (Comprehensive Assessment)

**Flow**:
1. Complete Part 1 (no grading)
2. Complete Part 2 (no grading)
3. Complete Part 3 (no grading)
4. Submit entire test
5. AI grades all parts together
6. View comprehensive results

**Purpose**:
- Simulate real test pressure
- Maintain continuous thinking flow
- Suitable for final preparation and test simulation

**UX Consideration**: Clear indication that grading will occur at the end

#### AI Grading Criteria

Despite text input, the system applies IELTS Speaking assessment criteria:

| Criterion | Weight | Description | Text-Based Adaptation |
|-----------|--------|-------------|----------------------|
| **Fluency & Coherence** | 25% | Logical flow, connectors, idea development | Analyzes discourse markers, paragraph structure, idea progression |
| **Lexical Resource** | 25% | Vocabulary range, accuracy, appropriateness | Assesses word choice, collocations, topic-specific vocabulary |
| **Grammatical Range & Accuracy** | 25% | Sentence structures, tense usage, accuracy | Reviews syntax complexity, grammatical correctness |
| **Pronunciation** | 25% | *Bypassed in Simulation Mode* | *Not applicable - score redistributed* |

**Important**: Since pronunciation cannot be assessed via text:
- Final score averages only 3 criteria (not 4)
- UI clearly displays "Pronunciation: N/A (Text Mode)"
- Overall band score remains on 0-9 scale

#### Special Grading Rules

**1. Typo Tolerance**
- Minor spelling errors ignored if meaning is clear
- Fast typing mistakes do not affect Lexical score
- Grammar errors are still penalized

**2. Mixed Language Detection**
```typescript
interface MixedLanguageAnalysis {
  vietnameseWords: string[];
  vietnameseWordCount: number;
  totalWords: number;
  penaltyApplied: number; // Band score reduction
  feedback: string;
}
```

**Penalty Logic**:
- 1-2 Vietnamese words: -0.5 band score, feedback warning
- 3-5 Vietnamese words: -1.0 band score, moderate penalty
- 6+ Vietnamese words: -1.5 band score, severe penalty
- Entire Vietnamese sentences: Maximum penalty across all criteria

**Feedback Example**:
> "You used Vietnamese words: 'nhà hàng', 'rất đẹp'. Try to use English equivalents: 'restaurant', 'very beautiful'. This reduces your Lexical Resource score by 1.0 band."

#### Grading Output Structure

```typescript
interface PartGrading {
  partNumber: 1 | 2 | 3;
  overallBand: number; // 0-9 scale
  criteria: {
    fluencyCoherence: {
      score: number;
      feedback: string;
      strengths: string[];
      improvements: string[];
    };
    lexicalResource: {
      score: number;
      feedback: string;
      strengths: string[];
      improvements: string[];
    };
    grammar: {
      score: number;
      feedback: string;
      strengths: string[];
      improvements: string[];
    };
  };
  vietnameseDetection?: MixedLanguageAnalysis;
  generalFeedback: string;
}

interface SessionGrading {
  sessionId: string;
  completedAt: string;
  parts: PartGrading[];
  overallBand: number; // Average of completed parts
  estimatedSpeakingBand: number; // Predicted band if done via voice
}
```

### D. Status Management

Two-level status tracking system for precise state management.

#### Part Status (Individual Part State)

| Status | Description | User Action | Example |
|--------|-------------|-------------|---------|
| **Pending** | Not yet started | Waiting to unlock | Part 2 while doing Part 1 |
| **Bypassed** | User skipped this part | Selected to skip during config | Part 3 bypassed in partial practice |
| **Doing** | Currently in progress | Answering questions | Answered 3/8 questions in Part 1 |
| **Done** | Submitted but not graded | Waiting for AI grading | Part 1 submitted, grading in progress |
| **Marked** | Graded and scored | Can view results | Part 1 graded: 6.5 band |

**State Transitions**:
```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Bypassed: User skips part
    Pending --> Doing: User starts part
    Doing --> Done: User submits part
    Done --> Marked: AI grading complete
    Marked --> [*]
    Bypassed --> [*]
```

#### Session Status (Overall Test State)

| Status | Description | Condition | UI Behavior |
|--------|-------------|-----------|-------------|
| **In Progress** | Test ongoing | At least one part is Doing/Pending | Show "Continue Test" |
| **Partially Completed** | User done, AI processing | All parts Done/Bypassed, none Marked | Show "Grading in progress..." spinner |
| **Completed** | Fully graded | All non-Bypassed parts are Marked | Show "View Results" |

**Status Calculation Logic**:
```typescript
function calculateSessionStatus(parts: PartStatus[]): SessionStatus {
  const activeParts = parts.filter(p => p.status !== 'Bypassed');
  
  if (activeParts.some(p => p.status === 'Doing' || p.status === 'Pending')) {
    return 'In Progress';
  }
  
  if (activeParts.every(p => p.status === 'Done')) {
    return 'Partially Completed'; // Waiting for grading
  }
  
  if (activeParts.every(p => p.status === 'Marked')) {
    return 'Completed';
  }
  
  throw new Error('Invalid session state');
}
```

**Business Rules**:
- Session can only move forward in status
- Cannot restart a Completed session (must create new)
- Partially Completed sessions auto-refresh until all grading complete

## Task Breakdown

### Phase 1: Core Infrastructure

#### Task 1.1: Database Schema Design: Using mongodb
- **Description**: Design and implement database tables for sessions, parts, questions, responses, and grading
- **Backend APIs**: Database api
- **Status**: Not Started
- **Estimated Effort**: 3 days
- **Dependencies**: None
- **Notes**: Include indexes for session lookup, user filtering

#### Task 1.2: Session Management API
- **Description**: Create endpoints for session CRUD operations
- **Backend APIs**: 
  - `POST /api/v1/speaking/simulation/sessions` - Create new session
  - `GET /api/v1/speaking/simulation/sessions/:id` - Get session details
  - `PATCH /api/v1/speaking/simulation/sessions/:id` - Update session status
  - `GET /api/v1/speaking/simulation/sessions` - List user's sessions (with pagination)
- **Status**: Not Started
- **Estimated Effort**: 4 days
- **Dependencies**: Task 1.1
- **Notes**: Implement proper auth middleware

### Phase 2: Input Configuration

#### Task 2.1: AI Question Generation Service
- **Description**: Implement AI integration for automatic question generation
- **Backend APIs**:
  - `POST /api/v1/speaking/simulation/questions/generate` - Generate questions by topic
  - Request body: `{ part: number, topic?: string, context?: string }`
  - Response: Array of generated questions
- **Status**: Not Started
- **Estimated Effort**: 5 days
- **Dependencies**: AI service integration setup
- **Notes**: Implement context-aware Part 3 generation logic

#### Task 2.2: Manual Question Import (Dialog)
- **Description**: Build frontend dialog for manual question entry
- **Backend APIs**: Same as Task 1.2 (save to session)
- **Status**: Not Started
- **Estimated Effort**: 3 days
- **Dependencies**: Task 1.2
- **Notes**: Include real-time validation and preview

#### Task 2.3: CSV Import/Export
- **Description**: Implement CSV template download, parsing, and validation
- **Backend APIs**:
  - `GET /api/v1/speaking/simulation/templates/csv` - Download template
  - `POST /api/v1/speaking/simulation/questions/import-csv` - Upload and parse CSV
- **Status**: Not Started
- **Estimated Effort**: 4 days
- **Dependencies**: Task 1.2
- **Notes**: Frontend CSV parsing using PapaParse library

#### Task 2.4: Partial Practice Configuration
- **Description**: Implement UI for selecting which parts to practice
- **Backend APIs**: Use Task 1.2 APIs (mark parts as Bypassed)
- **Status**: Not Started
- **Estimated Effort**: 2 days
- **Dependencies**: Task 1.2
- **Notes**: Show warning when Part 2 selected without Part 3

### Phase 3: Execution Flow

#### Task 3.1: Part 1 Interface
- **Description**: Build Q&A interface with progress tracking
- **Backend APIs**:
  - `POST /api/v1/speaking/simulation/sessions/:id/parts/1/responses` - Submit Part 1 responses
  - `GET /api/v1/speaking/simulation/sessions/:id/parts/1` - Get Part 1 questions and progress
- **Status**: Not Started
- **Estimated Effort**: 4 days
- **Dependencies**: Task 1.2
- **Notes**: Auto-save responses to prevent data loss

#### Task 3.2: Part 2 Interface with Preparation
- **Description**: Build cue card display, timer, note-taking, and response input
- **Backend APIs**:
  - `POST /api/v1/speaking/simulation/sessions/:id/parts/2/responses` - Submit Part 2 response
  - `GET /api/v1/speaking/simulation/sessions/:id/parts/2` - Get Part 2 cue card
- **Status**: Not Started
- **Estimated Effort**: 5 days
- **Dependencies**: Task 1.2
- **Notes**: Implement 1-minute countdown timer with audio/visual alerts

#### Task 3.3: Part 3 Interface
- **Description**: Build discussion questions interface
- **Backend APIs**:
  - `POST /api/v1/speaking/simulation/sessions/:id/parts/3/responses` - Submit Part 3 responses
  - `GET /api/v1/speaking/simulation/sessions/:id/parts/3` - Get Part 3 questions
- **Status**: Not Started
- **Estimated Effort**: 3 days
- **Dependencies**: Task 1.2
- **Notes**: Similar to Part 1 but with longer expected responses

#### Task 3.4: Part Status Management
- **Description**: Implement part status tracking and transitions
- **Backend APIs**: Integrated into Part response submission APIs
- **Status**: Not Started
- **Estimated Effort**: 3 days
- **Dependencies**: Tasks 3.1, 3.2, 3.3
- **Notes**: Update session status based on part statuses

### Phase 4: Grading System

#### Task 4.1: Grading Mode Selection
- **Description**: Add grading mode selection to session configuration
- **Backend APIs**: Include `gradingMode` field in session creation (Task 1.2)
- **Status**: Not Started
- **Estimated Effort**: 2 days
- **Dependencies**: Task 1.2
- **Notes**: Default to "Per-Part" for beginners

#### Task 4.2: AI Grading Service Integration
- **Description**: Implement AI service for response grading
- **Backend APIs**:
  - `POST /api/v1/speaking/simulation/sessions/:id/parts/:partNum/grade` - Trigger grading
  - Grading happens automatically after part submission based on mode
- **Status**: Not Started
- **Estimated Effort**: 6 days
- **Dependencies**: AI service integration setup
- **Notes**: Implement retry logic for AI failures

#### Task 4.3: Mixed Language Detection
- **Description**: Implement Vietnamese text detection and penalty calculation
- **Backend APIs**: Integrated into grading service (Task 4.2)
- **Status**: Not Started
- **Estimated Effort**: 3 days
- **Dependencies**: Task 4.2
- **Notes**: Use language detection library or AI prompt engineering

#### Task 4.4: Grading Results Display
- **Description**: Build results dashboard with detailed feedback
- **Backend APIs**:
  - `GET /api/v1/speaking/simulation/sessions/:id/grading` - Get grading results
- **Status**: Not Started
- **Estimated Effort**: 5 days
- **Dependencies**: Task 4.2
- **Notes**: Include charts for visual score breakdown

### Phase 5: Polish & Optimization

#### Task 5.1: Auto-save & Recovery
- **Description**: Implement automatic response saving and session recovery
- **Backend APIs**: Add auto-save endpoint or use existing update endpoints
- **Status**: Not Started
- **Estimated Effort**: 3 days
- **Dependencies**: Phase 3 complete
- **Notes**: Save to localStorage + debounced server sync

#### Task 5.2: Session History & Analytics
- **Description**: Build session history page with performance analytics
- **Backend APIs**:
  - `GET /api/v1/speaking/simulation/sessions/history` - List all sessions with scores
  - `GET /api/v1/speaking/simulation/analytics` - Get performance trends
- **Status**: Not Started
- **Estimated Effort**: 4 days
- **Dependencies**: Phase 4 complete
- **Notes**: Show score progression over time

#### Task 5.3: Export Results (PDF/CSV)
- **Description**: Allow users to export session results
- **Backend APIs**:
  - `GET /api/v1/speaking/simulation/sessions/:id/export?format=pdf` - Export as PDF
  - `GET /api/v1/speaking/simulation/sessions/:id/export?format=csv` - Export as CSV
- **Status**: Not Started
- **Estimated Effort**: 3 days
- **Dependencies**: Task 5.2
- **Notes**: Use PDF generation library for detailed reports

## Non-Functional Requirements

### Performance
- Session creation: < 500ms
- AI question generation: < 5s
- AI grading: < 10s per part
- Auto-save debounce: 2s

### Scalability
- Support 1000+ concurrent sessions
- Handle 10MB CSV imports
- AI request queuing for high traffic

### Security
- User can only access their own sessions
- Input sanitization for all text fields
- Rate limiting on AI endpoints

### Usability
- Mobile-responsive design
- Keyboard shortcuts for navigation
- Progress persistence across browser sessions
- Clear error messages and recovery options

## Future Enhancements

1. **Collaborative Practice**: Pair users for peer review
2. **Custom Grading Rubrics**: Allow teachers to define scoring criteria
3. **Voice Recording Option**: Hybrid mode with both text and voice
4. **AI Conversation Partner**: Dynamic follow-up questions based on responses
5. **Topic Prediction Algorithm**: Suggest trending IELTS topics
