# AI Service Integration - Google Gemini

## Overview

This document specifies the AI service integration architecture for the Smart Vocabulary Mastery System. The system is designed with **extensibility** in mind, allowing easy addition of new AI providers in the future while currently supporting **Google Gemini** models.

> [!IMPORTANT]
> This document focuses ONLY on the AI service/client layer. Token storage, user API keys, billing, and usage tracking are covered in the main requirements document.

---

## Design Principles

### 1. Provider Abstraction
- **Open/Closed Principle**: System is open for extension (new providers) but closed for modification
- **Strategy Pattern**: AI providers are interchangeable strategies
- **Factory Pattern**: Provider selection based on user choice

### 2. Model Selection
- **User Choice**: Users select which AI model to use for each feature
- **Per-Feature Configuration**: Different models can be used for different features (e.g., Gemini 1.5 Flash for vocabulary generation, Gemini 1.5 Pro for evaluation)
- **Runtime Switching**: No code changes required to switch models

### 3. Extensibility
- Adding a new provider requires:
  1. Implementing the `AIProvider` interface
  2. Registering in the provider factory
  3. Adding model configurations
- **No changes** to business logic or existing code

---

## Architecture

### Provider Interface

```typescript
interface AIProvider {
  name: string;                    // "google_gemini" | "openai" | "anthropic"
  
  // Generate content with specified model
  generate(request: AIGenerationRequest): Promise<AIGenerationResponse>;
  
  // Check if provider is available
  isAvailable(): Promise<boolean>;
  
  // Get list of supported models
  getSupportedModels(): AIModel[];
}

interface AIGenerationRequest {
  model: string;                   // Model identifier (e.g., "gemini-1.5-flash")
  prompt: string;                  // The prompt text
  systemInstruction?: string;      // System-level instructions
  temperature?: number;            // 0.0 - 2.0
  maxTokens?: number;              // Maximum output tokens
  responseFormat?: "text" | "json"; // Expected response format
  safetySettings?: SafetySetting[]; // Content safety filters
}

interface AIGenerationResponse {
  content: string;                 // Generated text
  model: string;                   // Model used
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  finishReason: "stop" | "length" | "safety" | "error";
}

interface AIModel {
  id: string;                      // "gemini-1.5-flash-002"
  name: string;                    // "Gemini 1.5 Flash"
  provider: string;                // "google_gemini"
  description: string;
  contextWindow: number;           // Max input tokens
  maxOutputTokens: number;
  costPer1MTokens: {
    input: number;                 // USD
    output: number;                // USD
  };
  capabilities: string[];          // ["text", "json", "function_calling"]
  recommended: boolean;            // Suggested for general use
}
```

---

## Google Gemini Implementation

### Supported Models

| Model ID | Name | Context Window | Max Output | Input Cost | Output Cost | Use Case |
|----------|------|----------------|------------|------------|-------------|----------|
| `gemini-1.5-flash-002` | Gemini 1.5 Flash | 1M tokens | 8K tokens | $0.075/1M | $0.30/1M | Fast generation (vocabulary, narratives) |
| `gemini-1.5-flash-8b` | Gemini 1.5 Flash-8B | 1M tokens | 8K tokens | $0.0375/1M | $0.15/1M | Ultra-fast, cost-effective |
| `gemini-1.5-pro-002` | Gemini 1.5 Pro | 2M tokens | 8K tokens | $1.25/1M | $5.00/1M | Complex tasks (evaluation, rewrite) |
| `gemini-2.0-flash-exp` | Gemini 2.0 Flash (Experimental) | 1M tokens | 8K tokens | Free (experimental) | Free (experimental) | Testing, experimentation |

**Recommendation**:
- **Vocabulary Generation**: `gemini-1.5-flash-002` (fast, accurate)
- **Narrative Generation**: `gemini-1.5-flash-002` (creative, fast)
- **Writing Evaluation**: `gemini-1.5-pro-002` (detailed analysis)
- **Content Rewrite**: `gemini-1.5-pro-002` (high quality)
- **Code-Switching Translation**: `gemini-1.5-flash-002` (sufficient)

### Provider Implementation

