# AI Integration: Constants and Enums

## Overview

This document defines all **enums, constants, and data structures** required for the AI integration feature. All hardcoded strings MUST be replaced with these defined constants to avoid magic strings in the codebase.

> [!IMPORTANT]
> **No Magic Strings**: Every string value in the AI integration MUST come from an enum or constant. Never use raw strings like `"strict_mode"` or `"gemini-1.5-flash-002"` directly in code.

> [!NOTE]
> **Document Purpose**: This document is for brainstorming and describing requirements before implementation. The focus is on defining what needs to be built. The actual implementation may use different approaches or structures based on technical constraints and best practices discovered during development.

---

## 1. AI Providers

### Provider Enum

```java
public enum AIProvider {
    GOOGLE_GEMINI("google_gemini");
    
    private final String value;
    
    AIProvider(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static AIProvider fromValue(String value) {
        for (AIProvider provider : AIProvider.values()) {
            if (provider.value.equals(value)) {
                return provider;
            }
        }
        throw new IllegalArgumentException("Unknown AIProvider: " + value);
    }
}
```

**Usage**: Stored in user profile `aiConfiguration.provider`

**Current Support**: Only Google Gemini  
**Future**: OpenAI, Anthropic, etc.

---

## 2. AI Features

### Feature Code Enum

```java
public enum AIFeature {
    VOCAB_GENERATION,
    NARRATIVE_GENERATION,
    CODE_SWITCHING,
    WRITING_EVALUATION,
    CONTENT_REWRITE,
    // Speaking Simulation
    SPEAKING_QUESTION_GEN,
    SPEAKING_GRADING_PER_PART,
    SPEAKING_GRADING_FINAL,
    SPEAKING_EXAMPLE_RESPONSE_GEN,
    // Writing Simulation (IELTS Mock Test + AI Grading)
    WRITING_TASK_GEN,
    WRITING_GRADING,
    WRITING_SAMPLE_ANSWER_REFINE,
    WRITING_SAMPLE_ANSWER_CREATE
}
```

**Usage**:
- API request parameter to specify which feature is being used
- Usage tracking (stored in `ai_usage_history.feature`)
- Analytics and reporting
- Model recommendation lookup

**Schema Reference**: 
- `ai_usage_history.feature`
- `ai_usage_summary.byFeature`

---

## 3. Model Selection

### Model Selection Mode Enum

```java
public enum ModelSelectionMode {
    FLEXIBLE("flexible"),
    STRICT("strict");
    
    private final String value;
    
    ModelSelectionMode(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static ModelSelectionMode fromValue(String value) {
        for (ModelSelectionMode mode : ModelSelectionMode.values()) {
            if (mode.value.equals(value)) {
                return mode;
            }
        }
        throw new IllegalArgumentException("Unknown ModelSelectionMode: " + value);
    }
}
```

**Usage**: 
- User profile `aiConfiguration.modelSelectionMode`
- API requests for mode configuration

**Schema Reference**: `aiConfiguration.modelSelectionMode`

---

### Model Name Enum

```java
public enum GeminiModel {
    FLASH_002("gemini-1.5-flash-002"),
    FLASH_8B("gemini-1.5-flash-8b"),
    PRO_002("gemini-1.5-pro-002"),
    FLASH_2_0_EXP("gemini-2.0-flash-exp");
    
    private final String value;
    
    GeminiModel(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static GeminiModel fromValue(String value) {
        for (GeminiModel model : GeminiModel.values()) {
            if (model.value.equals(value)) {
                return model;
            }
        }
        throw new IllegalArgumentException("Unknown GeminiModel: " + value);
    }
}
```

**Usage**:
- Model selection in UI
- API requests
- Usage tracking
- Cost calculation
- Recommended model mappings

**Schema Reference**: 
- `aiConfiguration.strictModeModel`
- `ai_usage_history.model`
- `ai_usage_summary.byModel`

---

### Recommended Models Mapping

**Constant Class** (not stored per-user):

```java
public class AIConstants {
    
    /**
     * System-wide recommended models for each AI feature
     * This is NOT stored per-user in Flexible Mode
     * Backend and Frontend both reference this constant
     */
    public static final Map<AIFeature, GeminiModel> DEFAULT_RECOMMENDED_MODELS = 
        Map.of(
            AIFeature.VOCAB_GENERATION, GeminiModel.FLASH_002,
            AIFeature.NARRATIVE_GENERATION, GeminiModel.FLASH_002,
            AIFeature.CODE_SWITCHING, GeminiModel.FLASH_002,
            AIFeature.WRITING_EVALUATION, GeminiModel.PRO_002,
            AIFeature.CONTENT_REWRITE, GeminiModel.PRO_002
        );
}
```

