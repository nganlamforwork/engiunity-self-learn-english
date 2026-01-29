# AI User Management & Usage Tracking

## Overview

This document specifies how users manage their AI API keys, select models, and track their AI usage. Since this is a **no-budget project**, users must provide their own Google AI API keys to use AI-powered features.

> [!IMPORTANT]
> **No Free AI Usage**: The application does NOT provide free AI credits. Users must bring their own Google AI API key.

---

## User API Key Management

### API Key Storage

**Security Requirements**:
- User API keys are **encrypted at rest** using AES-256
- Keys are **never exposed** to the frontend after initial setup
- Keys are **never logged** in plain text
- Backend validates keys before storage

### User Profile Schema Extension

```javascript
{
  "userId": ObjectId,
  "aiConfiguration": {
    "provider": "google_gemini",  // Currently only Google supported
    "apiKey": {
      "encrypted": String,        // AES-256 encrypted API key
      "iv": String,               // Initialization vector for decryption
      "createdAt": Number,        // Epoch milliseconds
      "lastValidated": Number,    // Last successful API call
      "isValid": Boolean          // Key validation status
    },
    "modelSelectionMode": "flexible" | "strict",
    
    // FLEXIBLE MODE: System suggests per feature, user can override
    "recommendedModels": {
      "vocabGeneration": "gemini-1.5-flash-002",
      "narrativeGeneration": "gemini-1.5-flash-002",
      "codeSwitching": "gemini-1.5-flash-002",
      "writingEvaluation": "gemini-1.5-pro-002",
      "contentRewrite": "gemini-1.5-pro-002"
    },
    
    // STRICT MODE: One model for ALL features
    "strictModeModel": "gemini-1.5-flash-002",  // Used when mode = "strict"
    
    "usageLimits": {
      "enabled": Boolean,
      "daily": {
        "enabled": Boolean,
        "tokenLimit": Number,        // Daily token limit
        "alertThresholds": [80, 90, 100]
      },
      "monthly": {
        "enabled": Boolean,
        "tokenLimit": Number,        // Monthly token limit
        "alertThresholds": [80, 90, 100]
      }
    },
    "notifications": {
      "emailAlerts": Boolean,
      "inAppAlerts": Boolean
    }
  },
  "createdAt": Number,
  "updatedAt": Number
}
```

---

## Model Selection Modes

### 1. Flexible Mode (Default)

**Behavior**:
- System **suggests optimal model** for each feature (based on quality/cost balance)
- User **can override** the suggestion and choose a different model
- Model selector dropdown is **enabled** and changeable
- Different features can use different models
- UI shows recommended model with option to change

**Use Case**: Users who want system recommendations but retain control to optimize costs or quality per task.

**UI Example**:
```
┌─────────────────────────────────────────┐
│ Generate Vocabulary                     │
├─────────────────────────────────────────┤
│ Topic: Technology                       │
│ Sub-topic: Smartphones                  │
│ Level: B2                               │
│                                         │
│ AI Model: [Gemini 1.5 Flash ▼]        │
│           ├─ Gemini 1.5 Flash-8B       │
│           ├─ Gemini 1.5 Flash ✓ (Recommended) │
│           └─ Gemini 1.5 Pro            │
│                                         │
│ Estimated: ~500 tokens (~$0.04)        │
│                                         │
│ [Generate] [Cancel]                    │
└─────────────────────────────────────────┘
```

**System Recommendations**:
- **Vocabulary Generation**: `gemini-1.5-flash-002` (fast, accurate, cost-effective)
- **Narrative Generation**: `gemini-1.5-flash-002` (creative, good quality)
- **Code-Switching Translation**: `gemini-1.5-flash-002` (sufficient for translation)
- **Writing Evaluation**: `gemini-1.5-pro-002` (detailed analysis needed)
- **Content Rewrite**: `gemini-1.5-pro-002` (high quality output)

---

### 2. Strict Mode