```typescript
class GoogleGeminiProvider implements AIProvider {
  name = "google_gemini";
  private client: GoogleGenerativeAI;
  
  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }
  
  async generate(request: AIGenerationRequest): Promise<AIGenerationResponse> {
    const model = this.client.getGenerativeModel({ 
      model: request.model,
      systemInstruction: request.systemInstruction,
      generationConfig: {
        temperature: request.temperature ?? 1.0,
        maxOutputTokens: request.maxTokens,
        responseMimeType: request.responseFormat === "json" 
          ? "application/json" 
          : "text/plain"
      },
      safetySettings: request.safetySettings
    });
    
    const result = await model.generateContent(request.prompt);
    const response = result.response;
    
    return {
      content: response.text(),
      model: request.model,
      usage: {
        promptTokens: response.usageMetadata?.promptTokenCount ?? 0,
        completionTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
        totalTokens: response.usageMetadata?.totalTokenCount ?? 0
      },
      finishReason: this.mapFinishReason(response.candidates?.[0]?.finishReason)
    };
  }
  
  async isAvailable(): Promise<boolean> {
    try {
      const model = this.client.getGenerativeModel({ model: "gemini-1.5-flash" });
      await model.generateContent("test");
      return true;
    } catch {
      return false;
    }
  }
  
  getSupportedModels(): AIModel[] {
    return [
      {
        id: "gemini-1.5-flash-002",
        name: "Gemini 1.5 Flash",
        provider: "google_gemini",
        description: "Fast and versatile performance across diverse tasks",
        contextWindow: 1_000_000,
        maxOutputTokens: 8192,
        costPer1MTokens: { input: 0.075, output: 0.30 },
        capabilities: ["text", "json", "function_calling"],
        recommended: true
      },
      {
        id: "gemini-1.5-flash-8b",
        name: "Gemini 1.5 Flash-8B",
        provider: "google_gemini",
        description: "Ultra-fast and cost-effective for high-volume tasks",
        contextWindow: 1_000_000,
        maxOutputTokens: 8192,
        costPer1MTokens: { input: 0.0375, output: 0.15 },
        capabilities: ["text", "json"],
        recommended: false
      },
      {
        id: "gemini-1.5-pro-002",
        name: "Gemini 1.5 Pro",
        provider: "google_gemini",
        description: "Best for complex reasoning and analysis tasks",
        contextWindow: 2_000_000,
        maxOutputTokens: 8192,
        costPer1MTokens: { input: 1.25, output: 5.00 },
        capabilities: ["text", "json", "function_calling", "code_execution"],
        recommended: false
      },
      {
        id: "gemini-2.0-flash-exp",
        name: "Gemini 2.0 Flash (Experimental)",
        provider: "google_gemini",
        description: "Experimental next-gen model, free during preview",
        contextWindow: 1_000_000,
        maxOutputTokens: 8192,
        costPer1MTokens: { input: 0, output: 0 },
        capabilities: ["text", "json", "multimodal"],
        recommended: false
      }
    ];
  }
  
  private mapFinishReason(reason?: string): "stop" | "length" | "safety" | "error" {
    switch (reason) {
      case "STOP": return "stop";
      case "MAX_TOKENS": return "length";
      case "SAFETY": return "safety";
      default: return "error";
    }
  }
}
```

### Safety Settings

```typescript
const DEFAULT_SAFETY_SETTINGS: SafetySetting[] = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
  }
];
```

---

## Provider Factory

```typescript
class AIProviderFactory {
  private providers: Map<string, AIProvider> = new Map();
  
  register(provider: AIProvider): void {
    this.providers.set(provider.name, provider);
  }
  
  getProvider(name: string): AIProvider {
    const provider = this.providers.get(name);
    if (!provider) {
      throw new Error(`AI provider '${name}' not found`);
    }
    return provider;
  }
  
  getAllProviders(): AIProvider[] {
    return Array.from(this.providers.values());
  }
  
  getAllModels(): AIModel[] {
    return this.getAllProviders()
      .flatMap(provider => provider.getSupportedModels());
  }
}

// Initialization
const factory = new AIProviderFactory();
factory.register(new GoogleGeminiProvider(process.env.GOOGLE_AI_API_KEY!));
// Future: factory.register(new OpenAIProvider(apiKey));
// Future: factory.register(new AnthropicProvider(apiKey));
```

---

## Feature-Specific Model Configuration

### Default Model Mapping

```typescript
const FEATURE_MODEL_DEFAULTS = {
  VOCAB_GENERATION: "gemini-1.5-flash-002",
  NARRATIVE_GENERATION: "gemini-1.5-flash-002",
  CODE_SWITCHING_TRANSLATION: "gemini-1.5-flash-002",
  WRITING_EVALUATION: "gemini-1.5-pro-002",
  CONTENT_REWRITE: "gemini-1.5-pro-002"
};
```

