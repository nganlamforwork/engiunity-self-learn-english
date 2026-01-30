# User Management & Configuration

## Document Overview

This document details the **core AI user management and configuration features** for the Smart Vocabulary Mastery System. It covers how users set up their Google AI API keys, choose model selection strategies, monitor usage, and receive alerts.

**Scope**: API key setup, model modes (Flexible/Strict), usage tracking & history, alert system

**Related Documents**: 
- See [2-multiple-api-keys.md](./2-multiple-api-keys.md) for managing multiple keys, priority ordering, and retry modes
- See [3-usage-limits.md](./3-usage-limits.md) for daily/monthly token limits and enforcement
- See [constants-and-enums.md](./constants-and-enums.md) for all enum definitions

> [!NOTE]
> **Database Architecture**: All AI configuration, usage history, and alerts are stored in **MongoDB** (flexible schema). User accounts and authentication are in **PostgreSQL** (relational integrity). See [README.md](./README.md#database-architecture) for details.

---

> [!IMPORTANT]
> **No Free AI Usage**: The application does NOT provide free AI credits. Users must bring their own Google AI API key.

> [!NOTE]
> **Constants & Enums**: All string values in this document (modes, features, statuses, etc.) MUST be implemented as enums/constants. See [constants-and-enums.md](./constants-and-enums.md) for complete definitions.

> [!NOTE]
> **Document Purpose**: This document is for brainstorming and describing requirements before implementation. The focus is on defining what needs to be built. The actual implementation may use different approaches or structures based on technical constraints and best practices discovered during development.

> [!NOTE]
> **Multiple API Keys**: For detailed information on managing multiple API keys, priority ordering, and retry modes, see [2-multiple-api-keys.md](./2-multiple-api-keys.md).

> [!NOTE]
> **Usage Limits**: For daily/monthly token limit enforcement and reset behavior, see [3-usage-limits.md](./3-usage-limits.md).

---

## Overview

This document specifies the core AI user management features, focusing on:
1. Initial API key setup and validation
2. Model selection modes (Flexible vs Strict

)
3. Usage tracking and history
4. Alert system for usage thresholds and errors
5. Cost calculation and monitoring

**Purpose**: Enable users to configure and monitor their own AI usage with their Google AI API keys in a no-budget, self-service application.

---

## Feature 1: Initial API Key Setup

### Overview

First-time users must provide at least one Google AI API key to use any AI features. This is a one-time setup process that stores encrypted keys for future use.

### Purpose

Since this is a no-budget project, the application cannot provide free AI credits. Users bring their own API keys, and the system stores them securely for AI feature access.

### UI Requirements

#### Minimum Required Components

**Onboarding/Setup Screen**:
- Welcome message explaining the requirement
- API key input field (password-type for security)
- [Validate & Save] button
- Help link: "How to get a Google AI API key"
- Loading indicator during validation
- Success/error messages

**UI Mockup (Initial Setup)**:
```
┌───────────────────────────────────────────┐
│ Welcome to AI-Powered Learning!          │
├───────────────────────────────────────────┤
│ To use AI features, you need your own    │
│ Google AI API key.                        │
│                                           │
│ Google AI API Key:                        │
│ ┌───────────────────────────────────┐   │
│ │ •••••••••••••••••••               │   │
│ └───────────────────────────────────┘   │
│                                           │
│ [?] How to get an API key                │
│                                           │
│ Your key will be encrypted and stored    │
│ securely. It's never shared or exposed.  │
│                                           │
│ [Validate & Save]                        │
└───────────────────────────────────────────┘
```

**Help Modal** ("How to get an API key"):
```
┌───────────────────────────────────────────┐
│ Get Your Google AI API Key          [×]  │
├───────────────────────────────────────────┤
│ 1. Go to: ai.google.dev                  │
│ 2. Click "Get API Key"                    │
│ 3. Sign in with your Google account      │
│ 4. Create a new API key                   │
│ 5. Copy the key and paste it here         │
│                                           │
│ [Open ai.google.dev]                     │
└───────────────────────────────────────────┘
```

#### Responsive Behavior

**Desktop**: Centered modal or dedicated page

**Mobile**: Full-screen setup flow

**Loading States**:
- Disable button and show spinner during validation (2-3 seconds)
- Progress indicator: "Validating your API key..."

**Success State**:
- Green checkmark ✓
- Message: "API key validated successfully!"
- Auto-dismiss after 2 seconds
- Navigate to main app

**Error States**:
- Invalid key: "This API key is invalid. Please check and try again."
- Network error: "Unable to validate key. Check your connection."
- Server error: "Something went wrong. Please try again later."

#### Accessibility

- Input field has label and aria-label
- Error messages announced to screen readers
- Keyboard navigation throughout flow

### Behavior Notes

#### User Flows

**First-Time Setup**:
1. User creates account / logs in for first time
2. System detects no API key configured
3. Redirect to API key setup screen (blocking modal or dedicated page)
4. User clicks help link to see instructions
5. User obtains key from ai.google.dev
6. User pastes key into input field
7. User clicks [Validate & Save]
8. System validates key with Google AI API:
   - Makes test request to `https://generativelanguage.googleapis.com/v1beta/models`
   - If 200 OK → key is valid
   - If 401/403 → key is invalid
9. If valid:
   - Encrypt key with AES-256
   - Store in user profile with priority=1, label="Primary"
   - Show success message
   - Navigate to main app
10. If invalid:
    - Show error message
    - Allow retry

**Skip Not Allowed**:
- No "Skip" or "Later" button
- Users cannot access AI features without a valid key
- Non-AI features (if any) remain accessible

#### Edge Cases

**Already Has Key**:
- If user already has an API key, skip this flow
- Show options to add more keys or modify existing (see [multiple-api-keys.md](./multiple-api-keys.md))

**Key Becomes Invalid Later**:
- If stored key fails during actual usage, show alert
- Redirect back to setup flow to add/update key

**Validation Timeout**:
- If validation takes > 10 seconds, show timeout error
- Allow retry

#### Validation Rules

**Client-Side**:
- Key must start with "AIza"
- Key must be exactly 39 characters
- Required field (cannot be empty)

**Server-Side**:
- Same format validation
- Actual validation via Google AI API test request
- Check for duplicate (if key already exists for this user)

### Backend Requirements

#### API Endpoints

**Initial Setup - Add First API Key**:
```http
POST /api/v1/users/ai/setup
```

**Request**:
```json
{
  "apiKey": "AIzaSyD..."  // Plain text, encrypted server-side
}
```

**Response** (Success - 201):
```json
{
  "success": true,
  "message": "API key configured successfully",
  "keyId": "key_abc123",
  "isValid": true
}
```

**Response** (Invalid Key - 400):
```json
{
  "success": false,
  "error": "INVALID_API_KEY",
  "message": "The provided API key is invalid or has been revoked"
}
```

**Response** (Already Configured - 409):
```json
{
  "success": false,
  "error": "API_KEY_ALREADY_EXISTS",
  "message": "You already have an API key configured. Use the settings page to manage keys."
}
```

#### Database Operations

**Create Default AI Configuration**:
```javascript
db.users.updateOne(
  { _id: userId },
  {
    $set: {
      "aiConfiguration": {
        "provider": AIProvider.GOOGLE_GEMINI.getValue(),
        "apiKeys": [{
          "id": generateKeyId(),  // e.g., "key_abc123"
          "label": "Primary",
          "encryptedKey": encrypt(apiKey, AI_KEY_ENCRYPTION_KEY),
          "priority": 1,
          "isValid": true,
          "lastValidated": Date.now(),
          "lastUsed": null,
          "createdAt": Date.now()
        }],
        "retryMode": RetryMode.FIRST_ONLY.getValue(),
        "modelSelectionMode": ModelSelectionMode.FLEXIBLE.getValue(),
        "strictModeModel": null,  // Not used in flexible mode
        "usageLimits": {
          "enabled": false,  // Default: no limits
          "daily": { "enabled": false, "tokenLimit": 50000, "alertThresholds": [80, 90, 100] },
          "monthly": { "enabled": false, "tokenLimit": 1000000, "alertThresholds": [80, 90, 100] }
        },
        "notifications": {
          "emailAlerts": false,
          "inAppAlerts": true
        }
      },
      "updatedAt": Date.now()
    }
  }
);
```

#### Business Logic

**Key Validation Process**:
1. Receive plain-text API key from client
2. Check format: must start with "AIza", length 39
3. Make test request to Google AI API:
   ```
   GET https://generativelanguage.googleapis.com/v1beta/models?key={apiKey}
   ```
4. If response is 200 OK → valid
5. If response is 401/403 → invalid
6. If valid:
   - Encrypt key: `encryptedKey = AES256.encrypt(apiKey, env.AI_KEY_ENCRYPTION_KEY)`
   - Generate unique keyId
   - Store in database with default configuration
7. Return success/failure

**Encryption**:
- Algorithm: AES-256-CBC
- Key: From environment variable `AI_KEY_ENCRYPTION_KEY` (256-bit key)
- IV: Generate random IV for each key, store alongside encrypted value
- Storage format: Store both `encryptedKey` and `iv` as base64 strings

#### Security Requirements

- API key transmitted over HTTPS only
- Never log plain-text API keys
- Encryption key stored securely in environment variables
- Rate limit: Max 5 setup attempts per hour per user (prevent brute force)

#### Performance Requirements

- Validation response time: < 3 seconds (includes Google AI API call)
- Database write time: < 200ms

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `AIProvider.GOOGLE_GEMINI`
- `RetryMode.FIRST_ONLY` (default)
- `ModelSelectionMode.FLEXIBLE` (default)
- `DEFAULT_ALERT_THRESHOLDS` = [80, 90, 100]

---

## Feature 2: Model Selection Modes

### Overview

Users choose how AI models are selected for different features. Two modes are available:
- **Flexible Mode** (Default): System recommends optimal models per feature; user can override per request
- **Strict Mode**: User selects one model for ALL features

### Purpose

Provides flexibility for users who want AI to optimize model selection vs. users who want consistent behavior across all features.

### UI Requirements

#### Minimum Required Components

**Mode Selection in Settings**:
- Radio button group: Flexible vs Strict
- Description for each mode
- If Strict selected: Dropdown to select single model
- [Save] button

**Flexible Mode Display (during AI request)**:
- Model dropdown: Pre-selected with recommended model
- Enabled and user can change
- Tooltip: "Recommended for this feature"

**Strict Mode Display (during AI request)**:
- Model dropdown: Disabled, showing configured model
- Tooltip: "Using your configured model for all features"

**UI Mockup (Settings)**:
```
┌───────────────────────────────────────────┐
│ Model Selection Mode                      │
├───────────────────────────────────────────┤
│ ● Flexible Mode (Recommended)             │
│   System recommends optimal AI model for  │
│   each feature. You can override per use. │
│                                           │
│ ○ Strict Mode                             │
│   Use same model for all AI features.     │
│   ┌─────────────────────────────────┐   │
│   │ gemini-1.5-flash-002            │   │
│   └─────────────────────────────────┘   │
│                                           │
│ [Save Settings]                           │
└───────────────────────────────────────────┘
```

**UI Mockup (During AI Request - Flexible)**:
```
Generate Vocabulary
Model: [gemini-1.5-flash-002 ▼] ℹ️ Recommended
[Generate]
```

**UI Mockup (During AI Request - Strict)**:
```
Generate Vocabulary
Model: [gemini-1.5-pro-002] 🔒 Your configured model
[Generate]
```

#### Responsive Behavior

**Desktop/Mobile**: Same layout, stacked on mobile

**Real-Time Mode Change**:
- Switching to Strict mode: Model dropdown appears
- Switching to Flexible: Model dropdown hides

### Behavior Notes

#### User Flows

**Setting Flexible Mode**:
1. User navigates to AI Settings
2. Selects "Flexible Mode" radio button
3. Clicks [Save]
4. System saves `modelSelectionMode: "flexible"`
5. From now on:
   - Backend uses `DEFAULT_RECOMMENDED_MODELS` constant for suggestions
   - User sees recommended model pre-selected but can change it

**Setting Strict Mode**:
1. User selects "Strict Mode"
2. Model dropdown appears
3. User selects model (e.g., "gemini-1.5-pro-002")
4. Clicks [Save]
5. System saves:
   - `modelSelectionMode: "strict"`
   - `strictModeModel: "gemini-1.5-pro-002"`
6. From now on:
   - All AI requests use this model
   - Model dropdown disabled in UI

**Making AI Request (Flexible Mode)**:
1. User clicks "Generate Vocabulary"
2. UI shows model dropdown with recommended model pre-selected
3. User can change model if desired
4. User clicks [Generate]
5. Backend uses selected model (from request, not from profile)

**Making AI Request (Strict Mode)**:
1. User clicks "Generate Vocabulary"
2. UI shows disabled model dropdown (user's configured model)
3. User clicks [Generate]
4. Backend ignores any model override in request, uses `strictModeModel` from profile

#### Edge Cases

**First-Time User**:
- Default: Flexible Mode
- No strict mode model selected until user explicitly chooses Strict

**Switching from Strict to Flexible**:
- `strict ModeModel` value remains in database but is ignored

**Switching from Flexible to Strict**:
- If no model previously selected for strict mode, default to `gemini-1.5-flash-002`

#### Validation Rules

**Server-Side**:
- `modelSelectionMode` must be: `flexible` or `strict`
- If `strict`, `strictModeModel` must be a valid `GeminiModel` enum value

### Backend Requirements

#### API Endpoints

**Get Current Mode**:
```http
GET /api/v1/users/ai/model-selection
```

**Response**:
```json
{
  "mode": "flexible",  // or "strict"
  "strictModeModel": null  // or "gemini-1.5-pro-002" if strict
}
```

**Update Mode**:
```http
PUT /api/v1/users/ai/model-selection
```

**Request** (Flexible):
```json
{
  "mode": "flexible"
}
```

**Request** (Strict):
```json
{
  "mode": "strict",
  "strictModeModel": "gemini-1.5-pro-002"
}
```

**Response**:
```json
{
  "success": true,
  "mode": "strict",
  "strictModeModel": "gemini-1.5-pro-002"
}
```

**Validation Error** (400):
```json
{
  "success": false,
  "error": "INVALID_MODE",
  "message": "mode must be 'flexible' or 'strict'"
}
```

#### Database Operations

**Update Mode Configuration**:
```javascript
// Flexible mode
db.users.updateOne(
  { _id: userId },
  {
    $set: {
      "aiConfiguration.modelSelectionMode": "flexible",
      "aiConfiguration.strictModeModel": null
    }
  }
);

// Strict mode
db.users.updateOne(
  { _id: userId },
  {
    $set: {
      "aiConfiguration.modelSelectionMode": "strict",
      "aiConfiguration.strictModeModel": "gemini-1.5-pro-002"
    }
  }
);
```

#### Business Logic

**Determining Which Model to Use**:
```java
public GeminiModel getModelForRequest(String userId, AIFeature feature, GeminiModel requestedModel) {
    AIConfig config = getUserAIConfig(userId);
    
    if (config.getModelSelectionMode() == ModelSelectionMode.STRICT) {
        // Ignore requested model, use strict mode model
        return config.getStrictModeModel();
    }
    
    // Flexible mode
    if (requestedModel != null) {
        // User overrode the recommendation
        return requestedModel;
    }
    
    // Use system recommendation
    return AIConstants.DEFAULT_RECOMMENDED_MODELS.get(feature);
}
```

**Recommended Models** (from constants):
- See [constants-and-enums.md](./constants-and-enums.md) for `DEFAULT_RECOMMENDED_MODELS` mapping

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `ModelSelectionMode.FLEXIBLE`, `ModelSelectionMode.STRICT`
- `DEFAULT_MODEL_SELECTION_MODE` = `ModelSelectionMode.FLEXIBLE`
- `GeminiModel` enum values
- `DEFAULT_RECOMMENDED_MODELS` map

---

## Feature 3: Usage Tracking and History

### Overview

Track every AI request made by the user, storing details about which feature was used, which model, token counts, cost, and success/failure status.

### Purpose

Enables users to monitor their AI usage, understand costs, and troubleshoot issues. Provides data for usage limits and alerts.

### UI Requirements

#### Minimum Required Components

**Usage History Page**:
- Table/list of recent AI requests
- Columns:
  - Date/time
  - Feature (Vocab Generation, etc.)
  - Model used
  - Tokens (input + output)
  - Cost ($)
  - Status (Success/Error)
  - [View Details] button
- Pagination (20 per page)
- Filters:
  - Date range picker
  - Feature filter (dropdown)
  - Status filter (All/Success/Error)

**Usage Summary Cards** (above history):
- Total calls this month
- Total tokens this month
- Total cost this month
- By feature breakdown (chart or list)
- By model breakdown

**UI Mockup**:
```
┌──────────────────────────────────────────────────────────┐
│ AI Usage Summary (January 2026)                          │
├──────────────────────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│ │ 150      │ │ 125,000  │ │ $9.38    │ │ 98.7%    │   │
│ │ Calls    │ │ Tokens   │ │ Cost     │ │ Success  │   │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│                                                          │
│ Usage by Feature:                                        │
│ Vocab Generation ██████████████ 60 calls                │
│ Writing Eval     ████████ 40 calls                       │
│ Content Rewrite  ████ 30 calls                           │
│                                                          │
├──────────────────────────────────────────────────────────┤
│ Recent Activity          [Filter: All Features ▼]       │
├──────────────────────────────────────────────────────────┤
│ Date/Time     │ Feature        │ Model    │ Tokens│Cost │
├───────────────┼────────────────┼──────────┼───────┼──────┤
│ Jan 30, 3:15  │ Vocab Gen      │ Flash    │ 1,200 │$0.09│
│ Jan 30, 2:45  │ Writing Eval   │ Pro      │ 3,500 │$0.44│
│ Jan 29, 5:30  │ Content Rewrite│ Pro      │ 2,100 │$0.26│
│ ...                                                      │
└──────────────────────────────────────────────────────────┘
```

#### Responsive Behavior

**Desktop**: Full table view

**Mobile**: Card view, stack data vertically

### Behavior Notes

#### User Flows

**Viewing Usage History**:
1. User navigates to "AI Usage" page
2. System loads summary + recent history (last 50 items)
3. User sees summary cards at top
4. User scrolls through history table
5. User clicks filter to narrow down (e.g., only "Writing Evaluation")
6. Table updates with filtered results

**Viewing Request Details**:
1. User clicks [View Details] on a specific request
2. Modal/detail page opens showing:
   - Full timestamp
   - Feature and model used
   - Input/output token breakdown
   - Cost calculation breakdown
   - API key used (masked)
   - Error message (if failed)
   - Request latency

#### Edge Cases

**No Usage Yet**:
- Show empty state: "No AI usage yet. Start Using AI features to see your activity here."

**Large Cost Number**:
- Format with appropriate precision (6 decimals for very small costs)

### Backend Requirements

#### API Endpoints

**Get Usage Summary**:
```http
GET /api/v1/users/ai/usage/summary?period=current_month
```

**Response**:
```json
{
  "period": "current_month",
  "totalCalls": 150,
  "totalTokens": 125000,
  "totalCost": 9.38,
  "successRate": 0.987,
  "byFeature": {
    "VOCAB_GENERATION": {
      "calls": 60,
      "tokens": 50000,
      "cost": 3.75
    },
    "WRITING_EVALUATION": {
      "calls": 40,
      "tokens": 45000,
      "cost": 4.50
    },
    "CONTENT_REWRITE": {
      "calls": 30,
      "tokens": 30000,
      "cost": 1.13
    }
  },
  "byModel": {
    "gemini-1.5-flash-002": {
      "calls": 90,
      "tokens": 80000,
      "cost": 4.88
    },
    "gemini-1.5-pro-002": {
      "calls": 60,
      "tokens": 45000,
      "cost": 4.50
    }
  }
}
```

**Get Usage History**:
```http
GET /api/v1/users/ai/usage/history?page=1&limit=20&feature=VOCAB_GENERATION&status=success
```

**Response**:
```json
{
  "items": [
    {
      "id": "usage_xyz789",
      "timestamp": 1738281000000,
      "feature": "VOCAB_GENERATION",
      "model": "gemini-1.5-flash-002",
      "inputTokens": 800,
      "outputTokens": 400,
      "totalTokens": 1200,
      "cost": 0.09,
      "status": "success",
      "latency": 1250  // milliseconds
    },
    // ... more items
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 150,
    "totalPages": 8
  }
}
```

#### Database Operations

**Store Usage Record** (after each AI request):
```javascript
db.ai_usage_history.insertOne({
  "_id": ObjectId(),
  "userId": ObjectId(userId),
  "keyId": "key_abc123",  // Which API key was used
  "provider": "google_gemini",
  "model": "gemini-1.5-flash-002",
  "feature": "VOCAB_GENERATION",
  "inputTokens": 800,
  "outputTokens": 400,
  "totalTokens": 1200,
  "cost": 0.09,  // Calculated: (800 * 0.075 + 400 * 0.30) / 1,000,000
  "status": "success",  // or "error"
  "errorCode": null,  // or "RATE_LIMIT_EXCEEDED"
  "latency": 1250,  // Total request time in ms
  "timestamp": 1738281000000,
  "createdAt": 1738281000000
});
```

**Query for Summary** (aggregation):
```javascript
db.ai_usage_history.aggregate([
  {
    $match: {
      userId: ObjectId(userId),
      timestamp: { $gte: startOfMonth, $lt: endOfMonth }
    }
  },
  {
    $group: {
      _id: null,
      totalCalls: { $sum: 1 },
      totalTokens: { $sum: "$totalTokens" },
      totalCost: { $sum: "$cost" },
      successCount: { $sum: { $cond: [{ $eq: ["$status", "success"] }, 1, 0] } }
    }
  }
]);
```

**Indexes**:
```javascript
db.ai_usage_history.createIndex({ userId: 1, timestamp: -1 });
db.ai_usage_history.createIndex({ userId: 1, feature: 1, timestamp: -1 });
db.ai_usage_history.createIndex({ userId: 1, status: 1, timestamp: -1 });
```

#### Business Logic

**Cost Calculation**:
```java
public double calculateCost(GeminiModel model, int inputTokens, int outputTokens) {
    ModelPricing pricing = AIConstants.MODEL_PRICING.get(model);
    double inputCost = (inputTokens * pricing.getInputCostPerMillion()) / 1_000_000;
    double outputCost = (outputTokens * pricing.getOutputCostPerMillion()) / 1_000_000;
    return inputCost + outputCost;
}
```

**Recording Usage** (wrapper around AI call):
```java
public AIResponse callAIAndTrackUsage(String userId, AIFeature feature, String prompt) {
    long startTime = System.currentTimeMillis();
    AIResponse response;
    String status;
    String errorCode = null;
    
    try {
        response = callAI(userId, feature, prompt);
        status = "success";
    } catch (AIException e) {
        response = null;
        status = "error";
        errorCode = e.getErrorCode().name();
        throw e;  // Re-throw after recording
    } finally {
        long latency = System.currentTimeMillis() - startTime;
        
        UsageRecord record = UsageRecord.builder()
            .userId(userId)
            .keyId(getUsedKeyId())  // Track which key was used
            .provider(AIProvider.GOOGLE_GEMINI)
            .model(getUsedModel())
            .feature(feature)
            .inputTokens(response != null ? response.getInputTokens() : 0)
            .outputTokens(response != null ? response.getOutputTokens() : 0)
            .totalTokens(response != null ? response.getTotalTokens() : 0)
            .cost(response != null ? calculateCost(...) : 0)
            .status(status)
            .errorCode(errorCode)
            .latency(latency)
            .timestamp(System.currentTimeMillis())
            .build();
        
        usageRepository.save(record);
    }
    
    return response;
}
```

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `AIFeature` enum
- `GeminiModel` enum
- `AICallStatus` enum
- `AIErrorCode` enum
- `MODEL_PRICING` map

---

## Feature 4: Alert System

### Overview

Automatically generate alerts for important events like usage threshold warnings, limit exceeded, invalid API keys, and high costs.

### Purpose

Keep users informed of important events that may require action, such as approaching usage limits or API key failures.

### UI Requirements

#### Minimum Required Components

**Alert Bell Icon** (Top nav):
- Bell icon with badge showing unread count
- Click to open alerts dropdown

**Alerts Dropdown/Panel**:
- List of alerts (most recent first)
- Each alert shows:
  - Icon (ℹ️ / ⚠️ / ❌ based on severity)
  - Title
  - Description
  - Timestamp ("2 hours ago")
  - [Dismiss] button
- "Mark all as read" button
- "View all alerts" link (to full alerts page)

**Full Alerts Page**:
- All alerts with filtering by:
  - Severity (All/Info/Warning/Critical)
  - Type (Usage/Key/Cost)
  - Read/Unread
- Pagination

**UI Mockup (Dropdown)**:
```
┌────────────────────────────────────────┐
│ Notifications               [Mark all]│
├────────────────────────────────────────┤
│ ⚠️ Daily Usage Threshold (90%)         │
│    You've used 45,000/50,000 tokens   │
│    2 hours ago                  [✕]   │
├────────────────────────────────────────┤
│ ℹ️ Retry Mode Latency Detected         │
│    Multiple retries in last request   │
│    1 day ago                    [✕]   │
├────────────────────────────────────────┤
│ [View All Alerts]                     │
└────────────────────────────────────────┘
```

#### Responsive Behavior

**Desktop**: Dropdown from bell icon

**Mobile**: Bottom sheet or full-screen alerts list

**Real-Time Updates**:
- New alerts appear immediately (WebSocket or polling)
- Badge count updates

### Behavior Notes

#### User Flows

**Receiving an Alert**:
1. System detects alert condition (e.g., 90% of daily limit reached)
2. System creates alert in database
3. Frontend receives notification (WebSocket push or next poll)
4. Bell icon badge increments
5. User clicks bell icon
6. Dropdown shows new alert at top
7. User reads alert
8. User clicks [Dismiss] or navigates away (alert marked as read)

**Viewing All Alerts**:
1. User clicks "View All Alerts"
2. Full alerts page opens
3. User can filter by type, severity, read status
4. User can dismiss individual alerts or mark all as read

#### Edge Cases

**No Alerts**:
- Empty state: "No new notifications"

**Many Alerts**:
- Dropdown shows top 5
- "View All Alerts" for more

**Critical Alert**:
- Optionally show toast/banner immediately
- Example: "Daily limit exceeded - AI features blocked"

### Backend Requirements

#### API Endpoints

**Get Alerts**:
```http
GET /api/v1/users/ai/alerts?unreadOnly=true&limit=10
```

**Response**:
```json
{
  "alerts": [
    {
      "id": "alert_xyz123",
      "type": "DAILY_USAGE_THRESHOLD",
      "severity": "warning",
      "title": "Daily Usage at 90%",
      "description": "You've used 45,000 of your 50,000 daily token limit",
      "metadata": {
        "percentage": 90,
        "usage": 45000,
        "limit": 50000
      },
      "isRead": false,
      "createdAt": 1738281000000
    },
    // ... more alerts
  ],
  "unreadCount": 5
}
```

**Mark Alert as Read**:
```http
PATCH /api/v1/users/ai/alerts/{alertId}/read
```

**Mark All as Read**:
```http
PATCH /api/v1/users/ai/alerts/read-all
```

**Dismiss Alert**:
```http
DELETE /api/v1/users/ai/alerts/{alertId}
```

#### Database Operations

**Create Alert**:
```javascript
db.ai_alerts.insertOne({
  "_id": ObjectId(),
  "userId": ObjectId(userId),
  "type": "DAILY_USAGE_THRESHOLD",
  "severity": "warning",
  "title": "Daily Usage at 90%",
  "description": "You've used 45,000 of your 50,000 daily token limit",
  "metadata": {
    "percentage": 90,
    "usage": 45000,
    "limit": 50000
  },
  "isRead": false,
  "createdAt": 1738281000000
});
```

**Alert Generation Logic** (after each AI request):
```java
public void checkAndGenerateAlerts(String userId) {
    AIConfig config = getUserAIConfig(userId);
    
    // Daily limit threshold alerts
    if (config.getUsageLimits().getDaily().isEnabled()) {
        int dailyUsage = getDailyUsageTokens(userId, getCurrentDateUTC());
        int dailyLimit = config.getUsageLimits().getDaily().getTokenLimit();
        int percentage = (dailyUsage * 100) / dailyLimit;
        
        List<Integer> thresholds = config.getUsageLimits().getDaily().getAlertThresholds();
        for (int threshold : thresholds) {
            if (percentage >= threshold && !hasRecentAlert(userId, "DAILY_USAGE_THRESHOLD", threshold)) {
                createAlert(userId, AIAlertType.DAILY_USAGE_THRESHOLD, threshold, dailyUsage, dailyLimit);
            }
        }
    }
    
    // Similar logic for monthly, cost alerts, etc.
}
```

**Deduplication**:
- Don't create duplicate alerts within 24 hours
- Check for existing unread alert of same type before creating

**Indexes**:
```javascript
db.ai_alerts.createIndex({ userId: 1, createdAt: -1 });
db.ai_alerts.createIndex({ userId: 1, isRead: 1, createdAt: -1 });
```

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `AIAlertType` enum (10 types, see constants doc)
- `AlertSeverity` enum
- `ALERT_TYPE_DESCRIPTIONS` map

---

## Database Schema

### User Profile (aiConfiguration)

```javascript
// users collection
{
  "_id": ObjectId,
  "email": String,
  "aiConfiguration": {
    "provider": String,  // "google_gemini"
    
    // API Keys (see multiple-api-keys.md for details)
    "apiKeys": [
      {
        "id": String,
        "label": String,
        "encryptedKey": String,
        "priority": Number,  // 1, 2, or 3
        "isValid": Boolean,
        "lastValidated": Number,
        "lastUsed": Number,
        "createdAt": Number
      }
    ],
    
    // Retry configuration
    "retryMode": String,  // "first_only" or "retry_in_order"
    
    // Model selection
    "modelSelectionMode": String,  // "flexible" or "strict"
    "strictModeModel": String,  // Only used if mode = "strict"
    
    // Usage limits (see daily-usage-limits.md for details)
    "usageLimits": {
      "enabled": Boolean,
      "daily": {
        "enabled": Boolean,
        "tokenLimit": Number,
        "alertThresholds": [Number]  // e.g., [80, 90, 100]
      },
      "monthly": {
        "enabled": Boolean,
        "tokenLimit": Number,
        "alertThresholds": [Number]
      }
    },
    
    // Notification preferences
    "notifications": {
      "emailAlerts": Boolean,
      "inAppAlerts": Boolean
    }
  },
  "createdAt": Number,
  "updatedAt": Number
}
```

### Usage History Collection

```javascript
// ai_usage_history collection
{
  "_id": ObjectId,
  "userId": ObjectId,
  "keyId": String,  // Which API key was used
  "provider": String,  // "google_gemini"
  "model": String,  // "gemini-1.5-flash-002"
  "feature": String,  // "VOCAB_GENERATION"
  "inputTokens": Number,
  "outputTokens": Number,
  "totalTokens": Number,
  "cost": Number,  // USD, up to 6 decimal places
  "status": String,  // "success" or "error"
  "errorCode": String,  // null if success
  "latency": Number,  // milliseconds
  "timestamp": Number,  // Epoch milliseconds
  "createdAt": Number
}
```

**Indexes**:
```javascript
db.ai_usage_history.createIndex({ userId: 1, timestamp: -1 });
db.ai_usage_history.createIndex({ userId: 1, feature: 1, timestamp: -1 });
db.ai_usage_history.createIndex({ userId: 1, status: 1, timestamp: -1 });
db.ai_usage_history.createIndex({ createdAt: 1 }, { expireAfterSeconds: 7776000 });  // TTL: 90 days
```

### Alerts Collection

```javascript
// ai_alerts collection
{
  "_id": ObjectId,
  "userId": ObjectId,
  "type": String,  // AIAlertType enum value
  "severity": String,  // "info", "warning", "critical"
  "title": String,
  "description": String,
  "metadata": Object,  // Alert-specific data
  "isRead": Boolean,
  "createdAt": Number
}
```

**Indexes**:
```javascript
db.ai_alerts.createIndex({ userId: 1, createdAt: -1 });
db.ai_alerts.createIndex({ userId: 1, isRead: 1, createdAt: -1 });
db.ai_alerts.createIndex({ createdAt: 1 }, { expireAfterSeconds: 7776000 });  // TTL: 90 days
```

---

## Summary

This document specifies four main features for AI user management:

1. **Initial API Key Setup** - First-time onboarding flow to validate and store encrypted Google AI API key
2. **Model Selection Modes** - Choose between Flexible (system recommendations) or Strict (one model for all features)
3. **Usage Tracking and History** - Record all AI requests with tokens, cost, and status for monitoring
4. **Alert System** - Automatic notifications for usage thresholds, errors, and important events

Additional features documented separately:
- **Multiple API Keys** - See [multiple-api-keys.md](./multiple-api-keys.md)
- **Usage Limits** - See [daily-usage-limits.md](./daily-usage-limits.md)

All features work together to provide comprehensive, self-service AI usage management for users with their own Google AI API keys.