**Usage**:
- Backend reads this constant when user is in Flexible Mode
- Frontend displays recommended model in UI
- NOT stored in user profile

**Rationale**:
- **Vocabulary Generation**: Flash (fast, accurate, cost-effective)
- **Narrative Generation**: Flash (creative, good quality)
- **Code-Switching**: Flash (sufficient for translation)
- **Writing Evaluation**: Pro (detailed analysis needed)
- **Content Rewrite**: Pro (high quality output)

---

## 4. API Key Management

### Retry Mode Enum

```java
public enum RetryMode {
    FIRST_ONLY("first_only"),
    RETRY_IN_ORDER("retry_in_order");
    
    private final String value;
    
    RetryMode(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static RetryMode fromValue(String value) {
        for (RetryMode mode : RetryMode.values()) {
            if (mode.value.equals(value)) {
                return mode;
            }
        }
        throw new IllegalArgumentException("Unknown RetryMode: " + value);
    }
}
```

**Usage**: 
- User profile `aiConfiguration.retryMode`
- Backend retry logic

**Schema Reference**: `aiConfiguration.retryMode`

---

## 5. Usage Limits

### Limit Period Enum

```java
public enum LimitPeriod {
    DAILY("daily"),
    MONTHLY("monthly");
    
    private final String value;
    
    LimitPeriod(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static LimitPeriod fromValue(String value) {
        for (LimitPeriod period : LimitPeriod.values()) {
            if (period.value.equals(value)) {
                return period;
            }
        }
        throw new IllegalArgumentException("Unknown LimitPeriod: " + value);
    }
}
```

**Usage**: 
- Alert data
- Usage summary grouping
- API responses

---

## 6. Alert System

### Alert Type Enum

```java
public enum AIAlertType {
    DAILY_USAGE_THRESHOLD("DAILY_USAGE_THRESHOLD"),
    MONTHLY_USAGE_THRESHOLD("MONTHLY_USAGE_THRESHOLD"),
    DAILY_LIMIT_EXCEEDED("DAILY_LIMIT_EXCEEDED"),
    MONTHLY_LIMIT_EXCEEDED("MONTHLY_LIMIT_EXCEEDED"),
    INVALID_KEY("INVALID_KEY"),
    HIGH_COST("HIGH_COST"),
    RATE_LIMIT("RATE_LIMIT"),
    ALL_KEYS_INVALID("ALL_KEYS_INVALID"),
    KEY_QUOTA_WARNING("KEY_QUOTA_WARNING"),
    RETRY_MODE_LATENCY("RETRY_MODE_LATENCY");
    
    private final String value;
    
    AIAlertType(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static AIAlertType fromValue(String value) {
        for (AIAlertType type : AIAlertType.values()) {
            if (type.value.equals(value)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown AIAlertType: " + value);
    }
}
```

### Alert Type Metadata

```java
public class AlertTypeMetadata {
    private final String description;
    private final AlertSeverity severity;
    private final String trigger;
    
    public AlertTypeMetadata(String description, AlertSeverity severity, String trigger) {
        this.description = description;
        this.severity = severity;
        this.trigger = trigger;
    }
    
    public String getDescription() { return description; }
    public AlertSeverity getSeverity() { return severity; }
    public String getTrigger() { return trigger; }
}
```

### Alert Type Descriptions Constant

