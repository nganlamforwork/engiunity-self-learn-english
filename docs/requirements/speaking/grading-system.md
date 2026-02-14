# Grading System - AI-Powered Assessment

## Overview

The Grading System evaluates user responses using AI, adapted from IELTS Speaking assessment criteria for text-based input. Despite the typing format, the system maintains speaking-standard evaluation to prepare users for actual voice tests.

## Grading Mode Selection

Users choose their grading approach during session configuration.

### Mode 1: Per-Part Grading (Rolling Assessment)

**Behavior**: Grade each part immediately after submission.

**Flow**:
```
Part 1 → Submit → AI Grades → View Feedback → Acknowledge → Part 2
Part 2 → Submit → AI Grades → View Feedback → Acknowledge → Part 3
Part 3 → Submit → AI Grades → View Feedback → Session Complete
```

**Use Cases**:
- Learning mode (focus on improvement)
- Beginners who need immediate feedback
- Practice sessions with specific area focus

**Advantages**:
- Immediate error correction
- Progressive learning
- Less overwhelming feedback

**Disadvantages**:
- Interrupts thinking flow
- Longer overall session time (due to feedback review)

### Mode 2: Final Grading (Comprehensive Assessment)

**Behavior**: Grade all parts together after completing entire test.

**Flow**:
```
Part 1 → Part 2 → Part 3 → Submit All → AI Grades → View Full Results
```

**Use Cases**:
- Test simulation (exam prep)
- Advanced learners
- Full-length practice tests

**Advantages**:
- Continuous thinking flow
- Simulates real test pressure
- Comprehensive overview of performance

**Disadvantages**:
- Delayed feedback
- Can be overwhelming for beginners

### UI Configuration

```typescript
interface GradingModeSelector {
  mode: 'per-part' | 'final';
  description: string;
  icon: React.ReactNode;
  recommended: 'beginner' | 'advanced';
}
```

**UI Component**:
```
┌────────────────────────────────────────┐
│ Choose Grading Mode                    │
├────────────────────────────────────────┤
│ ⚪ Per-Part Grading                    │
│    Get feedback after each part        │
│    ✓ Best for learning                 │
│    ✓ Immediate error correction        │
│    [RECOMMENDED FOR BEGINNERS]         │
│                                        │
│ ⚪ Final Grading                       │
│    Get feedback after completing all   │
│    ✓ Simulates real test               │
│    ✓ Continuous flow                   │
│    [RECOMMENDED FOR EXAM PREP]         │
└────────────────────────────────────────┘
```

## AI Assessment Criteria

### Adapted for Text Input

IELTS Speaking has 4 criteria, but pronunciation cannot be assessed via text:

| Criterion | Weight | Status | Adaptation |
|-----------|--------|--------|------------|
| Fluency & Coherence | 33.3% | ✅ Active | Analyzes discourse markers, idea flow |
| Lexical Resource | 33.3% | ✅ Active | Assesses vocabulary range & accuracy |
| Grammatical Range & Accuracy | 33.3% | ✅ Active | Reviews syntax & correctness |
| Pronunciation | 0% | ❌ Bypassed | Not applicable for text |

**Final Score Calculation**:
```
Overall Band = (Fluency + Lexical + Grammar) / 3
```

> **UI Note**: Results page must clearly show "Pronunciation: N/A (Text Mode)"

### Criterion 1: Fluency & Coherence

**What it assesses**:
- Logical progression of ideas
- Use of discourse markers (however, therefore, in addition)
- Cohesive devices (pronoun references, linking words)
- Idea development completeness

**Band Descriptors (adapted for text)**:

**Band 7-9**:
- Clear, logical idea progression
- Wide range of discourse markers used naturally
- Fully developed ideas with supporting details
- Seamless paragraph transitions

**Band 5-6**:
- Generally coherent ideas
- Basic discourse markers present
- Some ideas underdeveloped
- Occasional jumps in logic

**Band 3-4**:
- Disjointed ideas
- Limited or repetitive discourse markers
- Incomplete thoughts
- Difficult to follow