### User Model Selection

Users can override defaults in their profile:

```javascript
// User profile extension
{
  "userId": ObjectId,
  "preferences": {
    "ai": {
      "provider": "google_gemini",        // Current: only google_gemini
      "modelPreferences": {
        "vocabGeneration": "gemini-1.5-flash-002",
        "narrativeGeneration": "gemini-1.5-flash-002",
        "codeSwitching": "gemini-1.5-flash-002",
        "writingEvaluation": "gemini-1.5-pro-002",
        "contentRewrite": "gemini-1.5-pro-002"
      }
    }
  }
}
```

---

## Service Layer

### AI Service Interface

```typescript
class AIService {
  constructor(
    private factory: AIProviderFactory,
    private usageTracker: AIUsageTracker  // Defined in main requirements
  ) {}
  
  async generateVocabulary(
    userId: string,
    params: VocabGenerationParams
  ): Promise<VocabularyWord[]> {
    const user = await this.getUserPreferences(userId);
    const model = user.ai.modelPreferences.vocabGeneration;
    const provider = this.factory.getProvider(user.ai.provider);
    
    const prompt = this.buildVocabPrompt(params);
    const response = await provider.generate({
      model,
      prompt,
      temperature: 0.8,
      responseFormat: "json"
    });
    
    // Track usage (handled by main requirements)
    await this.usageTracker.log({
      userId,
      provider: user.ai.provider,
      model,
      usage: response.usage,
      feature: "VOCAB_GENERATION"
    });
    
    return JSON.parse(response.content);
  }
  
  async generateNarrative(
    userId: string,
    params: NarrativeGenerationParams
  ): Promise<Narrative> {
    const user = await this.getUserPreferences(userId);
    const model = user.ai.modelPreferences.narrativeGeneration;
    const provider = this.factory.getProvider(user.ai.provider);
    
    const prompt = this.buildNarrativePrompt(params);
    const response = await provider.generate({
      model,
      prompt,
      temperature: 1.0,
      responseFormat: "json"
    });
    
    await this.usageTracker.log({
      userId,
      provider: user.ai.provider,
      model,
      usage: response.usage,
      feature: "NARRATIVE_GENERATION"
    });
    
    return JSON.parse(response.content);
  }
  
  async evaluateWriting(
    userId: string,
    params: EvaluationParams
  ): Promise<Evaluation> {
    const user = await this.getUserPreferences(userId);
    const model = user.ai.modelPreferences.writingEvaluation;
    const provider = this.factory.getProvider(user.ai.provider);
    
    const prompt = this.buildEvaluationPrompt(params);
    const response = await provider.generate({
      model,
      prompt,
      temperature: 0.3,  // Lower temperature for consistent evaluation
      responseFormat: "json"
    });
    
    await this.usageTracker.log({
      userId,
      provider: user.ai.provider,
      model,
      usage: response.usage,
      feature: "WRITING_EVALUATION"
    });
    
    return JSON.parse(response.content);
  }
  
  async rewriteContent(
    userId: string,
    params: RewriteParams
  ): Promise<string> {
    const user = await this.getUserPreferences(userId);
    const model = user.ai.modelPreferences.contentRewrite;
    const provider = this.factory.getProvider(user.ai.provider);
    
    const prompt = this.buildRewritePrompt(params);
    const response = await provider.generate({
      model,
      prompt,
      temperature: 0.7,
      responseFormat: "text"
    });
    
    await this.usageTracker.log({
      userId,
      provider: user.ai.provider,
      model,
      usage: response.usage,
      feature: "CONTENT_REWRITE"
    });
    
    return response.content;
  }
}
```

---

## API Endpoints for Model Management

### Get Available Models

```http
GET /api/v1/ai/models
```

**Response**:
```json
{
  "models": [
    {
      "id": "gemini-1.5-flash-002",
      "name": "Gemini 1.5 Flash",
      "provider": "google_gemini",
      "description": "Fast and versatile performance across diverse tasks",
      "contextWindow": 1000000,
      "maxOutputTokens": 8192,
      "costPer1MTokens": {
        "input": 0.075,
        "output": 0.30
      },
      "capabilities": ["text", "json", "function_calling"],
      "recommended": true
    }
  ]
}
```

### Get User AI Preferences

```http
GET /api/v1/users/profile/ai-preferences
```