```java
public class AIConstants {
    
    public static final Map<AIAlertType, AlertTypeMetadata> ALERT_TYPE_DESCRIPTIONS = 
        Map.ofEntries(
            Map.entry(AIAlertType.DAILY_USAGE_THRESHOLD, new AlertTypeMetadata(
                "User has reached a threshold percentage (80%, 90%, 100%) of their daily token limit",
                AlertSeverity.WARNING,
                "Percentage-based (80%, 90%, 100%)"
            )),
            Map.entry(AIAlertType.MONTHLY_USAGE_THRESHOLD, new AlertTypeMetadata(
                "User has reached a threshold percentage (80%, 90%, 100%) of their monthly token limit",
                AlertSeverity.WARNING,
                "Percentage-based (80%, 90%, 100%)"
            )),
            Map.entry(AIAlertType.DAILY_LIMIT_EXCEEDED, new AlertTypeMetadata(
                "User has exhausted their daily token limit; AI features are blocked until tomorrow",
                AlertSeverity.CRITICAL,
                "100% of daily limit"
            )),
            Map.entry(AIAlertType.MONTHLY_LIMIT_EXCEEDED, new AlertTypeMetadata(
                "User has exhausted their monthly token limit; AI features are blocked until next month",
                AlertSeverity.CRITICAL,
                "100% of monthly limit"
            )),
            Map.entry(AIAlertType.INVALID_KEY, new AlertTypeMetadata(
                "A specific API key failed authentication with Google AI",
                AlertSeverity.CRITICAL,
                "API key validation failure"
            )),
            Map.entry(AIAlertType.HIGH_COST, new AlertTypeMetadata(
                "Daily AI costs have exceeded twice the user's average daily cost",
                AlertSeverity.WARNING,
                "Daily cost > 2x average"
            )),
            Map.entry(AIAlertType.RATE_LIMIT, new AlertTypeMetadata(
                "Google AI API rate limit was hit during a request",
                AlertSeverity.WARNING,
                "429 response from Google API"
            )),
            Map.entry(AIAlertType.ALL_KEYS_INVALID, new AlertTypeMetadata(
                "All user API keys have failed validation; no valid keys available",
                AlertSeverity.CRITICAL,
                "All keys invalid"
            )),
            Map.entry(AIAlertType.KEY_QUOTA_WARNING, new AlertTypeMetadata(
                "A specific API key is approaching its quota limit",
                AlertSeverity.WARNING,
                "Quota monitoring threshold"
            )),
            Map.entry(AIAlertType.RETRY_MODE_LATENCY, new AlertTypeMetadata(
                "Multiple retry attempts were detected in retry-in-order mode",
                AlertSeverity.INFO,
                "Retry pattern detection"
            ))
        );
}
```

**Usage**: 
- Alert creation
- Alert filtering
- Notification routing
- Getting alert metadata: `ALERT_TYPE_DESCRIPTIONS.get(AIAlertType.DAILY_LIMIT_EXCEEDED).getDescription()`

**Schema Reference**: `ai_alerts.type`

---

### Alert Severity Enum

```java
public enum AlertSeverity {
    INFO("info"),
    WARNING("warning"),
    CRITICAL("critical");
    
    private final String value;
    
    AlertSeverity(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static AlertSeverity fromValue(String value) {
        for (AlertSeverity severity : AlertSeverity.values()) {
            if (severity.value.equals(value)) {
                return severity;
            }
        }
        throw new IllegalArgumentException("Unknown AlertSeverity: " + value);
    }
}
```

**Usage**: 
- Alert priority
- UI styling
- Notification urgency

**Schema Reference**: `ai_alerts.severity`

---

## 7. API Call Status

### Call Status Enum

```java
public enum AICallStatus {
    SUCCESS("success"),
    ERROR("error"),
    RATE_LIMIT("rate_limit"),
    INVALID_KEY("invalid_key");
    
    private final String value;
    
    AICallStatus(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static AICallStatus fromValue(String value) {
        for (AICallStatus status : AICallStatus.values()) {
            if (status.value.equals(value)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown AICallStatus: " + value);
    }
}
```

**Usage**: 
- Usage history tracking
- Error analytics
- Retry logic

**Schema Reference**: `ai_usage_history.status`

---

## 8. Error Codes

### AI Error Code Enum

```java
public enum AIErrorCode {
    INVALID_API_KEY,
    RATE_LIMIT_EXCEEDED,
    QUOTA_EXCEEDED,
    NETWORK_ERROR,
    INVALID_REQUEST,
    MODEL_NOT_FOUND,
    CONTENT_POLICY_VIOLATION
}
```

**Usage**: 
- Error handling
- Retry logic (retryable vs non-retryable)
- Error reporting

**Retryable Error Codes**: `INVALID_API_KEY`, `RATE_LIMIT_EXCEEDED`, `QUOTA_EXCEEDED`, `NETWORK_ERROR`

**Non-Retryable Error Codes**: `INVALID_REQUEST`, `MODEL_NOT_FOUND`, `CONTENT_POLICY_VIOLATION`

