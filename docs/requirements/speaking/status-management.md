# Status Management - State Tracking System

## Overview

The Speaking Simulation system uses a two-level status architecture to precisely track progress: **Part Status** (individual part state) and **Session Status** (overall test state). This dual-layer approach enables accurate UI rendering, API logic, and user experience flows.

## Part Status

Tracks the state of each individual part (Part 1, 2, or 3) throughout the session lifecycle.

### Status Definitions

| Status | Description | Trigger | User Can |
|--------|-------------|---------|----------|
| **Pending** | Not started yet, waiting | Session creation; previous part incomplete | View part numberOnly |
| **Bypassed** | User chose to skip | User deselected in configuration | View "Skipped" label |
| **Doing** | Currently in progress | User clicked "Start Part" | Answer questions |
| **Done** | Submitted, awaiting grading | User submitted all responses | View "Grading..." |
| **Marked** | Graded with results | AI grading completed | View scores/feedback |

### State Transition Diagram

```mermaid
stateDiagram-v2
    [*] --> Pending: Session created
    Pending --> Bypassed: User skips part
    Pending --> Doing: User starts part
    Doing --> Done: User submits part
    Done --> Marked: AI grading complete
    
    Bypassed --> [*]
    Marked --> [*]
    
    note right of Bypassed
        No further transitions
        Excluded from grading
    end note
    
    note right of Marked
        Final state
        User can review
    end note
```

### Business Rules

**Sequential Progression**:
```typescript
function canStartPart(
  sessionParts: Part[],
  targetPartNumber: number
): boolean {
  // Part 1 can always start
  if (targetPartNumber === 1) return true;
  
  // For other parts, previous part must be Done/Marked/Bypassed
  const previousPart = sessionParts.find(p => p.partNumber === targetPartNumber - 1);
  
  return ['Done', 'Marked', 'Bypassed'].includes(previousPart.status);
}
```

**Cannot Skip Required Parts**:
- Part 2 selected → Part 3 warning (but allowed)
- Part 3 selected without Part 2 → Error (not allowed)

### Part Status Updates

#### Frontend State Management

```typescript
interface PartState {
  partNumber: 1 | 2 | 3;
  status: PartStatus;
  questions?: Question[];
  responses?: Response[];
  grading?: PartGrading;
  
  // Metadata
  startedAt?: string;
  submittedAt?: string;
  gradedAt?: string;
  
  // Progress tracking
  currentQuestionIndex?: number; // For Part 1 & 3
  preparationTimeRemaining?: number; // For Part 2
  wordCount?: number;
}
```

#### API Synchronization

**Status Change Events**:

1. **Pending → Doing**:
   - Trigger: `POST /api/v1/speaking/sessions/:id/parts/:num/start`
   - Update: `startedAt` timestamp
   - UI: Unlock question input fields

2. **Doing → Done**:
   - Trigger: `POST /api/v1/speaking/sessions/:id/parts/:num/responses`
   - Update: `submittedAt` timestamp, store responses
   - UI: Show "Grading in progress..." spinner

3. **Done → Marked** (Per-Part Mode):
   - Trigger: AI grading completion
   - Update: `gradedAt` timestamp, store grading results
   - UI: Show results dialog, unlock next part

4. **Pending → Bypassed**:
   - Trigger: Session creation with parts deselected
   - Update: No timestamps
   - UI: Show "Skipped" label

### UI Indicators by Status

```typescript
function renderPartStatusBadge(status: PartStatus) {
  switch (status) {
    case 'Pending':
      return <Badge variant="default">Not Started</Badge>;
    case 'Bypassed':
      return <Badge variant="secondary">Skipped</Badge>;
    case 'Doing':
      return <Badge variant="info">In Progress</Badge>;
    case 'Done':
      return (
        <Badge variant="warning">
          <Loader className="animate-spin" /> Grading...
        </Badge>
      );
    case 'Marked':
      return <Badge variant="success">Completed</Badge>;
  }
}
```

## Session Status

Tracks the overall state of the entire speaking test session.

### Status Definitions