**Response**:
```json
{
  "provider": "google_gemini",
  "modelPreferences": {
    "vocabGeneration": "gemini-1.5-flash-002",
    "narrativeGeneration": "gemini-1.5-flash-002",
    "codeSwitching": "gemini-1.5-flash-002",
    "writingEvaluation": "gemini-1.5-pro-002",
    "contentRewrite": "gemini-1.5-pro-002"
  }
}
```

### Update User AI Preferences

```http
PUT /api/v1/users/profile/ai-preferences
```

**Request Body**:
```json
{
  "modelPreferences": {
    "vocabGeneration": "gemini-1.5-flash-8b",
    "writingEvaluation": "gemini-1.5-pro-002"
  }
}
```

---

## Error Handling

### Provider-Level Errors

```typescript
class AIProviderError extends Error {
  constructor(
    public provider: string,
    public code: string,
    message: string,
    public retryable: boolean = false
  ) {
    super(message);
  }
}

// Error codes
enum AIErrorCode {
  RATE_LIMIT = "RATE_LIMIT",           // Retryable
  INVALID_API_KEY = "INVALID_API_KEY", // Not retryable
  MODEL_NOT_FOUND = "MODEL_NOT_FOUND", // Not retryable
  SAFETY_BLOCK = "SAFETY_BLOCK",       // Not retryable
  TIMEOUT = "TIMEOUT",                 // Retryable
  NETWORK_ERROR = "NETWORK_ERROR",     // Retryable
  INVALID_REQUEST = "INVALID_REQUEST", // Not retryable
  UNKNOWN = "UNKNOWN"                  // Retryable
}
```

### Retry Logic

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  backoffMs: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (error instanceof AIProviderError && !error.retryable) {
        throw error;
      }
      
      if (attempt === maxRetries - 1) {
        throw error;
      }
      
      const delay = backoffMs * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw new Error("Max retries exceeded");
}
```

---

## Future Provider Support

### Adding OpenAI

```typescript
class OpenAIProvider implements AIProvider {
  name = "openai";
  private client: OpenAI;
  
  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }
  
  async generate(request: AIGenerationRequest): Promise<AIGenerationResponse> {
    const completion = await this.client.chat.completions.create({
      model: request.model,
      messages: [
        { role: "system", content: request.systemInstruction ?? "" },
        { role: "user", content: request.prompt }
      ],
      temperature: request.temperature,
      max_tokens: request.maxTokens,
      response_format: request.responseFormat === "json" 
        ? { type: "json_object" } 
        : { type: "text" }
    });
    
    return {
      content: completion.choices[0].message.content ?? "",
      model: completion.model,
      usage: {
        promptTokens: completion.usage?.prompt_tokens ?? 0,
        completionTokens: completion.usage?.completion_tokens ?? 0,
        totalTokens: completion.usage?.total_tokens ?? 0
      },
      finishReason: this.mapFinishReason(completion.choices[0].finish_reason)
    };
  }
  
  getSupportedModels(): AIModel[] {
    return [
      {
        id: "gpt-4o",
        name: "GPT-4o",
        provider: "openai",
        description: "Most capable GPT-4 model",
        contextWindow: 128_000,
        maxOutputTokens: 16_384,
        costPer1MTokens: { input: 2.50, output: 10.00 },
        capabilities: ["text", "json", "function_calling", "vision"],
        recommended: true
      },
      {
        id: "gpt-4o-mini",
        name: "GPT-4o Mini",
        provider: "openai",
        description: "Fast and affordable GPT-4 model",
        contextWindow: 128_000,
        maxOutputTokens: 16_384,
        costPer1MTokens: { input: 0.15, output: 0.60 },
        capabilities: ["text", "json", "function_calling"],
        recommended: false
      }
    ];
  }
  
  // ... other methods
}