### Error Code Helper

```java
public class AIErrorCodeUtils {
    
    private static final Set<AIErrorCode> RETRYABLE_ERRORS = Set.of(
        AIErrorCode.INVALID_API_KEY,
        AIErrorCode.RATE_LIMIT_EXCEEDED,
        AIErrorCode.QUOTA_EXCEEDED,
        AIErrorCode.NETWORK_ERROR
    );
    
    public static boolean isRetryable(AIErrorCode errorCode) {
        return RETRYABLE_ERRORS.contains(errorCode);
    }
}
```

---

## 9. Model Pricing

### Model Pricing Class

```java
public class ModelPricing {
    private final double inputCostPerMillion;  // USD
    private final double outputCostPerMillion; // USD
    
    public ModelPricing(double inputCostPerMillion, double outputCostPerMillion) {
        this.inputCostPerMillion = inputCostPerMillion;
        this.outputCostPerMillion = outputCostPerMillion;
    }
    
    public double getInputCostPerMillion() { return inputCostPerMillion; }
    public double getOutputCostPerMillion() { return outputCostPerMillion; }
}
```

### Model Pricing Constant

```java
public class AIConstants {
    
    public static final Map<GeminiModel, ModelPricing> MODEL_PRICING = 
        Map.of(
            GeminiModel.FLASH_002, new ModelPricing(0.075, 0.30),
            GeminiModel.FLASH_8B, new ModelPricing(0.0375, 0.15),
            GeminiModel.PRO_002, new ModelPricing(1.25, 5.00),
            GeminiModel.FLASH_2_0_EXP, new ModelPricing(0, 0)  // Free (experimental)
        );
}
```

**Usage**: Cost calculation for usage tracking

---

## 10. Usage Aggregation

### Aggregation Period Enum

```java
public enum AggregationPeriod {
    CURRENT_MONTH("current_month"),
    LAST_MONTH("last_month"),
    LAST_3_MONTHS("last_3_months"),
    ALL_TIME("all_time");
    
    private final String value;
    
    AggregationPeriod(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static AggregationPeriod fromValue(String value) {
        for (AggregationPeriod period : AggregationPeriod.values()) {
            if (period.value.equals(value)) {
                return period;
            }
        }
        throw new IllegalArgumentException("Unknown AggregationPeriod: " + value);
    }
}
```

**Usage**: 
- API query parameter for usage summary
- Analytics filtering

---

## 11. Cost Trend

### Cost Trend Enum

```java
public enum CostTrend {
    INCREASING("increasing"),
    DECREASING("decreasing"),
    STABLE("stable");
    
    private final String value;
    
    CostTrend(String value) {
        this.value = value;
    }
    
    @JsonValue
    public String getValue() {
        return value;
    }
    
    @JsonCreator
    public static CostTrend fromValue(String value) {
        for (CostTrend trend : CostTrend.values()) {
            if (trend.value.equals(value)) {
                return trend;
            }
        }
        throw new IllegalArgumentException("Unknown CostTrend: " + value);
    }
}
```

**Usage**: 
- Analytics response
- Cost monitoring

---

## 12. Default Values

### Default Configurations

```java
public class AIConstants {
    
    public static final List<Integer> DEFAULT_ALERT_THRESHOLDS = List.of(80, 90, 100);
    
    public static final RetryMode DEFAULT_RETRY_MODE = RetryMode.FIRST_ONLY;
    
    public static final ModelSelectionMode DEFAULT_MODEL_SELECTION_MODE = ModelSelectionMode.FLEXIBLE;
    
    public static final int MAX_API_KEYS = 3;
    
    public static final int MIN_API_KEYS = 1;
    
    public static final int COST_PRECISION_DECIMALS = 6;
}
```

---

## Complete Enum Summary

