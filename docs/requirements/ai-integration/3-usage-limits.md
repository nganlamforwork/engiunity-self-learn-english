# Usage Limits & Enforcement

## Document Overview

This document specifies the **daily and monthly token usage limit features** that allow users to control AI costs and prevent unexpected charges. It covers limit configuration, automatic enforcement with blocking, and UTC-based reset behavior with timezone-aware display.

**Scope**: Daily/monthly limit configuration, limit enforcement & blocking, reset time handling

**Related Documents**:
- See [1-user-management.md](./1-user-management.md) for API key setup and usage tracking
- See [2-multiple-api-keys.md](./2-multiple-api-keys.md) for retry modes across multiple keys
- See [constants-and-enums.md](./constants-and-enums.md) for all enum definitions

> [!NOTE]
> **Database Architecture**: All AI configuration, usage history, and alerts are stored in **MongoDB** (flexible schema). User accounts and authentication are in **PostgreSQL** (relational integrity). See [README.md](./README.md#database-architecture) for details.

---

> [!NOTE]
> **Constants & Enums**: All string values (alert types, periods, etc.) MUST be implemented as enums/constants. See [constants-and-enums.md](./constants-and-enums.md).

> [!NOTE]
> **Document Purpose**: This document is for brainstorming and describing requirements before implementation. The focus is on defining what needs to be built. The actual implementation may use different approaches or structures based on technical constraints and best practices discovered during development.

---

## Overview

This document specifies the daily and monthly usage limit features, which allow users to set token consumption limits on their AI usage to control costs and prevent unexpected API charges. Limits can be configured independently and work alongside the user's own Google AI API keys.

**Key Features**:
- Daily token limits with UTC-based resets
- Monthly token limits 
- Configurable alert thresholds (80%, 90%, 100%)
- Automatic blocking when limits are exceeded
- Timezone-adjusted display for user convenience

---

## Feature 1: Limit Configuration

### Overview

Users can enable/disable and configure daily and monthly token limits through a settings interface.

### UI Requirements

#### Minimum Required Components

**Form Inputs**:
- Master toggle: "Enable usage limits" checkbox
- Daily limit section:
  - "Enable daily limit" checkbox
  - Token limit input field (numeric, required if daily enabled)
  - Alert threshold selection (multi-select: 80%, 90%, 100%)
- Monthly limit section:
  - "Enable monthly limit" checkbox  
  - Token limit input field (numeric, required if monthly enabled)
  - Alert threshold selection (multi-select: 80%, 90%, 100%)
- Informational hints:
  - Recommended daily range: 30K-50K tokens
  - Recommended monthly range: 500K-1M tokens
- "Save Settings" button

**Validation Indicators**:
- Real-time validation feedback for numeric inputs
- Error messages below invalid fields
- Disabled save button when validation fails

**UI Mockup**:
```
┌─────────────────────────────────────────┐
│ AI Usage Limits                         │
├─────────────────────────────────────────┤
│ ☑ Enable usage limits                  │
│                                         │
│ Daily Limit:                            │
│ ☑ Enable daily limit                   │
│ ┌─────────────────────────────────┐   │
│ │ 50,000 tokens                   │   │
│ └─────────────────────────────────┘   │
│ Alert at: [80%] [90%] [100%]           │
│                                         │
│ Monthly Limit:                          │
│ ☑ Enable monthly limit                 │
│ ┌─────────────────────────────────┐   │
│ │ 1,000,000 tokens                │   │
│ └─────────────────────────────────┘   │
│ Alert at: [80%] [90%] [100%]           │
│                                         │
│ ℹ️ Recommended daily: 30K-50K tokens   │
│ ℹ️ Recommended monthly: 500K-1M tokens │
│                                         │
│ [Save Settings]                        │
└─────────────────────────────────────────┘
```

#### Responsive Behavior

**Desktop**: Full form layout as shown above

**Mobile**: 
- Stack sections vertically
- Full-width input fields
- Collapsible sections for daily/monthly limits

**Loading States**:
- Show skeleton loader while fetching current settings
- Disable inputs and show spinner during save operation
- Show success message after save completes

**Error States**:
- Display error banner if settings fail to load
- Show field-level errors for validation failures
- Display API error message if save fails

#### Accessibility

- All checkboxes must have associated labels
- Input fields must have aria-labels
- Alert threshold selections must be keyboard navigable
- Screen reader announcements for save success/failure

### Behavior Notes

#### User Flows

**Initial Setup**:
1. User navigates to AI settings
2. System loads current limit configuration (or defaults if none)
3. User enables master toggle "Enable usage limits"
4. User enables daily limit toggle
5. User enters daily token limit (e.g., 50000)
6. User selects alert thresholds (default: 80%, 90%, 100%)
7. User optionally configures monthly limit
8. User clicks "Save Settings"
9. System validates and saves configuration
10. System shows success message

**Editing Existing Limits**:
1. User navigates to AI settings
2. System loads and displays current configuration
3. User modifies values
4. User clicks "Save Settings"
5. System validates and saves
6. System shows success message

**Disabling Limits**:
1. User unchecks "Enable usage limits" master toggle
2. Daily and monthly sections become disabled (grayed out)
3. User clicks "Save Settings"
4. System saves disabled state
5. No limit checking will occur for this user

#### Edge Cases

**Empty State**:
- If user has never configured limits, show default values:
  - Master toggle: OFF
  - Daily limit: 50,000 tokens (suggested default)
  - Monthly limit: 1,000,000 tokens (suggested default)
  - Alert thresholds: [80%, 90%, 100%]

**Invalid Input**:
- Negative numbers: Show error "Limit must be positive"
- Zero: Show error "Limit must be greater than zero"
- Non-numeric: Show error "Please enter a valid number"
- Daily > Monthly: Show warning "Daily limit should typically be less than monthly limit"

**Partial Configuration**:
- User can enable only daily OR only monthly (not required to enable both)
- If master toggle is OFF, individual toggles are ignored

**Configuration Conflicts**:
- If user is currently over the new limit being set, show warning: "You've already exceeded this limit today/this month. The limit will take effect immediately and block further usage."

#### Validation Rules

**Client-Side**:
- Token limits must be positive integers
- At least one alert threshold must be selected if limits are enabled
- If daily/monthly toggle is enabled, the corresponding token limit must be provided

**Server-Side**:
- Same validation as client-side
- Additional check: token limits must be ≤ 10,000,000 (reasonable maximum)
- Alert thresholds must be from the set: [50, 60, 70, 80, 90, 100]

### Backend Requirements

#### API Endpoints

**Get Current Limit Configuration**

```http
GET /api/v1/users/ai/usage-limits
```

**Response**:
```json
{
  "enabled": true,
  "daily": {
    "enabled": true,
    "tokenLimit": 50000,
    "alertThresholds": [80, 90, 100]
  },
  "monthly": {
    "enabled": true,
    "tokenLimit": 1000000,
    "alertThresholds": [80, 90, 100]
  }
}
```

**Update Limit Configuration**

```http
PUT /api/v1/users/ai/usage-limits
```

**Request**:
```json
{
  "enabled": true,
  "daily": {
    "enabled": true,
    "tokenLimit": 50000,
    "alertThresholds": [80, 90, 100]
  },
  "monthly": {
    "enabled": true,
    "tokenLimit": 1000000,
    "alertThresholds": [80, 90, 100]
  }
}
```

**Response**:
```json
{
  "success": true,
  "message": "Usage limits updated successfully"
}
```

**Error Response** (400):
```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "daily.tokenLimit": "Must be a positive integer"
  }
}
```

#### Database Operations

**Update User Profile**:
- Collection: `users`
- Operation: Update `aiConfiguration.usageLimits` embedded document
- Ensure atomic update to prevent race conditions

**Database Schema** (embedded in user profile):
```javascript
// users collection
{
  "_id": ObjectId,
  "aiConfiguration": {
    "usageLimits": {
      "enabled": Boolean,
      "daily": {
        "enabled": Boolean,
        "tokenLimit": Number,  // positive integer
        "alertThresholds": [Number]  // array of percentages
      },
      "monthly": {
        "enabled": Boolean,
        "tokenLimit": Number,
        "alertThresholds": [Number]
      }
    }
  }
}
```

#### Business Logic

**Validation**:
1. Validate `enabled` is boolean
2. If `enabled` is true:
   - Validate at least one of `daily.enabled` or `monthly.enabled` is true
3. For each enabled limit (daily/monthly):
   - Validate `tokenLimit` is positive integer
   - Validate `tokenLimit` ≤ 10,000,000
   - Validate `alertThresholds` is non-empty array
   - Validate each threshold is in allowed set: [50, 60, 70, 80, 90, 100]

**Default Values** (if not provided):
- `alertThresholds`: [80, 90, 100]

#### Security Requirements

- User can only update their own limit configuration
- Require authentication with valid JWT
- Rate limit: Max 10 updates per minute per user

#### Performance Requirements

- GET endpoint response time: < 100ms
- PUT endpoint response time: < 200ms
- No caching needed (configuration changes are infrequent)

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `LimitPeriod.DAILY`, `LimitPeriod.MONTHLY`
- `DEFAULT_ALERT_THRESHOLDS` = [80, 90, 100]

---

## Feature 2: Limit Enforcement & Blocking

### Overview

When a user makes an AI request, the system checks their current usage against configured limits. If limits are exceeded, the request is blocked with a 429 error.

### UI Requirements

#### Minimum Required Components

**Blocking State Display**:
- Alert banner (prominent, red/warning color)
- Limit exceeded message
- Reset time countdown
- Current usage display (tokens used / limit)
- Optional: Monthly usage context
- Link/button to "View Usage Details"

**UI Mockup**:
```
┌─────────────────────────────────────────┐
│ ⚠️ Daily Limit Reached                  │
├─────────────────────────────────────────┤
│ You've used all 50,000 tokens for      │
│ today. AI features will be available   │
│ again tomorrow.                         │
│                                         │
│ Resets at: 12:00 AM (in 6 hours)      │
│                                         │
│ Current usage: 50,000 / 50,000 tokens  │
│ Monthly usage: 125,000 / 1,000,000     │
│                                         │
│ [View Usage Details]                   │
└─────────────────────────────────────────┘
```

**Disabled AI Features**:
- All AI-powered buttons/actions should be visually disabled
- Tooltip on hover: "Daily limit exceeded. Resets at [time]"
- Grayed out or with overlay indicating unavailable

#### Responsive Behavior

**Mobile**:
- Full-width alert banner
- Stack text vertically
- Smaller font sizes for details

**Real-Time Updates**:
- If user has the page open when limit is hit, banner should appear immediately
- Countdown timer updates every minute
- When reset time arrives, banner disappears and features re-enable

### Behavior Notes

#### User Flows

**Hitting Daily Limit**:
1. User makes AI request that would exceed daily limit
2. Backend rejects request with 429 status
3. Frontend displays limit-exceeded banner
4. User sees disabled AI features
5. User waits until reset time (or adjusts limits in settings)
6. At reset time (00:00 UTC), usage resets to 0
7. User can make requests again

**Limit Priority**:
- If BOTH daily and monthly limits are enabled:
  1. Check daily limit first
  2. If daily limit exceeded → block with "Daily limit exceeded" message
  3. If daily limit OK, check monthly limit
  4. If monthly limit exceeded → block with "Monthly limit exceeded" message
  5. If both OK → allow request

#### Edge Cases

**Limit Exceeded Mid-Request**:
- If user's request puts them exactly at limit, request succeeds
- Next request will be blocked
- Example: Limit is 50,000. User has used 49,500. Next request uses 600 tokens → request succeeds, total = 50,100
- Following request blocked

**Reset Time Display**:
- Reset time shown in user's local timezone
- Example: Reset at 00:00 UTC displays as "7:00 AM" for UTC+7 users
- Countdown displays time remaining dynamically

**Both Limits Exceeded**:
- If both daily and monthly limits are exceeded, show daily limit message (since it resets sooner)
- Include note about monthly limit also being exceeded

**User Increases Limit While Blocked**:
- If user is blocked and increases their limit in settings
- System immediately re-checks and unblocks if new limit not exceeded
- No page refresh required (real-time update)

### Behavior Notes (continued)

#### Validation Rules

**Pre-Request Validation**:
- Check limits before sending request to AI service
- Prevents wasted API calls and provides faster feedback

**Post-Request Tracking**:
- After successful AI request, update usage count
- Trigger alert checks for threshold warnings

### Backend Requirements

#### Limit Checking Algorithm

**Pseudocode**:
```
function checkUsageLimits(userId):
  config = getUserAIConfig(userId)
  
  if not config.usageLimits.enabled:
    return { allowed: true }
  
  currentDate = getCurrentDateUTC()  // YYYY-MM-DD format
  currentMonth = getCurrentMonthUTC()  // YYYY-MM format
  
  // Check daily limit first
  if config.usageLimits.daily.enabled:
    dailyUsage = getDailyUsageTokens(userId, currentDate)
    if dailyUsage >= config.usageLimits.daily.tokenLimit:
      resetTime = getNextDayMidnightUTC()
      return {
        allowed: false,
        reason: "Daily token limit exceeded",
        limitType: LimitPeriod.DAILY,
        resetsAt: resetTime,
        usage: dailyUsage,
        limit: config.usageLimits.daily.tokenLimit
      }
  
  // Check monthly limit
  if config.usageLimits.monthly.enabled:
    monthlyUsage = getMonthlyUsageTokens(userId, currentMonth)
    if monthlyUsage >= config.usageLimits.monthly.tokenLimit:
      resetTime = getNextMonthFirstDayUTC()
      return {
        allowed: false,
        reason: "Monthly token limit exceeded",
        limitType: LimitPeriod.MONTHLY,
        resetsAt: resetTime,
        usage: monthlyUsage,
        limit: config.usageLimits.monthly.tokenLimit
      }
  
  return { allowed: true }
```

#### API Endpoints

**Limit Check Response** (embedded in AI request response):

When limit is exceeded, AI endpoints return:
```http
HTTP 429 Too Many Requests
```

```json
{
  "success": false,
  "error": "USAGE_LIMIT_EXCEEDED",
  "message": "Daily token limit exceeded",
  "limitType": "daily",
  "usage": 50000,
  "limit": 50000,
  "resetsAt": 1738281600000,  // Unix timestamp in ms (UTC)
  "resetsAtReadable": "2026-01-31T00:00:00Z"
}
```

#### Database Operations

**Query Daily Usage**:
```javascript
// Get total tokens used today
db.ai_daily_usage.findOne({
  userId: ObjectId(userId),
  date: "2026-01-30"  // YYYY-MM-DD in UTC
})
// Returns: { totalTokens: Number }
```

**Query Monthly Usage**:
```javascript
// Get total tokens used this month
db.ai_usage_summary.findOne({
  userId: ObjectId(userId),
  month: "2026-01"  // YYYY-MM in UTC
})
// Returns: { totalTokens: Number }
```

**Required Indexes**:
```javascript
// For fast daily lookups
db.ai_daily_usage.createIndex({ userId: 1, date: -1 });

// For fast monthly lookups  
db.ai_usage_summary.createIndex({ userId: 1, month: -1 });
```

#### Business Logic

**Reset Time Calculation**:
- **Daily Reset**: Next day at 00:00:00 UTC
  - Example: Current time 2026-01-30 15:30:00 UTC → Reset at 2026-01-31 00:00:00 UTC
- **Monthly Reset**: 1st day of next month at 00:00:00 UTC
  - Example: Current time 2026-01-30 → Reset at 2026-02-01 00:00:00 UTC

**UTC Timestamps**:
- All timestamps stored in UTC
- Frontend converts to user's local timezone for display
- Timezone conversion is UI-only, never affects backend logic

**Limit Priority Logic**:
1. Check daily limit first (if enabled)
2. Return immediately if daily limit exceeded
3. Only check monthly limit if daily check passes
4. This ensures faster response times (daily checks are simpler)

#### Security Requirements

- Limit checks must happen server-side (never trust client)
- User cannot bypass limits by manipulating requests
- Ensure usage tracking is atomic to prevent race conditions

#### Performance Requirements

- Limit check must complete in < 50ms
- Use database indexes for fast lookups
- Consider caching user's limit configuration (TTL: 5 minutes)
- Consider caching today's/this month's usage count (TTL: 1 minute, invalidate on updates)

**Caching Strategy** (optional optimization):
```
cache.get("usage_limit_" + userId + "_" + currentDate)
// If miss, query database and cache result
```

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- `LimitPeriod.DAILY`
- `LimitPeriod.MONTHLY`
- `AIAlertType.DAILY_LIMIT_EXCEEDED`
- `AIAlertType.MONTHLY_LIMIT_EXCEEDED`

---

## Feature 3: Reset Time Handling

### Overview

Daily limits reset at midnight UTC, and monthly limits reset on the 1st of each month at midnight UTC. The UI displays reset times in the user's local timezone.

### UI Requirements

#### Minimum Required Components

**Reset Time Display**:
- Absolute time display: "Resets at: 12:00 AM" (in user's timezone)
- Relative time display: "(in 6 hours)"
- Both absolute and relative should update dynamically

**Format Examples**:
- User in UTC+7: "Resets at: 7:00 AM (in 6 hours)"
- User in UTC-5: "Resets at: 7:00 PM tomorrow (in 30 hours)"

#### Responsive Behavior

**Dynamic Updates**:
- Countdown should update every minute
- When reset time is reached, UI should automatically:
  - Remove blocking banner
  - Re-enable AI features
  - Reset usage display to 0

### Behavior Notes

#### User Flows

**Approaching Reset Time**:
1. User blocked at 6:00 PM (limit exceeded)
2. UI shows "Resets at: 12:00 AM (in 6 hours)"
3. Every minute, countdown updates: "(in 5 hours 59 minutes)", etc.
4. At exactly 12:00 AM (local time = 00:00 UTC), usage resets
5. Banner disappears, features re-enable
6. User can make new AI requests

#### Edge Cases

**Timezone Detection**:
- Use browser's timezone: `Intl.DateTimeFormat().resolvedOptions().timeZone`
- If detection fails, fallback to UTC display with note: "Times shown in UTC"

**Daylight Saving Time**:
- Reset time remains at 00:00 UTC regardless of DST changes
- Local display time may shift during DST transitions

**User Changes Timezone**:
- If user travels to new timezone, display adjusts automatically
- Reset time calculation remains UTC-based

### Backend Requirements

#### Reset Time Calculation

**Daily Reset**:
```java
public ZonedDateTime getNextDailyResetUTC() {
    ZonedDateTime now = ZonedDateTime.now(ZoneOffset.UTC);
    ZonedDateTime nextMidnight = now.toLocalDate()
        .plusDays(1)
        .atStartOfDay(ZoneOffset.UTC);
    return nextMidnight;
}
```

**Monthly Reset**:
```java
public ZonedDateTime getNextMonthlyResetUTC() {
    ZonedDateTime now = ZonedDateTime.now(ZoneOffset.UTC);
    ZonedDateTime firstOfNextMonth = now.toLocalDate()
        .plusMonths(1)
        .withDayOfMonth(1)
        .atStartOfDay(ZoneOffset.UTC);
    return firstOfNextMonth;
}
```

#### API Response Format

**Reset Time in Responses**:
```json
{
  "resetsAt": 1738281600000,  // Unix timestamp in milliseconds (UTC)
  "resetsAtReadable": "2026-01-31T00:00:00Z"  // ISO 8601 format
}
```

Frontend converts to user's timezone:
```javascript
const resetDate = new Date(resetsAt);
const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
// Display in user's local time
```

#### Database Operations

**Usage Documents Use UTC Dates**:
```javascript
// ai_daily_usage documents
{
  "date": "2026-01-30",  // YYYY-MM-DD in UTC
  "totalTokens": 45000,
  // ...
}

// ai_usage_summary documents  
{
  "month": "2026-01",  // YYYY-MM in UTC
  "totalTokens": 450000,
  // ...
}
```

**Creating New Daily Usage Document**:
- Use current UTC date as the `date` field
- This ensures consistent reset behavior globally

#### Required Constants

From [constants-and-enums.md](./constants-and-enums.md):
- (No specific constants needed for this feature)

---

## Database Schema

### ai_daily_usage Collection

```javascript
{
  "_id": ObjectId,
  "userId": ObjectId,  // Reference to users collection
  "date": String,      // YYYY-MM-DD format in UTC, e.g., "2026-01-30"
  "totalTokens": Number,
  "totalCost": Number,
  "calls": Number,
  "byFeature": {
    "VOCAB_GENERATION": {
      "tokens": Number,
      "cost": Number,
      "calls": Number
    },
    // ... other features
  },
  "byModel": {
    "gemini-1.5-flash-002": {
      "tokens": Number,
      "cost": Number,
      "calls": Number
    },
    // ... other models
  },
  "createdAt": Number,  // Unix timestamp
  "updatedAt": Number   // Unix timestamp
}
```

**Indexes**:
```javascript
db.ai_daily_usage.createIndex({ userId: 1, date: -1 });
db.ai_daily_usage.createIndex({ date: 1 });  // For cleanup jobs
```

**TTL Index** (optional, for automatic cleanup):
```javascript
// Automatically delete records older than 90 days
db.ai_daily_usage.createIndex(
  { createdAt: 1 },
  { expireAfterSeconds: 7776000 }  // 90 days
);
```

---

## Summary

This document specifies three main features for daily/monthly usage limits:

1. **Limit Configuration** - Users can enable and configure daily/monthly token limits with alert thresholds
2. **Limit Enforcement** - System blocks AI requests when limits are exceeded, with priority given to daily over monthly
3. **Reset Time Handling** - Limits reset at midnight UTC (daily) or 1st of month UTC (monthly), with timezone-adjusted UI display

All features use UTC for backend calculations and provide timezone-aware displays for users.
