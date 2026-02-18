# Speaking Practice Feature Suite

## Overview

The Speaking Practice feature suite provides a comprehensive learning path for ESL learners to improve their speaking skills through multiple interaction modes. The system employs a scaffolded approach, starting with typing-based practice (Typing for Speaking methodology) and progressing to voice-based conversations.

## Product Philosophy

### Learning Approach

The system offers diverse practice modes tailored to different learning objectives:

- **Typing-based Practice** (Simulation & Chat): Implements "Typing for Speaking" methodology where learners type their responses to focus entirely on idea generation and language logic without pronunciation or psychological pressure.
- **Voice-based Practice** (Dialogue): Focuses on speaking reflexes and intonation (future development).

### Role of Simulation Mode

**Purpose**: Acts as scaffolding for beginners to build English thinking habits and rapidly draft ideas.

**Technical Benefits**:
- Text processing significantly reduces AI token costs compared to audio processing
- Easier error analysis for grammar and vocabulary mistakes
- Lower barrier to entry for speaking practice

## Target Users

1. **Cost-conscious learners**: Users who want to minimize AI token consumption
2. **Idea generation strugglers**: Learners who experience mental blocks during speaking
3. **Speaking beginners**: Learners transitioning from passive skills (reading/listening) to active speaking

## Feature Modules

### 1. Simulation Mode [PRIORITY - Phase 1]

**Mechanism**: Typing-based input  
**Interface**: Test-like UI with one-directional flow  
**Flow**: Question prompt → User types answer → Submit  
**Status**: Primary implementation focus

**Key Documents**:
- [Simulation Mode Specification](./simulation-mode.md)
- [Input Configuration](./input-configuration.md)
- [Grading System](./grading-system.md)
- [Status Management](./status-management.md)

### 2. Chat Practice [COMING SOON - Phase 2]

**Mechanism**: Typing-based input  
**Interface**: Chat UI with bidirectional conversation  
**Flow**: Interactive text-based dialogue with AI  
**Status**: Mock page implementation only

### 3. Dialogue Mode [COMING SOON - Phase 3]

**Mechanism**: Voice-to-Voice  
**Interface**: Real-time voice conversation UI  
**Flow**: Simulates real-life spoken dialogue  
**Status**: Mock page implementation only

## System Architecture

### High-Level Components

```mermaid
graph TD
    A[User Interface] --> B{Practice Mode Selection}
    B --> C[Simulation Mode]
    B --> D[Chat Practice]
    B --> E[Dialogue Mode]
    
    C --> F[Input Configuration]
    F --> G[AI Auto-Generate]
    F --> H[Manual Import]
    
    C --> I[Execution Engine]
    I --> J[Part 1: Q&A]
    I --> K[Part 2: Cue Card]
    I --> L[Part 3: Discussion]
    
    C --> M[Grading System]
    M --> N[Per-Part Grading]
    M --> O[Final Grading]
    
    M --> P[AI Scoring Service]
    P --> Q[Fluency & Coherence]
    P --> R[Lexical Resource]
    P --> S[Grammar]
```

### Data Flow

1. **Configuration Phase**: User selects or generates question sets
2. **Execution Phase**: User completes test parts sequentially
3. **Grading Phase**: AI evaluates responses based on speaking criteria
4. **Review Phase**: User reviews scores and feedback

## Technical Stack Requirements

### Frontend Components
- Test configuration dialogs
- Question import/export utilities
- Multi-part test interface with progress tracking
- Real-time status management
- Results dashboard with detailed feedback

### Backend Services
- Question generation service (AI integration)
- Response grading service (AI integration)
- Session state management
- CSV import/export processing
- Template management

### AI Integration
- Question generation based on topics
- Part 3 context-aware question generation
- Multi-criteria response grading
- Mixed language detection and penalty calculation

## Implementation Priority

### Phase 1: Core Simulation Mode
1. ✅ Input configuration (AI generation + manual import)
2. ✅ Sequential execution flow
3. ✅ Status management system
4. ✅ Grading engine integration

### Phase 2: Enhanced Features
1. ⏳ Chat practice mode
2. ⏳ Advanced analytics
3. ⏳ Performance tracking

### Phase 3: Voice Integration
1. ⏳ Voice-to-voice dialogue mode
2. ⏳ Pronunciation assessment
3. ⏳ Real-time feedback

## Success Metrics

- User completion rate per session
- Average score improvement over time
- Token cost per session vs. voice-based alternatives
- User retention and practice frequency

## Related Documentation

- [Simulation Mode Details](./simulation-mode.md) - Complete specification of typing-based test mode
- [Input Configuration](./input-configuration.md) - Question generation and import mechanisms
- [Grading System](./grading-system.md) - AI-powered evaluation criteria
- [Status Management](./status-management.md) - Part and session state handling
- [API Reference](./api-reference.md) - Backend endpoints specification

## Notes

- All AI grading is adapted for text input but uses speaking assessment criteria
- Pronunciation scoring is bypassed; final score averages only 3 criteria (noted in UI)
- Minor typos are ignored to account for fast typing
- Mixed Vietnamese-English input is allowed but penalized in scoring