**Behavior**:
- User sets **ONE default model** for **ALL features**
- System **always uses** that single model regardless of feature
- Model selector is **shown but DISABLED** (read-only, grayed out)
- Consistent model across all AI operations
- Simpler cost prediction (same rate for everything)

**Use Case**: Users who want predictable costs, consistent quality, or want to use one specific model (e.g., always use Flash-8B for lowest cost, or always use Pro for best quality).

**UI Example**:
```
┌─────────────────────────────────────────┐
│ Generate Vocabulary                     │
├─────────────────────────────────────────┤
│ Topic: Technology                       │
│ Sub-topic: Smartphones                  │
│ Level: B2                               │
│                                         │
│ AI Model: [Gemini 1.5 Flash-8B 🔒]    │
│           (Strict mode: using your     │
│            default model for all AI)   │
│                                         │
│ Estimated: ~500 tokens (~$0.02)        │
│                                         │
│ [Generate] [Cancel]                    │
└─────────────────────────────────────────┘
```

**Configuration**:
User sets their preferred model in settings:
```
┌─────────────────────────────────────────┐
│ AI Settings - Strict Mode               │
├─────────────────────────────────────────┤
│ Default Model for ALL features:         │
│ [Gemini 1.5 Flash-8B ▼]                │
│                                         │
│ This model will be used for:           │
│ • Vocabulary Generation                │
│ • Narrative Generation                 │
│ • Writing Evaluation                   │
│ • Content Rewrite                      │
│ • All other AI features                │
│                                         │
│ [Save]                                 │
└─────────────────────────────────────────┘
```

---

### Comparison Table

| Aspect | Flexible Mode | Strict Mode |
|--------|---------------|-------------|
| **Model Selection** | System suggests, user can change | User sets one model for all |
| **Per Feature** | Different models per feature | Same model for everything |
| **UI Control** | Dropdown enabled | Dropdown disabled (read-only) |
| **Cost Optimization** | Can optimize per task | Predictable, consistent cost |
| **Quality Control** | Can use Pro for complex tasks | Consistent quality level |
| **User Effort** | More decisions per task | Set once, forget |
| **Best For** | Users who want control | Users who want simplicity |

---

## API Endpoints

### Setup & Configuration

#### Set API Key
```http
POST /api/v1/users/ai/api-key
```

**Request**:
```json
{
  "apiKey": "AIzaSyD..."  // Plain text, will be encrypted server-side
}
```

**Response**:
```json
{
  "success": true,
  "message": "API key saved and validated successfully",
  "isValid": true,
  "lastValidated": 1738195200000
}
```

**Validation Process**:
1. Encrypt API key using AES-256
2. Test key with a simple AI call
3. Store encrypted key if valid
4. Return validation status

---

#### Update Model Selection Mode
```http
PUT /api/v1/users/ai/model-selection-mode
```

**Request**:
```json
{
  "mode": "flexible" | "strict"
}
```

**Response**:
```json
{
  "success": true,
  "mode": "flexible"
}
```

---

#### Update Model Configuration
```http
PUT /api/v1/users/ai/model-configuration
```

**For Flexible Mode**:
```json
{
  "mode": "flexible",
  "recommendedModels": {
    "vocabGeneration": "gemini-1.5-flash-8b",
    "writingEvaluation": "gemini-1.5-pro-002"
  }
}
```

**For Strict Mode**:
```json
{
  "mode": "strict",
  "strictModeModel": "gemini-1.5-flash-8b"
}
```

**Response**:
```json
{
  "success": true,
  "modelSelectionMode": "strict",
  "strictModeModel": "gemini-1.5-flash-8b"
}
```

---