**Example AI Feedback**:
```
Fluency & Coherence: 6.5

Strengths:
- Good use of connectors: "however", "in addition", "on the other hand"
- Clear topic sentences in each paragraph
- Ideas generally flow logically

Improvements:
- Some abrupt transitions between ideas (paragraph 2→3)
- Could develop the point about technology more fully
- Try using more sophisticated linking: "Furthermore", "Consequently"
```

### Criterion 2: Lexical Resource

**What it assesses**:
- Vocabulary range (variety of words/phrases)
- Precision and appropriateness
- Collocations and idiomatic expressions
- Ability to paraphrase

**Band Descriptors**:

**Band 7-9**:
- Wide vocabulary with precise word choice
- Natural collocations and idioms
- Effective paraphrasing
- Minimal errors that don't impede meaning

**Band 5-6**:
- Adequate vocabulary for the topic
- Some attempts at less common vocabulary
- Basic collocations, limited idioms
- Some errors but meaning clear

**Band 3-4**:
- Limited vocabulary range
- Basic words only, repetitive
- Frequent errors affecting meaning
- No sophisticated vocabulary attempts

**Typo Tolerance**:
```typescript
// These are IGNORED (typing speed errors):
- "teh" → "the"
- "recieve" → "receive"
- "occured" → "occurred"

// These ARE penalized (vocabulary errors):
- "It made me very happy" (repetitive vocabulary)
- "The situation was very good" (imprecise)
- "I feeled happy" (word formation error)
```

**Example AI Feedback**:
```
Lexical Resource: 6.0

Strengths:
- Good topic-specific vocabulary: "commute", "work-life balance"
- Attempted less common phrases: "reap the benefits"

Improvements:
- Repetitive use of "good" (5 times) - try: beneficial, advantageous, positive
- Imprecise word choice: "The weather is nice" → "The weather is pleasant/mild"
- Strengthen collocations: "make a decision" instead of "do a decision"

Suggestions:
Consider synonyms: 
- "important" → crucial, vital, significant
- "like" → enjoy, appreciate, fond of
```

### Criterion 3: Grammatical Range & Accuracy

**What it assesses**:
- Variety of sentence structures
- Tense usage accuracy
- Complex sentence construction
- Error frequency and severity

**Band Descriptors**:

**Band 7-9**:
- Wide range of structures used accurately
- Complex sentences with subordinate clauses
- Appropriate tense usage throughout
- Minimal errors, mostly slips

**Band 5-6**:
- Mix of simple and complex sentences
- Generally good tense control
- Some errors in complex structures
- Errors don't impede communication

**Band 3-4**:
- Predominantly simple sentences
- Limited structure variety
- Frequent grammatical errors
- Errors sometimes impede meaning

**Example AI Feedback**:
```
Grammatical Range & Accuracy: 6.5

Strengths:
- Good variety: simple, compound, and complex sentences
- Correct use of present perfect: "I have worked here for 5 years"
- Conditional structures: "If I had more time, I would travel"

Improvements:
- Tense inconsistency: "I worked there and I am enjoying it" (past→present)
- Article errors: "I want to be teacher" → "a teacher"
- Subject-verb agreement: "He don't know" → "He doesn't know"

Error Analysis:
Errors: 8 in 250 words (3.2% error rate)
Severity: Mostly minor, 2 errors affected clarity
```

## Special Grading Features

### Mixed Language Detection

**Purpose**: Detect Vietnamese words and apply appropriate penalties while providing constructive feedback.

**Detection Method**:
```typescript
interface LanguageDetection {
  method: 'ai-based' | 'dictionary-based';
  confidence: number;
  detectedWords: {
    word: string;
    position: number;
    context: string;
  }[];
}
```

**Penalty Tiers**:

| Vietnamese Words | Penalty | Severity | Feedback |
|------------------|---------|----------|----------|
| 1-2 words | -0.5 band | Minor | Gentle reminder with translations |
| 3-5 words | -1.0 band | Moderate | Strong suggestion to use English |
| 6-10 words | -1.5 band | Severe | Major deduction, review needed |
| 11+ words | -2.0 band | Critical | Response not suitable for assessment |

