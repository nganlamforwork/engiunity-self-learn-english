# User AI Service API

Endpoints for managing User AI Configuration, API Keys, and Usage Limits.

## Get Configuration
`GET /api/v1/users/ai/config`

Retrieves the user's current AI settings, including masked API keys and usage limits.

### Response (200 OK)
```json
{
  "id": "config-id",
  "userId": "user-id",
  "apiKeys": [
    {
      "id": "key-uuid",
      "label": "Primary Key",
      "priority": 1,
      "valid": true,
      "maskedKey": "AIza...5f8a",
      "createdAt": 1700000000000,
      "lastValidated": 1700000000000,
      "availableModels": [
        {
          "providerType": "GOOGLE_GEMINI",
          "name": "models/gemini-1.5-flash",
          "displayName": "Gemini 1.5 Flash",
          "version": "001",
          "inputTokenLimit": 1048576,
          "outputTokenLimit": 8192
        }
      ]
    }
  ],
  "modelSelectionMode": "SMART_ROUTING",
  "strictModeModel": null,
  "retryMode": "RETRY_IN_ORDER",
  "usageLimits": {
    "enabled": true,
    "daily": {
        "tokenLimit": 50000,
        "requestLimit": 100,
        "alertThreshold": 0.8
    },
    "monthly": {
        "tokenLimit": 1000000,
        "requestLimit": 5000,
        "alertThreshold": 0.9
    }
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-02T12:00:00Z"
}
```

---

## Initial Setup
`POST /api/v1/users/ai/setup`

Sets up the first API key for a user.

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `apiKey` | String | Yes | Valid Google Gemini API Key |
| `label` | String | No | Optional label for the key (e.g. "Primary Key") |

### Response (200 OK)
```json
{
  "id": "config-id",
  "userId": "user-id",
  "apiKeys": [
    {
      "id": "new-key-uuid",
      "label": "Primary Key",
      "priority": 1,
      "valid": true,
      "maskedKey": "AIza...5f8a",
      "createdAt": 1700000000000,
      "lastValidated": 1700000000000
    }
  ],
  "modelSelectionMode": "SMART_ROUTING",
  "strictModeModel": null,
  "retryMode": "RETRY_IN_ORDER",
  "usageLimits": {
    "enabled": true,
    "daily": { "tokenLimit": 50000, "requestLimit": 100, "alertThreshold": 0.8 },
    "monthly": { "tokenLimit": 1000000, "requestLimit": 5000, "alertThreshold": 0.9 }
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:05Z"
}
```

---

## Add API Key
`POST /api/v1/users/ai/keys`

Adds a new API key to the user's configuration.

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `apiKey` | String | Yes | Valid Google Gemini API Key |
| `label` | String | No | Optional label for the key (e.g. "Backup Key") |

### Response (200 OK)
```json
{
  "id": "config-id",
  "userId": "user-id",
  "apiKeys": [
    {
      "id": "key-1-uuid",
      "label": "Primary Key",
      "priority": 1,
      "valid": true,
      "maskedKey": "AIza...5f8a",
      "createdAt": 1700000000000,
      "lastValidated": 1700000000000
    },
    {
      "id": "key-2-uuid",
      "label": "Backup Key",
      "priority": 2,
      "valid": true,
      "maskedKey": "AIza...9x1z",
      "createdAt": 1700000005000,
      "lastValidated": 1700000005000
    }
  ],
  "modelSelectionMode": "SMART_ROUTING",
  "strictModeModel": null,
  "retryMode": "RETRY_IN_ORDER",
  "usageLimits": {
    "enabled": true,
    "daily": { "tokenLimit": 50000, "requestLimit": 100, "alertThreshold": 0.8 },
    "monthly": { "tokenLimit": 1000000, "requestLimit": 5000, "alertThreshold": 0.9 }
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-02T10:00:00Z"
}
```

---

## Update API Key
`PUT /api/v1/users/ai/keys/{keyId}`

Updates properties of an existing API key.

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `label` | String | Yes | New label for the key |

### Response (200 OK)
```json
{
  "id": "config-id",
  "userId": "user-id",
  "apiKeys": [
    {
      "id": "key-1-uuid",
      "label": "My Renamed Key",
      "priority": 1,
      "valid": true,
      "maskedKey": "AIza...5f8a",
      "createdAt": 1700000000000,
      "lastValidated": 1700000000000
    }
  ],
  "modelSelectionMode": "SMART_ROUTING",
  "strictModeModel": null,
  "retryMode": "RETRY_IN_ORDER",
  "usageLimits": {
    "enabled": true,
    "daily": { "tokenLimit": 50000, "requestLimit": 100, "alertThreshold": 0.8 },
    "monthly": { "tokenLimit": 1000000, "requestLimit": 5000, "alertThreshold": 0.9 }
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-03T15:30:00Z"
}
```

---

## Rearrange API Keys
`PUT /api/v1/users/ai/keys/rearrange`

Rearranges the priority of API keys by providing a list of Key IDs in the desired order.

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `orderedKeyIds` | List<String> | Yes | List of API Key UUIDs in the new order (must contain all existing keys) |