#### Set Usage Limits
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
  "usageLimits": {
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
}
```

---

#### Get AI Configuration
```http
GET /api/v1/users/ai/configuration
```

**Response (Flexible Mode)**:
```json
{
  "provider": "google_gemini",
  "hasApiKey": true,
  "isValid": true,
  "lastValidated": 1738195200000,
  "modelSelectionMode": "flexible",
  "recommendedModels": {
    "vocabGeneration": "gemini-1.5-flash-002",
    "narrativeGeneration": "gemini-1.5-flash-002",
    "codeSwitching": "gemini-1.5-flash-002",
    "writingEvaluation": "gemini-1.5-pro-002",
    "contentRewrite": "gemini-1.5-pro-002"
  },
  "usageLimits": {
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
}
```

**Response (Strict Mode)**:
```json
{
  "provider": "google_gemini",
  "hasApiKey": true,
  "isValid": true,
  "lastValidated": 1738195200000,
  "modelSelectionMode": "strict",
  "strictModeModel": "gemini-1.5-flash-8b",
  "usageLimits": {
    "enabled": true,
    "monthlyTokenLimit": 1000000,
    "alertThresholds": [80, 90, 100]
  }
}
```

---

## AI Usage Tracking

### Usage History Collection

```javascript
// Collection: ai_usage_history
{
  "_id": ObjectId,
  "userId": ObjectId,
  "provider": "google_gemini",
  "model": "gemini-1.5-flash-002",
  "feature": "VOCAB_GENERATION" | "NARRATIVE_GENERATION" | "WRITING_EVALUATION" | "CONTENT_REWRITE" | "CODE_SWITCHING",
  "featureContext": {
    "sessionId": ObjectId,      // For vocab mastery
    "attemptId": ObjectId,      // For writing evaluation
    // Other feature-specific context
  },
  "usage": {
    "promptTokens": Number,
    "completionTokens": Number,
    "totalTokens": Number
  },
  "cost": {
    "inputCost": Number,        // USD
    "outputCost": Number,       // USD
    "totalCost": Number         // USD
  },
  "status": "success" | "error" | "rate_limit" | "invalid_key",
  "errorMessage": String,       // If status is error
  "requestDuration": Number,    // Milliseconds
  "timestamp": Number,          // Epoch milliseconds
  "createdAt": Number
}
```

**Indexes**:
```javascript
db.ai_usage_history.createIndex({ userId: 1, timestamp: -1 });
db.ai_usage_history.createIndex({ userId: 1, feature: 1 });
db.ai_usage_history.createIndex({ userId: 1, createdAt: 1 });
```

---

### Usage Summary Collection

```javascript
// Collection: ai_usage_summary (aggregated monthly)
{
  "_id": ObjectId,
  "userId": ObjectId,
  "month": "2026-01",           // YYYY-MM format
  "provider": "google_gemini",
  "totalTokens": Number,
  "totalCost": Number,          // USD
  "byFeature": {
    "VOCAB_GENERATION": {
      "calls": Number,
      "tokens": Number,
      "cost": Number
    },
    "NARRATIVE_GENERATION": {
      "calls": Number,
      "tokens": Number,
      "cost": Number
    },
    "WRITING_EVALUATION": {
      "calls": Number,
      "tokens": Number,
      "cost": Number
    },
    "CONTENT_REWRITE": {
      "calls": Number,
      "tokens": Number,
      "cost": Number
    }
  },
  "byModel": {
    "gemini-1.5-flash-002": {
      "calls": Number,
      "tokens": Number,
      "cost": Number
    },
    "gemini-1.5-pro-002": {
      "calls": Number,
      "tokens": Number,
      "cost": Number
    }
  },
  "updatedAt": Number
}
```

---

## Usage Tracking APIs

### Get Usage History
```http
GET /api/v1/users/ai/usage/history
```

**Query Parameters**:
- `startDate` (optional): Epoch milliseconds
- `endDate` (optional): Epoch milliseconds
- `feature` (optional): Filter by feature
- `limit` (optional): Default 50, max 200
- `offset` (optional): For pagination

**Response**:
```json
{
  "history": [
    {
      "id": "507f1f77bcf86cd799439011",
      "feature": "VOCAB_GENERATION",
      "model": "gemini-1.5-flash-002",
      "usage": {
        "promptTokens": 450,
        "completionTokens": 320,
        "totalTokens": 770
      },
      "cost": {
        "totalCost": 0.058
      },
      "status": "success",
      "timestamp": 1738195200000
    }
  ],
  "pagination": {
    "total": 150,
    "limit": 50,
    "offset": 0
  }
}
```

---

### Get Usage Summary
```http
GET /api/v1/users/ai/usage/summary
```

**Query Parameters**:
- `period`: `"current_month"` | `"last_month"` | `"last_3_months"` | `"all_time"`

**Response**:
```json
{
  "period": "current_month",
  "month": "2026-01",
  "totalTokens": 125000,
  "totalCost": 9.38,
  "totalCalls": 45,
  "byFeature": {
    "VOCAB_GENERATION": {
      "calls": 20,
      "tokens": 50000,
      "cost": 3.75
    },
    "NARRATIVE_GENERATION": {
      "calls": 15,
      "tokens": 35000,
      "cost": 2.63
    },
    "WRITING_EVALUATION": {
      "calls": 8,
      "tokens": 30000,
      "cost": 2.25
    },
    "CONTENT_REWRITE": {
      "calls": 2,
      "tokens": 10000,
      "cost": 0.75
    }
  },
  "byModel": {
    "gemini-1.5-flash-002": {
      "calls": 35,
      "tokens": 85000,
      "cost": 6.38
    },
    "gemini-1.5-pro-002": {
      "calls": 10,
      "tokens": 40000,
      "cost": 3.00
    }
  },
  "limits": {
    "daily": {
      "enabled": true,
      "limit": 50000,
      "currentUsage": 12000,
      "percentageUsed": 24.0,
      "remaining": 38000,
      "resetsAt": 1738281600000  // Next day midnight
    },
    "monthly": {
      "enabled": true,
      "limit": 1000000,
      "currentUsage": 125000,
      "percentageUsed": 12.5,
      "remaining": 875000,
      "resetsAt": 1740873600000  // Next month 1st
    }
  }
}
```

---

### Get Usage Analytics
```http
GET /api/v1/users/ai/usage/analytics
```

**Response**:
```json
{
  "dailyUsage": [
    {
      "date": "2026-01-29",
      "tokens": 15000,
      "cost": 1.13,
      "calls": 8
    },
    {
      "date": "2026-01-30",
      "tokens": 12000,
      "cost": 0.90,
      "calls": 6
    }
  ],
  "topFeatures": [
    {
      "feature": "VOCAB_GENERATION",
      "percentage": 40,
      "tokens": 50000
    },
    {
      "feature": "NARRATIVE_GENERATION",
      "percentage": 28,
      "tokens": 35000
    }
  ],
  "costTrend": "increasing" | "decreasing" | "stable",
  "averageCostPerDay": 1.25,
  "projectedMonthlyCost": 37.50
}
```

---

## Alert System

### Alert Types

| Alert Type | Trigger | Notification |
|------------|---------|--------------|
| **Daily Usage Threshold** | 80%, 90%, 100% of daily limit | Email + In-app |
| **Monthly Usage Threshold** | 80%, 90%, 100% of monthly limit | Email + In-app |
| **Invalid API Key** | API call fails with auth error | Email + In-app |
| **High Cost** | Daily cost > 2x average | In-app |
| **Rate Limit** | Google API rate limit hit | In-app |
| **Daily Limit Exceeded** | User hits 100% of daily limit | Email + In-app (blocking) |
| **Monthly Limit Exceeded** | User hits 100% of monthly limit | Email + In-app (blocking) |

### Alert Schema

```javascript
// Collection: ai_alerts
{
  "_id": ObjectId,
  "userId": ObjectId,
  "type": "DAILY_USAGE_THRESHOLD" | "MONTHLY_USAGE_THRESHOLD" | "DAILY_LIMIT_EXCEEDED" | "MONTHLY_LIMIT_EXCEEDED" | "INVALID_KEY" | "HIGH_COST" | "RATE_LIMIT",
  "severity": "info" | "warning" | "critical",
  "message": String,
  "data": {
    "period": "daily" | "monthly",  // For usage threshold alerts
    "currentUsage": Number,
    "limit": Number,
    "percentage": Number
    // Type-specific data
  },
  "isRead": Boolean,
  "isSent": Boolean,           // Email sent
  "createdAt": Number
}
```

### Alert Examples

**Daily 80% Usage Threshold**:
```json
{
  "type": "DAILY_USAGE_THRESHOLD",
  "severity": "warning",
  "message": "You've used 80% of your daily token limit",
  "data": {
    "period": "daily",
    "currentUsage": 40000,
    "limit": 50000,
    "percentage": 80,
    "remaining": 10000,
    "resetsAt": 1738281600000
  }
}
```

**Monthly 80% Usage Threshold**:
```json
{
  "type": "MONTHLY_USAGE_THRESHOLD",
  "severity": "warning",
  "message": "You've used 80% of your monthly token limit",
  "data": {
    "period": "monthly",
    "currentUsage": 800000,
    "limit": 1000000,
    "percentage": 80,
    "remaining": 200000,
    "resetsAt": 1740873600000
  }
}
```

**Daily Limit Exceeded**:
```json
{
  "type": "DAILY_LIMIT_EXCEEDED",
  "severity": "critical",
  "message": "Daily token limit reached. AI features will be unavailable until tomorrow.",
  "data": {
    "period": "daily",
    "currentUsage": 50000,
    "limit": 50000,
    "percentage": 100,
    "resetsAt": 1738281600000
  }
}
```

**Invalid API Key**:
```json
{
  "type": "INVALID_KEY",
  "severity": "critical",
  "message": "Your Google AI API key is invalid or expired",
  "data": {
    "lastValidated": 1738195200000,
    "errorCode": "INVALID_API_KEY"
  }
}
```

---

## Cost Calculation

### Model Pricing (Google Gemini)

| Model | Input Cost | Output Cost |
|-------|------------|-------------|
| `gemini-1.5-flash-002` | $0.075 / 1M tokens | $0.30 / 1M tokens |
| `gemini-1.5-flash-8b` | $0.0375 / 1M tokens | $0.15 / 1M tokens |
| `gemini-1.5-pro-002` | $1.25 / 1M tokens | $5.00 / 1M tokens |
| `gemini-2.0-flash-exp` | Free (experimental) | Free (experimental) |

### Cost Calculation Logic

```typescript
function calculateCost(
  model: string,
  promptTokens: number,
  completionTokens: number
): { inputCost: number; outputCost: number; totalCost: number } {
  const pricing = MODEL_PRICING[model];
  
  const inputCost = (promptTokens / 1_000_000) * pricing.input;
  const outputCost = (completionTokens / 1_000_000) * pricing.output;
  const totalCost = inputCost + outputCost;
  
  return {
    inputCost: parseFloat(inputCost.toFixed(6)),
    outputCost: parseFloat(outputCost.toFixed(6)),
    totalCost: parseFloat(totalCost.toFixed(6))
  };
}
```

---

## User Onboarding Flow

### Step 1: API Key Setup

```
┌─────────────────────────────────────────┐
│ Setup AI Features                       │
├─────────────────────────────────────────┤
│ To use AI-powered features, you need   │
│ to provide your own Google AI API key. │
│                                         │
│ [Get Free API Key from Google]         │
│                                         │
│ Enter your API key:                    │
│ ┌─────────────────────────────────┐   │
│ │ AIzaSyD...                      │   │
│ └─────────────────────────────────┘   │
│                                         │
│ ✓ Your key is encrypted and secure    │
│                                         │
│ [Validate & Save]                      │
└─────────────────────────────────────────┘
```

### Step 2: Model Selection Mode

```
┌─────────────────────────────────────────┐
│ Choose Model Selection Mode             │
├─────────────────────────────────────────┤
│ ● Flexible (Recommended)               │
│   System suggests optimal model per    │
│   feature, but you can change it       │
│   Best for: Cost optimization          │
│                                         │
│ ○ Strict                               │
│   Use ONE model for ALL AI features    │
│   Best for: Predictable costs          │
│                                         │
│ [Continue]                             │
└─────────────────────────────────────────┘
```

### Step 3: Model Configuration

**If Flexible Mode Selected**:
```
┌─────────────────────────────────────────┐
│ System Recommendations                  │
├─────────────────────────────────────────┤
│ We'll suggest these models by default: │
│                                         │
│ Vocabulary Generation:                  │
│ → Gemini 1.5 Flash (fast, accurate)   │
│                                         │
│ Narrative Generation:                   │
│ → Gemini 1.5 Flash (creative)         │
│                                         │
│ Writing Evaluation:                     │
│ → Gemini 1.5 Pro (detailed analysis)  │
│                                         │
│ Content Rewrite:                        │
│ → Gemini 1.5 Pro (high quality)       │
│                                         │
│ ℹ️ You can change these anytime        │
│                                         │
│ [Start Using AI]                       │
└─────────────────────────────────────────┘
```

**If Strict Mode Selected**:
```
┌─────────────────────────────────────────┐
│ Choose Your Default Model               │
├─────────────────────────────────────────┤
│ This model will be used for ALL AI     │
│ features (vocab, writing, etc.)        │
│                                         │
│ Select model:                           │
│ ○ Gemini 1.5 Flash-8B                  │
│   Cheapest ($0.0375/1M tokens)         │
│                                         │
│ ● Gemini 1.5 Flash (Recommended)       │
│   Balanced quality & cost              │
│                                         │
│ ○ Gemini 1.5 Pro                       │
│   Best quality ($1.25/1M tokens)       │
│                                         │
│ [Save & Start Using AI]                │
└─────────────────────────────────────────┘
```

---

## Security Considerations

### API Key Encryption

```typescript
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.AI_KEY_ENCRYPTION_KEY; // 32 bytes
const ALGORITHM = 'aes-256-cbc';

function encryptApiKey(apiKey: string): { encrypted: string; iv: string } {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
  
  let encrypted = cipher.update(apiKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return {
    encrypted,
    iv: iv.toString('hex')
  };
}

function decryptApiKey(encrypted: string, iv: string): string {
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    Buffer.from(ENCRYPTION_KEY),
    Buffer.from(iv, 'hex')
  );
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
```

### Security Rules

1. **Never log API keys** in plain text
2. **Never expose keys** to frontend after setup
3. **Validate keys** before storage
4. **Rotate encryption keys** periodically
5. **Use HTTPS** for all API key transmissions
6. **Implement rate limiting** on key validation endpoint

---

## Testing

### Mock User Configuration

**Flexible Mode Example**:
```typescript
const mockUserAIConfigFlexible = {
  provider: "google_gemini",
  apiKey: {
    encrypted: "abc123...",
    iv: "def456...",
    createdAt: 1738195200000,
    lastValidated: 1738195200000,
    isValid: true
  },
  modelSelectionMode: "flexible",
  recommendedModels: {
    vocabGeneration: "gemini-1.5-flash-002",
    narrativeGeneration: "gemini-1.5-flash-002",
    writingEvaluation: "gemini-1.5-pro-002",
    contentRewrite: "gemini-1.5-pro-002"
  },
  usageLimits: {
    enabled: true,
    monthlyTokenLimit: 1000000,
    alertThresholds: [80, 90, 100]
  }
};
```

**Strict Mode Example**:
```typescript
const mockUserAIConfigStrict = {
  provider: "google_gemini",
  apiKey: {
    encrypted: "abc123...",
    iv: "def456...",
    createdAt: 1738195200000,
    lastValidated: 1738195200000,
    isValid: true
  },
  modelSelectionMode: "strict",
  strictModeModel: "gemini-1.5-flash-8b",  // One model for ALL features
  usageLimits: {
    enabled: true,
    monthlyTokenLimit: 1000000,
    alertThresholds: [80, 90, 100]
  }
};
```

---

## Future Enhancements

- [ ] Support for OpenAI API keys
- [ ] Support for Anthropic API keys
- [ ] Multi-provider key management
- [ ] Cost prediction before AI calls
- [ ] Budget recommendations based on usage patterns
- [ ] Team/organization shared API keys
- [ ] API key rotation reminders