**Calculation**:
```typescript
function calculateMixedLanguagePenalty(
  vietnameseWordCount: number,
  totalWords: number
): number {
  if (vietnameseWordCount === 0) return 0;
  
  if (vietnameseWordCount <= 2) return -0.5;
  if (vietnameseWordCount <= 5) return -1.0;
  if (vietnameseWordCount <= 10) return -1.5;
  return -2.0;
}
```

**Application**:
- Penalty applied proportionally across all criteria
- Lexical Resource receives double penalty
- Detailed feedback with suggested translations

**Example Feedback**:
```json
{
  "vietnameseDetection": {
    "vietnameseWords": ["nhà hàng", "rất đẹp", "ngon"],
    "vietnameseWordCount": 3,
    "totalWords": 150,
    "penaltyApplied": -1.0,
    "feedback": "You used 3 Vietnamese words: 'nhà hàng' (restaurant), 'rất đẹp' (very beautiful), 'ngon' (delicious). This reduces your overall score by 1.0 band. Try to express all ideas in English for better practice."
  },
  "adjustedScores": {
    "fluencyCoherence": {
      "raw": 6.5,
      "adjusted": 6.0,
      "penalty": -0.5
    },
    "lexicalResource": {
      "raw": 6.0,
      "adjusted": 5.0,
      "penalty": -1.0
    },
    "grammar": {
      "raw": 6.5,
      "adjusted": 6.0,
      "penalty": -0.5
    }
  }
}
```

## Grading Output Structure

### Part Grading Response

```typescript
interface PartGrading {
  partNumber: 1 | 2 | 3;
  overallBand: number; // 0-9 scale, 0.5 increments
  criteria: {
    fluencyCoherence: CriterionScore;
    lexicalResource: CriterionScore;
    grammar: CriterionScore;
  };
  vietnameseDetection?: MixedLanguageAnalysis;
  generalFeedback: string;
  gradedAt: string; // ISO 8601
}

interface CriterionScore {
  score: number;
  feedback: string; // Overall assessment
  strengths: string[]; // 2-4 specific strengths
  improvements: string[]; // 3-5 specific areas to improve
  examples?: {
    good: string[]; // Example from user's response
    improved: string[]; // Suggested improvement
  }[];
}
```

### Session Grading Response

```typescript
interface SessionGrading {
  sessionId: string;
  overallBand: number; // Average of all completed parts
  parts: PartGrading[];
  summary: {
    strongestCriterion: {
      name: string;
      averageScore: number;
    };
    weakestCriterion: {
      name: string;
      averageScore: number;
    };
    improvementPriorities: string[];
    estimatedSpeakingBand: number; // Predicted band if done with voice
  };
  completedAt: string;
}
```

## Task Breakdown

### Task: Grading Mode Configuration UI
- **Order**: 1
- **Description**: Build grading mode selector with clear explanations
- **Backend APIs**: Session creation endpoint includes `gradingMode` field
- **Status**: ⏳ Not Started
- **Effort**: 2 days

### Task: AI Grading Service Integration
- **Order**: 2
- **Description**: Integrate AI for response evaluation with retry logic
- **Backend APIs**: `POST /api/v1/speaking/sessions/:id/parts/:num/grade`
- **Status**: ⏳ Not Started
- **Effort**: 6 days
- **Notes**: Implement prompt engineering for consistent grading

### Task: Mixed Language Detection
- **Order**: 3
- **Description**: Implement Vietnamese word detection and penalty system
- **Backend APIs**: Integrated into grading service
- **Status**: ⏳ Not Started
- **Effort**: 3 days
- **Notes**: Consider using language detection library

### Task: Grading Results UI
- **Order**: 4
- **Description**: Build comprehensive results dashboard with charts
- **Backend APIs**: `GET /api/v1/speaking/sessions/:id/grading`
- **Status**: ⏳ Not Started
- **Effort**: 5 days
- **Notes**: Include visual score breakdown and detailed feedback

### Task: Feedback Display System
- **Order**: 5
- **Description**: Create UI for showing strengths, improvements, and examples
- **Backend APIs**: Uses grading response data
- **Status**: ⏳ Not Started
- **Effort**: 3 days
- **Notes**: Make feedback actionable and easy to understand
