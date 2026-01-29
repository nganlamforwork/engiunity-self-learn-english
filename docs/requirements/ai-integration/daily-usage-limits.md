## Daily Usage Limit Behavior

### Limit Enforcement

**When daily limit is reached (100%)**:
1. All AI features are **blocked** until next day
2. User sees critical alert with reset time
3. UI shows "Daily limit reached" message
4. API returns `429 Too Many Requests` with reset time

**UI Example**:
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

### Reset Times

- **Daily Limit**: Resets at **midnight (00:00)** in user's timezone
- **Monthly Limit**: Resets on **1st of each month** at midnight

### Priority

If both daily and monthly limits are enabled:
- Check **daily limit first**
- If daily limit OK, then check monthly limit
- Block if **either** limit is exceeded

### Limit Configuration UI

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

### Backend Implementation

```typescript
async function checkUsageLimits(userId: string): Promise<{
  allowed: boolean;
  reason?: string;
  resetsAt?: number;
}> {
  const config = await getUserAIConfig(userId);
  
  if (!config.usageLimits.enabled) {
    return { allowed: true };
  }
  
  const today = startOfDay(new Date());
  const thisMonth = startOfMonth(new Date());
  
  // Check daily limit first
  if (config.usageLimits.daily.enabled) {
    const dailyUsage = await getDailyUsage(userId, today);
    if (dailyUsage >= config.usageLimits.daily.tokenLimit) {
      return {
        allowed: false,
        reason: "Daily token limit exceeded",
        resetsAt: startOfDay(addDays(new Date(), 1)).getTime()
      };
    }
  }
  
  // Check monthly limit
  if (config.usageLimits.monthly.enabled) {
    const monthlyUsage = await getMonthlyUsage(userId, thisMonth);
    if (monthlyUsage >= config.usageLimits.monthly.tokenLimit) {
      return {
        allowed: false,
        reason: "Monthly token limit exceeded",
        resetsAt: startOfMonth(addMonths(new Date(), 1)).getTime()
      };
    }
  }
  
  return { allowed: true };
}
```

### Usage Tracking

**Daily Usage Collection**:
```javascript
// Collection: ai_daily_usage
{
  "_id": ObjectId,
  "userId": ObjectId,
  "date": "2026-01-30",       // YYYY-MM-DD
  "totalTokens": Number,
  "totalCost": Number,
  "calls": Number,
  "byFeature": { ... },
  "byModel": { ... },
  "updatedAt": Number
}
```

**Index**:
```javascript
db.ai_daily_usage.createIndex({ userId: 1, date: -1 });
```
