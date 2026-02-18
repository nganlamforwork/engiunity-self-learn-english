# Speaking Simulation - API Reference

## Base URL
```
/api/v1/speaking
```

## Authentication
All endpoints require JWT: `Authorization: Bearer <token>`

## Core Endpoints

### Session Management

#### `POST /sessions`
Create new session.

**Request**:
```json
{
  "gradingMode": "per-part" | "final",
  "selectedParts": { "part1": true, "part2": true, "part3": false },
  "questionsSource": "ai-generated" | "manual",
  "configuration": {
    "part1Topic": "Work",
    "part2And3Topic": "People"
  }
}
```

**Response** (201):
```json
{
  "sessionId": "uuid",
  "sessionStatus": "In Progress",
  "parts": [...],
  "createdAt": "2024-01-15T10:00:00Z"
}
```

#### `GET /sessions/:id`
Get session details with questions, responses, grading.

#### `GET /sessions`
List user sessions with pagination.

**Query**: `?page=1&limit=20&status=Completed&sortBy=createdAt`

### Question Generation

#### `POST /questions/generate`
Generate questions via AI.

**Request**:
```json
{
  "part": 1 | 2 | 3,
  "topic": "Technology",
  "context": "Part 2 cue card text", // Required for Part 3
  "count": 8
}
```

#### `GET /templates/csv`
Download CSV template.

#### `POST /questions/import-csv`
Upload CSV file (multipart/form-data, max 10MB).

**Response**:
```json
{
  "success": true,
  "questionSet": {...},
  "validation": {
    "totalRows": 20,
    "validRows": 18,
    "errors": [{"row": 5, "field": "part", "message": "Invalid part number"}]
  }
}
```

### Part Execution

#### `POST /sessions/:id/parts/:partNum/start`
Start a part (status → Doing).

#### `GET /sessions/:id/parts/:partNum`
Get part questions and current responses.

#### `POST /sessions/:id/parts/:partNum/responses`
Submit part responses.

**For Part 1/3**:
```json
{
  "responses": [
    {"questionId": "q1", "responseText": "I work as a..."}
  ]
}
```

**For Part 2**:
```json
{
  "notes": "Optional prep notes",
  "mainResponse": "The person who inspired me..."
}
```

**Response**:
```json
{
  "partNumber": 1,
  "status": "Done",
  "grading": {...} // If per-part mode
}
```

#### `PATCH /sessions/:id/parts/:partNum/auto-save`
Auto-save progress (debounced from FE).

### Grading

#### `POST /sessions/:id/parts/:partNum/grade`
Trigger grading (usually automatic).

**Response** (202):
```json
{
  "gradingStatus": "Processing",
  "estimatedCompletionTime": "2024-01-15T10:05:00Z"
}
```

#### `GET /sessions/:id/grading`
Get grading results.

**Query**: `?partNumber=1` (optional)

**Response**:
```json
{
  "overallBand": 6.5,
  "parts": [
    {
      "partNumber": 1,
      "overallBand": 6.0,
      "criteria": {
        "fluencyCoherence": {
          "score": 6.0,
          "feedback": "...",
          "strengths": ["..."],
          "improvements": ["..."]
        },
        "lexicalResource": {...},
        "grammar": {...}
      },
      "vietnameseDetection": {
        "vietnameseWords": ["nhà hàng"],
        "penaltyApplied": -0.5,
        "feedback": "..."
      },
      "generalFeedback": "..."
    }
  ]
}
```

### Analytics

#### `GET /sessions/history`
Get session history with stats.

#### `GET /analytics`
Performance analytics.

**Query**: `?timeRange=30d`

**Response**:
```json
{
  "overallProgress": {
    "currentBand": 6.5,
    "previousBand": 6.0,
    "change": 0.5
  },
  "criteriaBreakdown": {...},
  "recommendations": ["Practice Part 3 more", "..."]
}
```

### Export

#### `GET /sessions/:id/export`
Export session results.

**Query**: `?format=pdf&includeResponses=true`

Returns PDF or CSV file.

## Data Models

```typescript
enum PartStatus {
  PENDING = 'Pending',
  BYPASSED = 'Bypassed',
  DOING = 'Doing',
  DONE = 'Done',
  MARKED = 'Marked'
}

enum SessionStatus {
  IN_PROGRESS = 'In Progress',
  PARTIALLY_COMPLETED = 'Partially Completed',
  COMPLETED = 'Completed'
}

interface Session {
  sessionId: string;
  userId: string;
  gradingMode: 'per-part' | 'final';
  sessionStatus: SessionStatus;
  parts: Part[];
  overallBand?: number;
  createdAt: string;
  completedAt?: string;
}

interface Part {
  partNumber: 1 | 2 | 3;
  status: PartStatus;
  questions?: Question[];
  cueCard?: CueCard;
  responses?: Response[];
  grading?: PartGrading;
}
```

## Error Codes

| Code | Message |
|------|---------|
| `SPEAKING_001` | Session not found |
| `SPEAKING_002` | Unauthorized access |
| `SPEAKING_003` | Invalid part number |
| `SPEAKING_004` | Part not available yet |
| `SPEAKING_007` | Missing responses |
| `SPEAKING_008` | AI service error |

## Rate Limits

- Question Generation: 10/min
- Grading: 5/min
- Session Management: 30/min
- Other: 60/min