| Status | Description | Condition | User Can |
|--------|-------------|-----------|----------|
| **In Progress** | Test ongoing | At least one part is Pending/Doing | Continue test |
| **Partially Completed** | User done, AI processing | All active parts Done, none Marked | Wait for results |
| **Completed** | Fully graded | All active parts Marked | View full results |

### Calculation Logic

```typescript
function calculateSessionStatus(parts: Part[]): SessionStatus {
  // Filter out bypassed parts
  const activeParts = parts.filter(p => p.status !== 'Bypassed');
  
  // Check if any part is still in progress
  const hasInProgress = activeParts.some(p => 
    p.status === 'Pending' || p.status === 'Doing'
  );
  
  if (hasInProgress) {
    return 'In Progress';
  }
  
  // Check if all are done but not graded
  const allDone = activeParts.every(p => p.status === 'Done');
  
  if (allDone) {
    return 'Partially Completed'; // Waiting for AI
  }
  
  // Check if all are marked
  const allMarked = activeParts.every(p => p.status === 'Marked');
  
  if (allMarked) {
    return 'Completed';
  }
  
  // Mixed state (some marked, some done) - per-part grading mode
  return 'In Progress';
}
```

### Session Status Examples

#### Example 1: Full Test, Per-Part Grading

```typescript
// Initial state
{
  sessionStatus: 'In Progress',
  parts: [
    { partNumber: 1, status: 'Pending' },
    { partNumber: 2, status: 'Pending' },
    { partNumber: 3, status: 'Pending' }
  ]
}

// After completing Part 1
{
  sessionStatus: 'In Progress', // Still parts to do
  parts: [
    { partNumber: 1, status: 'Marked' }, // Graded immediately
    { partNumber: 2, status: 'Doing' }, // Started
    { partNumber: 3, status: 'Pending' }
  ]
}

// After completing all parts
{
  sessionStatus: 'Completed',
  parts: [
    { partNumber: 1, status: 'Marked' },
    { partNumber: 2, status: 'Marked' },
    { partNumber: 3, status: 'Marked' }
  ],
  overallBand: 6.5
}
```

#### Example 2: Full Test, Final Grading

```typescript
// After submitting all parts
{
  sessionStatus: 'Partially Completed', // Waiting for AI
  parts: [
    { partNumber: 1, status: 'Done' },
    { partNumber: 2, status: 'Done' },
    { partNumber: 3, status: 'Done' }
  ]
}

// After AI grading completes
{
  sessionStatus: 'Completed',
  parts: [
    { partNumber: 1, status: 'Marked' },
    { partNumber: 2, status: 'Marked' },
    { partNumber: 3, status: 'Marked' }
  ],
  overallBand: 6.5
}
```

#### Example 3: Partial Practice (Part 1 Only)

```typescript
// Initial state
{
  sessionStatus: 'In Progress',
  parts: [
    { partNumber: 1, status: 'Doing' },
    { partNumber: 2, status: 'Bypassed' },
    { partNumber: 3, status: 'Bypassed' }
  ]
}

// After completing Part 1
{
  sessionStatus: 'Completed', // No more active parts
  parts: [
    { partNumber: 1, status: 'Marked' },
    { partNumber: 2, status: 'Bypassed' },
    { partNumber: 3, status: 'Bypassed' }
  ],
  overallBand: 6.0 // Based only on Part 1
}
```

### UI Rendering by Session Status

```typescript
function renderSessionUI(session: Session) {
  switch (session.sessionStatus) {
    case 'In Progress':
      return (
        <div>
          <h2>Continue Your Test</h2>
          <Button onClick={navigateToCurrentPart}>
            Resume Test
          </Button>
          <Progress value={calculateProgress(session.parts)} />
        </div>
      );
      
    case 'Partially Completed':
      return (
        <div>
          <Alert variant="info">
            <Loader className="animate-spin" />
            Your test is being graded. This usually takes 1-2 minutes.
          </Alert>
          <AutoRefresh interval={5000} /> {/* Poll for updates */}
        </div>
      );
      
    case 'Completed':
      return (
        <div>
          <h2>Test Complete!</h2>
          <BandScoreBadge score={session.overallBand} />
          <Button onClick={viewResults}>
            View Detailed Results
          </Button>
        </div>
      );
  }
}
```