### Response (200 OK)
Returns the updated `AIConfig` with keys reordered.

---


## Remove API Key
`DELETE /api/v1/users/ai/keys/{keyId}`

Removes an API key from the user's configuration.

### Response (200 OK)
```json
{
  "id": "config-id",
  "userId": "user-id",
  "apiKeys": [],
  "modelSelectionMode": "SMART_ROUTING",
  "strictModeModel": null,
  "retryMode": "RETRY_IN_ORDER",
  "usageLimits": {
    "enabled": true,
    "daily": { "tokenLimit": 50000, "requestLimit": 100, "alertThreshold": 0.8 },
    "monthly": { "tokenLimit": 1000000, "requestLimit": 5000, "alertThreshold": 0.9 }
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-04T09:00:00Z"
}
```

---

## Update Model Selection
`PUT /api/v1/users/ai/model-selection`

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `mode` | String | Yes | `SMART_ROUTING`, `CHEAPEST`, `PERFORMANCE`, `STRICT`, `FLEXIBLE` |
| `strictModeModel` | String | Cond. | Required if mode is `STRICT`. Example: `gemini-1.5-flash-002` |

### Response (200 OK)
```json
{
  "id": "config-id",
  "userId": "user-id",
  "apiKeys": [
    {
      "id": "key-1-uuid",
      "label": "Primary Key",
      "priority": 1,
      "valid": true,
      "maskedKey": "AIza...5f8a",
      "createdAt": 1700000000000,
      "lastValidated": 1700000000000
    }
  ],
  "modelSelectionMode": "STRICT",
  "strictModeModel": "gemini-1.5-flash-002",
  "retryMode": "RETRY_IN_ORDER",
  "usageLimits": {
    "enabled": true,
    "daily": { "tokenLimit": 50000, "requestLimit": 100, "alertThreshold": 0.8 },
    "monthly": { "tokenLimit": 1000000, "requestLimit": 5000, "alertThreshold": 0.9 }
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-05T11:20:00Z"
}
```

---

## Update Retry Mode
`PUT /api/v1/users/ai/retry-mode`

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `retryMode` | String | Yes | `FIRST_ONLY` (no retry) or `RETRY_IN_ORDER` (try next key) |

### Response (200 OK)
```json
{
  "id": "config-id",
  "userId": "user-id",
  "apiKeys": [ ... ], 
  "modelSelectionMode": "SMART_ROUTING",
  "strictModeModel": null,
  "retryMode": "FIRST_ONLY",
  "usageLimits": { ... },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-06T14:45:00Z"
}
```

---

## Get Usage Summary
`GET /api/v1/users/ai/usage`

### Query Parameters
| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `period` | String | `CURRENT_MONTH` | `TODAY`, `CURRENT_MONTH`, `ALL_TIME` |

### Response (200 OK)
```json
{
  "totalRequests": 150,
  "totalInputTokens": 5000,
  "totalOutputTokens": 20000,
  "totalCost": 0.05,
  "periodStart": "2024-01-01T00:00:00Z",
  "periodEnd": "2024-01-31T23:59:59Z"
}
```

---

## Update Usage Limits
`PUT /api/v1/users/ai/limits`

### Request Body
```json
{
  "enabled": true,
  "daily": {
    "tokenLimit": 50000,
    "requestLimit": 100,
    "alertThreshold": 0.8
  },
  "monthly": {
    "tokenLimit": 1000000,
    "requestLimit": 5000,
    "alertThreshold": 0.9
  }
}
```

### Response (200 OK)
```json
{
  "id": "config-id",
  "userId": "user-id",
  "apiKeys": [ ... ],
  "modelSelectionMode": "SMART_ROUTING",
  "strictModeModel": null,
  "retryMode": "RETRY_IN_ORDER",
  "usageLimits": {
    "enabled": true,
    "daily": {
      "tokenLimit": 50000,
      "requestLimit": 100,
      "alertThreshold": 0.8
    },
    "monthly": {
      "tokenLimit": 1000000,
      "requestLimit": 5000,
      "alertThreshold": 0.9
    }
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-07T16:10:00Z"
}
```

---

## Get Model Suggestion
`GET /api/ai/suggestion/model`

Retrieves the recommended AI model for a specific feature.

### Query Parameters
| Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `feature` | String | Yes | Feature code (e.g., `VOCAB_GENERATION`, `NARRATIVE_GENERATION`, `CODE_SWITCHING`, `WRITING_EVALUATION`, `CONTENT_REWRITE`, `SPEAKING_QUESTION_GEN`, `SPEAKING_GRADING_PER_PART`, `SPEAKING_GRADING_FINAL`, `SPEAKING_EXAMPLE_RESPONSE_GEN`, `WRITING_TASK_GEN`, `WRITING_GRADING`, `WRITING_SAMPLE_ANSWER_REFINE`, `WRITING_SAMPLE_ANSWER_CREATE`) |

### Response (200 OK)
```json
{
  "model": "gemini-1.5-flash-002"
}
```
