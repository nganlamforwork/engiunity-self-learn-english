# Multiple API Key Management

## Document Overview

This document specifies how users can add and manage **up to 3 Google AI API keys** for improved reliability and quota management. It includes priority-based ordering, retry modes (First Only vs Retry in Order), per-key usage tracking, and automatic failover logic.

**Scope**: Add/edit/delete keys, priority ordering, retry mode configuration, retry execution logic, per-key usage tracking

**Related Documents**:
- See [1-user-management.md](./1-user-management.md) for initial API key setup and model selection
- See [3-usage-limits.md](./3-usage-limits.md) for token limit enforcement
- See [constants-and-enums.md](./constants-and-enums.md) for all enum definitions

> [!NOTE]
> **Database Architecture**: All AI configuration, usage history, and alerts are stored in **MongoDB** (flexible schema). User accounts and authentication are in **PostgreSQL** (relational integrity). See [README.md](./README.md#database-architecture) for details.

---

> [!NOTE]
> **Constants & Enums**: All string values (retry modes, error codes, etc.) MUST be implemented as enums/constants. See [constants-and-enums.md](./constants-and-enums.md).

> [!NOTE]
> **Document Purpose**: This document is for brainstorming and describing requirements before implementation. The focus is on defining what needs to be built. The actual implementation may use different approaches or structures based on technical constraints and best practices discovered during development.

---

## Overview

Users can add up to **3 Google AI API keys** to improve reliability and manage quota limits across multiple keys. This feature provides priority-based failover and two retry modes for handling API key failures.

**Key Features**:
- Support for up to 3 API keys per user
- Priority ordering (1, 2, 3) with drag-and-drop reordering
- Custom labels for each key (e.g., "Personal", "Work", "Backup")
- Two retry modes: "First Only" (fast, no failover) and "Retry in Order" (reliable, automatic failover)
- Per-key usage tracking and status monitoring
- Independent key validation

---

## Feature 1: Adding and Managing API Keys

### Overview

Users can add multiple Google AI API keys (up to 3) with custom labels and view comprehensive key status information.

### UI Requirements

#### Minimum Required Components

**API Key List** Display:
- Card/list view for each API key showing:
  - Drag handle icon (☰) for reordering
  - Label (editable)
  - Masked API key (e.g., "AIza...xY2Z" - show first 4 and last 4 characters)
  - Priority number (1, 2, or 3)
  - Validation status indicator (✓ Valid / ✗ Invalid)
  - Last used timestamp (e.g., "2 hours ago", "Never")
  - Last validated timestamp
  - Action buttons: [Edit] [Delete]

**Add New Key Form**:
- "Add API Key" button (disabled if 3 keys already exist)
- Modal/form with:
  - API Key input field (password field type for security, masked input)
  - Label input field (text, optional, max 50 characters)
  - [Validate] button (checks key validity before saving)
  - [Cancel] [Save] buttons

**Key Counter**:
- Display current/max keys: "2/3 keys configured"

**UI Mockup**:
```
┌─────────────────────────────────────────┐
│ Google AI API Keys                      │
├─────────────────────────────────────────┤
│ ☰ Personal (Priority 1)                │
│   AIza...xY2Z • Last used: 2 hours ago │
│   ✓ Valid • [Edit] [Delete]            │
│                                         │
│ ☰ Work (Priority 2)                    │
│   AIza...aB3C • Last used: 1 day ago   │
│   ✓ Valid • [Edit] [Delete]            │
│                                         │
│ ☰ Backup (Priority 3)                  │
│   AIza...dE4F • Last used: Never       │
│   ✓ Valid • [Edit] [Delete]            │
│                                         │
│ [+ Add API Key] (3/3 used)             │
└─────────────────────────────────────────┘
```

**Add Key Modal**:
```
┌─────────────────────────────────────────┐
│ Add New API Key                    [×] │
├─────────────────────────────────────────┤
│ API Key:                                │
│ ┌─────────────────────────────────┐   │
│ │ •••••••••••••••••••             │   │
│ └─────────────────────────────────┘   │
│                                         │
│ Label (optional):                       │
│ ┌─────────────────────────────────┐   │
│ │ Personal                        │   │
│ └─────────────────────────────────┘   │
│                                         │
│ ℹ️ Your API key will be encrypted     │
│    and never exposed in plain text.    │
│                                         │
│ [Cancel]              [Validate & Add│
└─────────────────────────────────────────┘
```

#### Responsive Behavior

**Desktop**: Side-by-side card

s or list view with drag handles

**Mobile**:
- Stack cards vertically
- Swipe gestures for delete
- Long-press for drag-to-reorder
- Modal/bottom sheet for adding keys

**Loading States**:
- Skeleton loaders while fetching keys
- Spinner during key validation (may take 2-3 seconds)
- Loading state during delete operation

**Error States**:
- Show error if keys fail to load
- Show validation error if key is invalid
- Show error if max keys (3) already exist

#### Accessibility

- All buttons keyboard navigable
- Drag-and-drop also works with keyboard (arrow keys + space)
- Screen reader announces key count and validation status
- ARIA labels for all interactive elements

### Behavior Notes

#### User Flows

**Adding First API Key**:
1. User has no API keys configured
2. User clicks "[+ Add API Key]"
3. Modal/form opens
4. User pastes API key from Google AI Studio
5. User optionally enters label (defaults to "API Key 1")
6. User clicks [Validate & Add]
7. System validates key with Google AI API (test request)
8. If valid: Key is encrypted, saved with priority=1, modal closes, success message shown
9. If invalid: Error message shown, user can retry

**Adding Second/Third Key**:
1. User has 1 or 2 keys already
2. User clicks "[+ Add API Key]"
3. Modal opens
4. User enters new key and label
5. System validates and saves
6. New key gets next available priority (2 or 3)
7. UI updates with new key in list

**Editing Key Label**:
1. User clicks [Edit] on a key
2. Inline edit or modal with label field
3. User changes label
4. User saves
5. Label updates in UI

**Deleting a Key**:
1. User clicks [Delete] on a key
2. Confirmation dialog: "Are you sure? This cannot be undone."
3. If confirmed:
   - Key is deleted from database
   - If this was the last key, user is prompted to add a new one
   - Remaining keys' priorities are re-normalized (1, 2 if there are 2 keys left)
4. UI updates immediately

#### Edge Cases

**Max Keys Reached**:
- "[+ Add API Key]" button becomes disabled
- Hover tooltip: "Maximum 3 API keys allowed. Delete a key to add a new one."

**Deleting Last Key**:
- Show warning: "You must have at least 1 API key to use AI features."
- Block deletion OR allow deletion but immediately prompt to add a new key

**Duplicate Keys**:
- If user tries to add a key that already exists, show error: "This API key is already configured."

**Invalid Key Format**:
- Google AI keys start with "AIza"
- Client-side check: must start with "AIza" and be 39 characters
- Server-side: Actually validate with Google AI API

**Key Becomes Invalid**:
- If a key fails validation during a request, mark `isValid: false`
- Show ✗ Invalid status in UI
- Show alert: "API key '[label]' is invalid. Please update or remove it."

**Empty State** (no keys):
- Show empty state message: "No API keys configured. Add one to get started."
- Large, prominent "[+ Add Your First API Key]" button

#### Validation Rules

**Client-Side**:
- API key format: starts with "AIza", length 39 characters
- Label: max 50 characters, alphanumeric + spaces + common symbols

**Server-Side**:
- Validate API key with actual Google AI API test request
- Check for duplicate keys (same encrypted value)
- Enforce max 3 keys per user
- Enforce unique labels per user (optional, warn if duplicate)

### Backend Requirements

#### API Endpoints

**Add API Key**:
```http
POST /api/v1/users/ai/api-keys
```

**Request**:
```json
{
  "apiKey": "AIzaSyD...",  // Plain text, will be encrypted server-side
  "label": "Personal"      // Optional
}
```

**Response** (Success):
```json
{
  "success": true,
  "keyId": "key_abc123",   // Generated unique ID
  "message": "API key added successfully",
  "isValid": true,
  "totalKeys": 2,
  "maxKeys": 3,
  "priority": 2            // Auto-assigned priority
}
```

**Response** (Validation Failed - 400):
```json
{
  "success": false,
  "error": "INVALID_API_KEY",
  "message": "The provided API key is invalid or has been revoked"
}
```

**Response** (Max Keys - 409):
```json
{
  "success": false,
  "error": "MAX_KEYS_EXCEEDED",
  "message": "You already have 3 API keys. Delete one to add a new key.",
  "totalKeys": 3,
  "maxKeys": 3
}
```

**Get All API Keys**:
```http
GET /api/v1/users/ai/api-keys
```

**Response**:
```json
{
  "keys": [
    {
      "id": "key_abc123",
      "label": "Personal",
      "isValid": true,
      "lastValidated": 1738195200000,  // Unix timestamp (ms)
      "lastUsed": 1738195200000,
      "priority": 1,
      "maskedKey": "AIza...xY2Z"  // First 4 + last 4 characters
    },
    {
      "id": "key_def456",
      "label": "Work",
      "isValid": true,
      "lastValidated": 1738109600000,
      "lastUsed": 1738109600000,
      "priority": 2,
      "maskedKey": "AIza...aB3C"
    }
  ],
  "retryMode": "first_only",  // Current retry mode
  "totalKeys": 2,
  "maxKeys": 3
}
```

**Update API Key** (Label Only):
```http
PATCH /api/v1/users/ai/api-keys/{keyId}
```

**Request**:
```json
{
  "label": "Updated Label"
}
```

**Response**:
```json
{
  "success": true,
  "message": "API key updated successfully"
}
```

**Delete API Key**:
```http
DELETE /api/v1/users/ai/api-keys/{keyId}
```

**Response**:
```json
{
  "success": true,
  "message": "API key deleted successfully",
  "remainingKeys": 1
}
```

**Response** (Cannot Delete Last Key - 409):
```json
{
  "success": false,
  "error": "CANNOT_DELETE_LAST_KEY",
  "message": "You must have at least one API key configured"
}
```

#### Database Operations

**User Profile Schema** (embedded document):
```javascript
// users collection
{
  "_id": ObjectId,
  "aiConfiguration": {
    "apiKeys": [
      {
        "id": "key_abc123",          // Unique ID (generated)
        "encryptedKey": String,      // AES-256 encrypted
        "label": "Personal",
        "priority": 1,               // 1, 2, or 3
        "isValid": true,
        "lastValidated": Number,     // Unix timestamp
        "lastUsed": Number,          // Unix timestamp
        "createdAt": Number
      }
    ],
    "retryMode": "first_only"  // or "retry_in_order"
  }
}
```

**Insert New Key**:
- Generate unique `keyId`
- Encrypt API key with AES-256 using `AI_KEY_ENCRYPTION_KEY`
- Validate key with Google AI API test request
- Assign priority = current max priority + 1 (or 1 if first key)
- Push to `aiConfiguration.apiKeys` array
- Set default label if not provided

**Delete Key**:
- Remove key from array by `keyId`
- Re-normalize remaining keys' priorities (1, 2, 3...)

#### Business Logic

**Key Validation** (When Adding):
1. Check format: starts with "AIza", length 39
2. Make actual test request to Google AI API:
   - Endpoint: `https://generativelanguage.googleapis.com/v1beta/models`
   - Include API key in query param
   - If 200 OK → valid
   - If 401/403 → invalid
3. Store validation result and timestamp

**Automatic Priority Assignment**:
- First key → priority = 1
- Second key → priority = 2
- Third key → priority = 3

**Priority Re-Normalization** (After Delete):
- If key with priority 2 is deleted and there are 3 keys:
  - Key with priority 3 becomes priority 2
- Always ensure priorities are sequential: 1, 2, 3... (no gaps)

**Key Masking**:
- Original key: `AIzaSyD1234567890abcdefghijklmnopqrstuvwxY2Z`
- Masked key: `AIza...xY2Z` (first 4 + "..." + last 4)

#### Security Requirements

- **Encryption**: All API keys encrypted with AES-256 before storage
- **Encryption Key**: Store in environment variable `AI_KEY_ENCRYPTION_KEY`
- **Never Log Plain Keys**: Keys never appear in logs, only masked versions
- **HTTPS Only**: API key transmission only over HTTPS
- **Rate Limiting**: Max 5 add/delete operations per minute per user
- **User Isolation**: User can only access/modify their own keys

#### Performance Requirements

- **Add Key Response Time**: < 3 seconds (includes Google AI validation call)
- **Get Keys Response Time**: < 200ms
- **Delete Key Response Time**: < 300ms
- **Validation Caching**: Cache validation results for 24 hours (re-validate daily)

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `MAX_API_KEYS` = 3
- `MIN_API_KEYS` = 1
- `RetryMode.FIRST_ONLY`, `RetryMode.RETRY_IN_ORDER`

---

## Feature 2: Priority Ordering and Reordering

### Overview

Users can reorder their API keys to set priority for which key is tried first. Priority determines the order in which keys are used during retry logic.

### UI Requirements

#### Minimum Required Components

**Drag-and-Drop Interface**:
- Draggable key cards with visible drag handles (☰)
- Visual feedback during drag (card elevation, shadow)
- Drop zones between cards
- Priority numbers update in real-time during drag
- [Save Order] button to persist changes

**Alternative: Up/Down Arrows**:
- Each key card has [Move ▲] [Move ▼] buttons
- Clicking ▲ swaps with previous key
- Clicking ▼ swaps with next key
-Priority updates immediately

**Priority Display**:
- Clear priority number on each card: "Priority 1", "Priority 2", "Priority 3"
- OR visual indicator (badges, colors)

**UI Mockup**:
```
┌─────────────────────────────────────────┐
│ Reorder API Keys (Drag to change)      │
├─────────────────────────────────────────┤
│ ☰ 1. Personal      [Move ▲▼]           │
│ ☰ 2. Work          [Move ▲▼]           │
│ ☰ 3. Backup        [Move ▲▼]           │
│                                         │
│ [Save Order]                           │
└─────────────────────────────────────────┘
```

#### Responsive Behavior

**Desktop**: Drag-and-drop with mouse

**Mobile**:
- Long-press to initiate drag
- Touch-based drag-and-drop
- Alternative: Use [Move ▲▼] buttons instead of drag

**Real-Time Updates**:
- Priority numbers update as user drags
- No save required (auto-save) OR explicit [Save Order] button
- Visual confirmation after save

### Behavior Notes

#### User Flows

**Reordering with Drag-and-Drop**:
1. User sees current priority order (1, 2, 3)
2. User wants to move "Work" key to priority 1
3. User long-presses/clicks drag handle on "Work" key
4. User drags "Work" above "Personal"
5. Drop zone appears, priority numbers update preview
6. User drops "Work" in new position
7. Priorities update: Work=1, Personal=2, Backup=3
8. System saves new order to backend
9. Success message: "Priority order updated"

**Reordering with Arrow Buttons**:
1. "Backup" is priority 3, user wants it to be priority 1
2. User clicks [Move ▲] on "Backup" twice
3. Each click swaps with previous key
4. After 2 clicks: Backup=1, Personal=2, Work=3
5. System auto-saves after each move
6. OR [Save Order] button required

#### Edge Cases

**Single Key**:
- If only 1 key exists, no reordering UI shown

**Two Keys**:
- Simple swap: click to swap positions

**Concurrent Edits**:
- If user has multiple tabs open and reorders in both, last-write-wins
- Show warning if conflict detected

### Backend Requirements

#### API Endpoints

**Update Key Priority**:
```http
PUT /api/v1/users/ai/api-keys/priority
```

**Request**:
```json
{
  "order": [
    { "keyId": "key_abc123", "priority": 1 },
    { "keyId": "key_def456", "priority": 2 },
    { "keyId": "key_ghi789", "priority": 3 }
  ]
}
```

**Validation**:
- All existing keyIds must be present
- Priorities must be sequential: 1, 2, 3... (no duplicates, no gaps)
- Number of items must match user's actual key count

**Response**:
```json
{
  "success": true,
  "message": "Priority order updated successfully"
}
```

**Response** (Validation Error - 400):
```json
{
  "success": false,
  "error": "INVALID_PRIORITY_ORDER",
  "message": "Priority values must be sequential (1, 2, 3) with no gaps or duplicates"
}
```

#### Database Operations

**Update Priorities**:
- Atomic update of all keys' priority values
- Use MongoDB transaction to ensure consistency

```javascript
// Update multiple keys in one transaction
db.users.updateOne(
  { _id: userId },
  {
    $set: {
      "aiConfiguration.apiKeys.$[key1].priority": 1,
      "aiConfiguration.apiKeys.$[key2].priority": 2,
      "aiConfiguration.apiKeys.$[key3].priority": 3
    }
  },
  {
    arrayFilters: [
      { "key1.id": "key_abc123" },
      { "key2.id": "key_def456" },
      { "key3.id": "key_ghi789" }
    ]
  }
);
```

#### Business Logic

**Priority Validation**:
1. Check all keyIds exist for this user
2. Check priorities are sequential: 1, 2, 3... (no gaps)
3. Check no duplicate priorities
4. Check count matches user's actual key count

#### Required Constants

- (No specific constants needed)

---

## Feature 3: Retry Mode Configuration

### Overview

Users choose between two retry modes to balance speed vs. reliability:
- **First Only** (Default): Fast, no failover, uses only priority-1 key
- **Retry in Order**: Reliable, automatic failover,tries all keys sequentially

### UI Requirements

#### Minimum Required Components

**Retry Mode Selection**:
- Radio button group with 2 options
- Each option shows:
  - Mode name
  - Brief description
  - Pros/cons/warnings
- Warning icon for "Retry in Order" about latency

**UI Mockup**:
```
┌─────────────────────────────────────────┐
│ Retry Mode:                             │
├─────────────────────────────────────────┤
│ ○ First Only (Fastest)                 │
│   Uses only your priority-1 key. Fails │
│   immediately if that key fails.        │
│   ✓ Fastest response time              │
│                                         │
│ ● Retry in Order (Most Reliable)       │
│   Tries keys in order (1→2→3) until   │
│   one succeeds.                         │
│   ✓ Maximum reliability                │
│   ⚠ May add 2-5 sec latency per retry  │
│                                         │
│ [Save Settings]                        │
└─────────────────────────────────────────┘
```

**Latency Warning** (when selecting "Retry in Order"):
```
┌─────────────────────────────────────────┐
│ ⚠ Latency Warning                       │
├─────────────────────────────────────────┤
│ In "Retry in Order" mode, if your      │
│ first key fails, you may experience    │
│ 2-5 seconds of additional latency per  │
│ retry attempt.                          │
│                                         │
│ Use this mode only if reliability is   │
│ more important than response speed.     │
│                                         │
│ [I Understand] [Cancel]                │
└─────────────────────────────────────────┘
```

#### Responsive Behavior

**Desktop/Mobile**: Same layout, stacked vertically on mobile

**Loading States**:
- Disabled radio buttons during save
- Spinner next to [Save Settings]

### Behavior Notes

#### User Flows

**Selecting "First Only" Mode** (Default):
1. User has "Retry in Order" selected
2. User clicks "First Only" radio button
3. System immediately updates selection (no warning needed)
4. User clicks [Save Settings]
5. Backend saves `retryMode: "first_only"`
6. From now on, only priority-1 key is used

**Selecting "Retry in Order" Mode**:
1. User clicks "Retry in Order" radio button
2. Warning modal appears about latency
3. User clicks [I Understand]
4. Selection confirmed
5. User clicks [Save Settings]
6. Backend saves `retryMode: "retry_in_order"`
7. From now on, keys are tried in order (1→2→3)

#### Edge Cases

**Single Key**:
- Both modes behave identically (only one key to use)
- Still allow selection to prepare for future keys

**Warning Dismissal**:
- If user clicks [Cancel] on latency warning, revert to previous selection

### Backend Requirements

#### API Endpoints

**Update Retry Mode**:
```http
PUT /api/v1/users/ai/retry-mode
```

**Request**:
```json
{
  "retryMode": "first_only"  // or "retry_in_order"
}
```

**Response**:
```json
{
  "success": true,
  "retryMode": "first_only"
}
```

**Validation**:
- Must be one of: `RetryMode.FIRST_ONLY` or `RetryMode.RETRY_IN_ORDER`

#### Database Operations

**Update Retry Mode**:
```javascript
db.users.updateOne(
  { _id: userId },
  { $set: { "aiConfiguration.retryMode": "first_only" } }
);
```

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `RetryMode.FIRST_ONLY` = "first_only"
- `RetryMode.RETRY_IN_ORDER` = "retry_in_order"
- `DEFAULT_RETRY_MODE` = `RetryMode.FIRST_ONLY`

---

## Feature 4: Retry Logic Execution

### Overview

When a user makes an AI request, the backend uses the configured retry mode to determine which API key(s) to try and in what order.

### UI Requirements

(No direct UI for this feature; it's pure backend logic)

**User-Visible Effects**:
- In "First Only": Fast responses or fast failures
- In "Retry in Order": Potential delays but higher success rate

### Behavior Notes

#### Retry Behavior by Mode

**First Only Mode**:
1. Sort keys by priority
2. Use only the key with priority = 1
3. Make AI request with that key
4. If successful → return response
5. If failed → return error immediately (no retry)

**Retry in Order Mode**:
1. Sort keys by priority (1, 2, 3)
2. Loop through keys in order:
   a. Try key with priority 1
   b. If successful → update `lastUsed` timestamp, return response
   c. If failed with retryable error → log failure, continue to next key
   d. If failed with non-retryable error → stop and return error
3. If all keys fail → return "All API keys failed" error

**Retryable Errors**:
- `INVALID_API_KEY` (401)
- `RATE_LIMIT_EXCEEDED` (429)
- `QUOTA_EXCEEDED` (403 with quota message)
- `NETWORK_ERROR` (timeout, connection refused)

**Non-Retryable Errors**:
- `INVALID_REQUEST` (400)
- `MODEL_NOT_FOUND` (404)
- `CONTENT_POLICY_VIOLATION` (400 with content filter message)

#### Edge Cases

**All Keys Invalid**:
- If all keys fail validation, return error immediately
- Log alert: `ALL_KEYS_INVALID`

**Partial Success**:
- If key 1 fails but key 2 succeeds (in retry mode), request succeeds
- Track which key was ultimately used

**Timeout Handling**:
- Each retry attempt has timeout (e.g., 30 seconds)
- Total timeout for request = 30s × number of keys tried

### Backend Requirements

#### Retry Algorithm

**Pseudocode**:
```java
public AIResponse callAIWithRetry(String userId, String prompt, AIFeature feature) {
    AIConfig config = getUserAIConfig(userId);
    List<APIKey> keys = config.getApiKeys();
    keys.sort(Comparator.comparingInt(APIKey::getPriority));
    
    // First Only Mode
    if (config.getRetryMode() == RetryMode.FIRST_ONLY) {
        APIKey primaryKey = keys.get(0);
        return callAI(primaryKey, prompt, feature);  // May throw exception
    }
    
    // Retry in Order Mode
    Exception lastError = null;
    for (APIKey key : keys) {
        try {
            AIResponse response = callAI(key, prompt, feature);
            updateKeyLastUsed(userId, key.getId());
            return response;
        } catch (AIException e) {
            lastError = e;
            logKeyFailure(userId, key.getId(), e);
            
            if (!isRetryableError(e)) {
                throw e;  // Non-retryable, fail immediately
            }
            // Continue to next key
        }
    }
    
    // All keys failed
    throw new AllKeysFailedException("All API keys failed", lastError);
}

private boolean isRetryableError(AIException e) {
    Set<AIErrorCode> retryable = Set.of(
        AIErrorCode.INVALID_API_KEY,
        AIErrorCode.RATE_LIMIT_EXCEEDED,
        AIErrorCode.QUOTA_EXCEEDED,
        AIErrorCode.NETWORK_ERROR
    );
    return retryable.contains(e.getErrorCode());
}
```

#### Tracking and Logging

**Update Last Used**:
```java
db.users.updateOne(
  { _id: userId, "aiConfiguration.apiKeys.id": keyId },
  { $set: { "aiConfiguration.apiKeys.$.lastUsed": System.currentTimeMillis() } }
);
```

**Log Key Failure**:
- Create alert if key fails (type: `INVALID_KEY`)
- Optionally log to separate failure tracking collection for analytics

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `AIErrorCode.INVALID_API_KEY`
- `AIErrorCode.RATE_LIMIT_EXCEEDED`
- `AIErrorCode.QUOTA_EXCEEDED`
- `AIErrorCode.NETWORK_ERROR`
- `AIErrorCode.INVALID_REQUEST`
- `AIErrorCode.MODEL_NOT_FOUND`
- `AIErrorCode.CONTENT_POLICY_VIOLATION`

---

## Feature 5: Per-Key Usage Tracking

### Overview

Track usage (calls, tokens, cost) separately for each API key to help users understand which keys are being used most.

### UI Requirements

#### Minimum Required Components

**Usage by Key Dashboard**:
- Table or card view showing each key's usage
- Columns:
  - Label
  - Total calls
  - Total tokens
  - Total cost ($)
  - Last used timestamp
- Sortable columns
- Time period filter (This month, Last 3 months, All time)

**UI Mockup**:
```
┌─────────────────────────────────────────────────────┐
│ Usage by API Key (This Month)              [Filter]│
├─────────────────────────────────────────────────────┤
│ Key Label    │ Calls │ Tokens  │ Cost   │ Last Used│
├──────────────┼───────┼─────────┼────────┼──────────┤
│ Personal     │  120  │ 85,000  │ $6.38  │ 2h ago   │
│ Work         │   30  │ 40,000  │ $3.00  │ 1d ago   │
│ Backup       │    0  │      0  │ $0.00  │ Never    │
├──────────────┼───────┼─────────┼────────┼──────────┤
│ Total        │  150  │125,000  │ $9.38  │          │
└─────────────────────────────────────────────────────┘
```

#### Responsive Behavior

**Mobile**: Stack table as cards, one per key

### Behavior Notes

#### User Flows

**Viewing Usage by Key**:
1. User navigates to usage tracking page
2. User selects "Usage by Key" tab
3. System displays table with per-key breakdown
4. User can filter by time period
5. User sees which keys are used most

### Backend Requirements

#### API Endpoints

**Get Usage by Key**:
```http
GET /api/v1/users/ai/usage/by-key?period=current_month
```

**Response**:
```json
{
  "period": "current_month",
  "byKey": {
    "key_abc123": {
      "label": "Personal",
      "calls": 120,
      "tokens": 85000,
      "cost": 6.38,
      "lastUsed": 1738195200000
    },
    "key_def456": {
      "label": "Work",
      "calls": 30,
      "tokens": 40000,
      "cost": 3.00,
      "lastUsed": 1738109600000
    },
    "key_ghi789": {
      "label": "Backup",
      "calls": 0,
      "tokens": 0,
      "cost": 0,
      "lastUsed": null
    }
  },
  "total": {
    "calls": 150,
    "tokens": 125000,
    "cost": 9.38
  }
}
```

#### Database Operations

**Query Usage by Key**:
```javascript
db.ai_usage_history.aggregate([
  { $match: { userId: ObjectId(userId), timestamp: { $gte: startDate } } },
  { $group: {
      _id: "$keyId",
      calls: { $sum: 1 },
      tokens: { $sum: "$tokens" },
      cost: { $sum: "$cost" }
    }
  }
]);
```

**Schema Addition**:
```javascript
// ai_usage_history collection
{
  "_id": ObjectId,
  "userId": ObjectId,
  "keyId": "key_abc123",  // <-- Add this field
  "provider": "google_gemini",
  "model": "gemini-1.5-flash-002",
  "feature": "VOCAB_GENERATION",
  // ... rest of usage data
}
```

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `AggregationPeriod.CURRENT_MONTH`, etc.

---

## Database Schema

### User Profile (api Keys Configuration)

```javascript
// users collection
{
  "_id": ObjectId,
  "aiConfiguration": {
    "apiKeys": [
      {
        "id": String,                // Unique ID, e.g., "key_abc123"
        "encryptedKey": String,      // AES-256 encrypted API key
        "label": String,             // User-defined label
        "priority": Number,          // 1, 2, or 3
        "isValid": Boolean,
        "lastValidated": Number,     // Unix timestamp (ms)
        "lastUsed": Number,          // Unix timestamp (ms)
        "createdAt": Number
      }
    ],
    "retryMode": String             // "first_only" or "retry_in_order"
  }
}
```

**Indexes**:
```javascript
// No additional indexes needed (queries are by userId, which is _id)
```

---

## Summary

This document specifies five main features for multiple API key management:

1. **Adding and Managing API Keys** - Users can add up to 3 keys with labels, view status, edit labels, and delete keys
2. **Priority Ordering** - Users can reorder keys with drag-and-drop or arrow buttons to set priority
3. **Retry Mode Configuration** - Users choose between "First Only" (fast) and "Retry in Order" (reliable) modes
4. **Retry Logic Execution** - Backend implements retry algorithm based on configured mode
5. **Per-Key Usage Tracking** - Track and display usage separately for each API key

All features work together to provide flexible, reliable API key management with failover capabilities.