| Category | Enum/Constant | Values | Storage Location |
|----------|---------------|--------|------------------|
| **Provider** | `AIProvider` | `google_gemini` | `aiConfiguration.provider` |
| **Features** | `AIFeature` | `VOCAB_GENERATION`, `NARRATIVE_GENERATION`, `CODE_SWITCHING`, `WRITING_EVALUATION`, `CONTENT_REWRITE`, `SPEAKING_*`, `WRITING_*` (see enum) | `ai_usage_history.feature` |
| **Mode** | `ModelSelectionMode` | `flexible`, `strict` | `aiConfiguration.modelSelectionMode` |
| **Models** | `GeminiModel` | `gemini-1.5-flash-002`, `gemini-1.5-pro-002`, `gemini-1.5-flash-8b`, `gemini-2.0-flash-exp` | `aiConfiguration.strictModeModel` |
| **Retry** | `RetryMode` | `first_only`, `retry_in_order` | `aiConfiguration.retryMode` |
| **Alerts** | `AIAlertType` | 10 types (see above) | `ai_alerts.type` |
| **Severity** | `AlertSeverity` | `info`, `warning`, `critical` | `ai_alerts.severity` |
| **Status** | `AICallStatus` | `success`, `error`, `rate_limit`, `invalid_key` | `ai_usage_history.status` |
| **Errors** | `AIErrorCode` | 7 codes (see above) | Error handling |
| **Period** | `LimitPeriod` | `daily`, `monthly` | Alert data |
| **Aggregation** | `AggregationPeriod` | `current_month`, `last_month`, `last_3_months`, `all_time` | API queries |
| **Trend** | `CostTrend` | `increasing`, `decreasing`, `stable` | Analytics |

---

## Implementation Notes

### Backend (Java Spring Boot)

1. **Package Structure**:
   ```
   com.engiunity.constants/
   ├── AIProvider.java
   ├── AIFeature.java
   ├── GeminiModel.java
   ├── ModelSelectionMode.java
   ├── RetryMode.java
   ├── AIAlertType.java
   ├── AlertSeverity.java
   ├── AICallStatus.java
   ├── AIErrorCode.java
   ├── LimitPeriod.java
   ├── AggregationPeriod.java
   ├── CostTrend.java
   ├── AlertTypeMetadata.java
   ├── ModelPricing.java
   ├── AIConstants.java
   └── AIErrorCodeUtils.java
   ```

2. **Define enums** in a shared constants package
3. **Create AIConstants class** for all constant mappings
4. **Import and use** enums everywhere instead of strings
5. **Validation**: Use Spring's `@Valid` with custom validators for enum values
6. **Database**: Store enum `.getValue()` (the string values) in MongoDB
7. **Serialization**: Use Jackson's `@JsonValue` and `@JsonCreator` annotations

### Example Controller with Validation

```java
@RestController
@RequestMapping("/api/v1/users/ai")
public class AIController {
    
    @PutMapping("/retry-mode")
    public ResponseEntity<?> updateRetryMode(
        @RequestBody @Valid RetryModeRequest request
    ) {
        // RetryMode enum automatically validated by Jackson
        RetryMode mode = request.getRetryMode();
        // Save to database using mode.getValue()
        return ResponseEntity.ok().build();
    }
}

public class RetryModeRequest {
    @NotNull(message = "Retry mode is required")
    private RetryMode retryMode;
    
    public RetryMode getRetryMode() { return retryMode; }
    public void setRetryMode(RetryMode retryMode) { this.retryMode = retryMode; }
}
```

### Frontend

1. **Create TypeScript enums** matching Java enum values
2. **Dropdown options**: Map enum values to display labels
3. **Type safety**: Use enums for component props and state

---

## Usage Examples

### Good ✅

```java
// Using enums
if (config.getRetryMode() == RetryMode.FIRST_ONLY) {
    // ...
}

AIFeature feature = AIFeature.VOCAB_GENERATION;
GeminiModel recommendedModel = AIConstants.DEFAULT_RECOMMENDED_MODELS.get(feature);

// Getting alert metadata
AlertTypeMetadata metadata = AIConstants.ALERT_TYPE_DESCRIPTIONS.get(AIAlertType.DAILY_LIMIT_EXCEEDED);
String description = metadata.getDescription();
AlertSeverity severity = metadata.getSeverity();
```

### Bad ❌

```java
// Using raw strings
if (config.getRetryMode().equals("first_only")) {  // DON'T DO THIS
    // ...
}

String feature = "VOCAB_GENERATION";  // DON'T DO THIS
String model = "gemini-1.5-flash-002";  // DON'T DO THIS
```

---

## Validation

All API endpoints accepting these values MUST validate against the enums. Jackson automatically handles this when using `@JsonCreator`:

**Invalid enum value example**:

Request:
```json
{
  "retryMode": "invalid_mode"
}
```

Response:
```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Unknown RetryMode: invalid_mode"
}
```