// Register in factory
factory.register(new OpenAIProvider(process.env.OPENAI_API_KEY!));
```

### Adding Anthropic Claude

```typescript
class AnthropicProvider implements AIProvider {
  name = "anthropic";
  private client: Anthropic;
  
  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }
  
  async generate(request: AIGenerationRequest): Promise<AIGenerationResponse> {
    const message = await this.client.messages.create({
      model: request.model,
      system: request.systemInstruction,
      messages: [{ role: "user", content: request.prompt }],
      temperature: request.temperature,
      max_tokens: request.maxTokens ?? 4096
    });
    
    return {
      content: message.content[0].type === "text" 
        ? message.content[0].text 
        : "",
      model: message.model,
      usage: {
        promptTokens: message.usage.input_tokens,
        completionTokens: message.usage.output_tokens,
        totalTokens: message.usage.input_tokens + message.usage.output_tokens
      },
      finishReason: this.mapFinishReason(message.stop_reason)
    };
  }
  
  getSupportedModels(): AIModel[] {
    return [
      {
        id: "claude-3-5-sonnet-20241022",
        name: "Claude 3.5 Sonnet",
        provider: "anthropic",
        description: "Most intelligent Claude model",
        contextWindow: 200_000,
        maxOutputTokens: 8192,
        costPer1MTokens: { input: 3.00, output: 15.00 },
        capabilities: ["text", "json", "function_calling", "vision"],
        recommended: true
      },
      {
        id: "claude-3-5-haiku-20241022",
        name: "Claude 3.5 Haiku",
        provider: "anthropic",
        description: "Fast and cost-effective Claude model",
        contextWindow: 200_000,
        maxOutputTokens: 8192,
        costPer1MTokens: { input: 0.80, output: 4.00 },
        capabilities: ["text", "json"],
        recommended: false
      }
    ];
  }
  
  // ... other methods
}

// Register in factory
factory.register(new AnthropicProvider(process.env.ANTHROPIC_API_KEY!));
```

---

## Configuration

### Environment Variables

```bash
# Google AI (Required)
GOOGLE_AI_API_KEY=your_google_ai_api_key

# Future providers (Optional)
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key

# Default provider
DEFAULT_AI_PROVIDER=google_gemini
```

### Application Config

```typescript
const AI_CONFIG = {
  defaultProvider: process.env.DEFAULT_AI_PROVIDER || "google_gemini",
  
  providers: {
    google_gemini: {
      enabled: true,
      apiKey: process.env.GOOGLE_AI_API_KEY,
      timeout: 30000,  // 30 seconds
      maxRetries: 3
    },
    openai: {
      enabled: false,  // Enable when ready
      apiKey: process.env.OPENAI_API_KEY,
      timeout: 30000,
      maxRetries: 3
    },
    anthropic: {
      enabled: false,  // Enable when ready
      apiKey: process.env.ANTHROPIC_API_KEY,
      timeout: 30000,
      maxRetries: 3
    }
  },
  
  features: {
    allowUserModelSelection: true,  // Users can choose models
    allowUserProviderSelection: false  // Only google_gemini for now
  }
};
```

---

## Testing

### Mock Provider for Testing

```typescript
class MockAIProvider implements AIProvider {
  name = "mock";
  private responses: Map<string, string> = new Map();
  
  setMockResponse(prompt: string, response: string): void {
    this.responses.set(prompt, response);
  }
  
  async generate(request: AIGenerationRequest): Promise<AIGenerationResponse> {
    const content = this.responses.get(request.prompt) || "Mock response";
    
    return {
      content,
      model: request.model,
      usage: {
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150
      },
      finishReason: "stop"
    };
  }
  
  async isAvailable(): Promise<boolean> {
    return true;
  }
  
  getSupportedModels(): AIModel[] {
    return [
      {
        id: "mock-model",
        name: "Mock Model",
        provider: "mock",
        description: "Mock model for testing",
        contextWindow: 1000000,
        maxOutputTokens: 8192,
        costPer1MTokens: { input: 0, output: 0 },
        capabilities: ["text", "json"],
        recommended: true
      }
    ];
  }
}

// Usage in tests
const mockProvider = new MockAIProvider();
mockProvider.setMockResponse(
  "Generate vocabulary for topic: Technology",
  JSON.stringify([{ word: "algorithm", pos: "noun", ... }])
);
factory.register(mockProvider);
```

---

## Summary

### Current Implementation
- ✅ **Provider**: Google Gemini
- ✅ **Models**: 4 Gemini models (Flash, Flash-8B, Pro, 2.0 Flash Experimental)
- ✅ **User Selection**: Users choose models per feature
- ✅ **Extensible Architecture**: Easy to add new providers

### Future Additions
- ⏳ **OpenAI GPT-4o** (when needed)
- ⏳ **Anthropic Claude** (when needed)
- ⏳ **User Provider Selection** (currently locked to Google)

### Key Benefits
- **Cost Optimization**: Users can choose cheaper models for simple tasks
- **Quality Control**: Users can use premium models for critical features
- **Future-Proof**: Adding new providers requires minimal code changes
- **Testability**: Mock provider for deterministic testing