## State Persistence

### Auto-save Strategy

**Purpose**: Prevent data loss from browser crashes or accidental navigation.

**Implementation**:
```typescript
// Frontend: Debounced auto-save
const autoSaveResponses = debounce(async (responses: Response[]) => {
  await fetch(`/api/v1/speaking/sessions/${sessionId}/parts/${partNum}/auto-save`, {
    method: 'PATCH',
    body: JSON.stringify({ responses })
  });
}, 2000); // Save 2 seconds after user stops typing
```

**Backend**: Store draft responses with timestamps:
```typescript
interface DraftResponse {
  questionId: string;
  responseText: string;
  lastUpdated: string;
  wordCount: number;
  isDraft: true;
}
```

### Session Recovery

**On Browser Refresh**:
1. Frontend checks `localStorage` for session ID
2. Fetches session from API: `GET /api/v1/speaking/sessions/:id`
3. Restores user to correct part based on status
4. Loads draft responses if available

**Recovery Flow**:
```typescript
async function recoverSession() {
  const sessionId = localStorage.getItem('activeSessionId');
  
  if (!sessionId) return null;
  
  const session = await fetchSession(sessionId);
  
  // Find current part
  const currentPart = session.parts.find(p => p.status === 'Doing');
  
  if (currentPart) {
    // Restore to current part
    return {
      session,
      currentPart,
      draftResponses: currentPart.responses || []
    };
  }
  
  // Find next pending part
  const nextPart = session.parts.find(p => p.status === 'Pending');
  
  return {
    session,
    currentPart: nextPart,
    draftResponses: []
  };
}
```

## Status Polling (Final Grading Mode)

**Challenge**: User submits all parts, AI grading takes time.

**Solution**: Poll backend for status updates.

```typescript
function usePollGradingStatus(sessionId: string, interval = 5000) {
  const [session, setSession] = useState<Session | null>(null);
  
  useEffect(() => {
    if (session?.sessionStatus !== 'Partially Completed') {
      return; // Stop polling if not waiting for grading
    }
    
    const pollInterval = setInterval(async () => {
      const updated = await fetchSession(sessionId);
      setSession(updated);
      
      if (updated.sessionStatus === 'Completed') {
        // Show success notification
        toast.success('Your test has been graded!');
        clearInterval(pollInterval);
      }
    }, interval);
    
    return () => clearInterval(pollInterval);
  }, [session, sessionId]);
  
  return session;
}
```

## Task Breakdown

### Task: Part Status Management Logic
- **Order**: 1
- **Description**: Implement part status transitions and validation
- **Backend APIs**: All part-related endpoints
- **Status**: ⏳ Not Started
- **Effort**: 3 days

### Task: Session Status Calculation
- **Order**: 2
- **Description**: Build session status calculation and UI updates
- **Backend APIs**: Session retrieval endpoints
- **Status**: ⏳ Not Started
- **Effort**: 2 days

### Task: Auto-save Implementation
- **Order**: 3
- **Description**: Implement debounced auto-save for draft responses
- **Backend APIs**: `PATCH /api/v1/speaking/sessions/:id/parts/:num/auto-save`
- **Status**: ⏳ Not Started
- **Effort**: 3 days
- **Notes**: Use localStorage as backup

### Task: Session Recovery
- **Order**: 4
- **Description**: Build session recovery for browser refresh
- **Backend APIs**: `GET /api/v1/speaking/sessions/:id`
- **Status**: ⏳ Not Started
- **Effort**: 2 days

### Task: Status Polling System
- **Order**: 5
- **Description**: Implement polling for "Partially Completed" sessions
- **Backend APIs**: Same as session retrieval
- **Status**: ⏳ Not Started
- **Effort**: 2 days
- **Notes**: Use exponential backoff to reduce server load
