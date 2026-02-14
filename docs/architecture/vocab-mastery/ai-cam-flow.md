# AI CAM Session Component Flow

This document visualizes the end-to-end flow of the AI-powered Vocab Mastery CAM sessions, detailing how the different services and components interact to provide a seamless learning experience.

## System Architecture Overview

The following diagram illustrates the class relationships and dependency hierarchy.

```mermaid
classDiagram
    direction TB
    class VocabController {
        +createSession()
        +transition()
        +submitWriting()
    }
    class VocabMasteryService {
        +createSession()
        +transitionStep()
        +evaluateProduction()
    }
    class VocabAIService {
        +generateVocabulary()
        +generateNarrative()
        +evaluateWriting()
    }
    class VocabPrompts {
        +getVocabPrompt()
        +getNarrativePrompt()
    }
    class AIPromptLoader {
        +load(path)
    }
    class AIOrchestratorService {
        +generateContent(userId, request)
    }
    class AIResponseValidator {
        +cleanJsonResponse(content)
        +isValidJson(content)
    }
    class AIProviderService {
        <<interface>>
        +generate(request, key)
    }
    class GoogleGeminiProvider {
        +generate()
    }

    VocabController --> VocabMasteryService
    VocabMasteryService --> VocabAIService
    VocabAIService --> AIOrchestratorService
    VocabAIService --> VocabPrompts
    VocabAIService --> AIResponseValidator
    VocabPrompts --> AIPromptLoader
    AIOrchestratorService --> AIProviderService
    AIProviderService <|-- GoogleGeminiProvider
```

## AI Generation Sequence (Discovery Phase Example)

This sequence diagram shows high-level interaction when a user starts a new session.

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Frontend)
    participant VC as VocabController
    participant VMS as VocabMasteryService
    participant VAS as VocabAIService
    participant VP as VocabPrompts
    participant APL as AIPromptLoader
    participant AOS as AIOrchestratorService
    participant GP as GoogleGeminiProvider
    participant AV as AIResponseValidator

    U->>VC: POST /api/v1/vocab/sessions (topic, level)
    VC->>VMS: createSession(topic, level)
    VMS->>VAS: generateVocabulary(topic, level)
    
    VAS->>VP: getVocabGenerationPrompt(...)
    VP->>APL: load("prompts/vocab/vocab_generation.txt")
    APL-->>VP: template string
    VP-->>VAS: fully formatted prompt
    
    VAS->>AOS: generateContent(userId, request[responseFormat: JSON])
    
    AOS->>AOS: Select API Key & Resolve Model
    AOS->>GP: generate(request, apiKey)
    GP-->>AOS: raw AI content (JSON or Markdown)
    AOS-->>VAS: AIResponse
    
    VAS->>AV: cleanJsonResponse(content)
    AV-->>VAS: clean JSON string
    
    VAS->>VAS: Parse JSON to WordEntry objects
    VAS-->>VMS: List<WordEntry>
    
    VMS->>VMS: Save Session to DB
    VMS-->>VC: VocabMasterySession
    VC-->>U: 200 OK (VocabSessionResponse)
```

## Key Component Responsibilities

| Component | Responsibility |
| :--- | :--- |
| **VocabController** | Entry point for API requests, handles JSON mapping and DTO responses. Secured with `@RequireRole(Role.USER)`. |
| **VocabMasteryService** | Orchestrates session state transitions and persist data to the database. |
| **VocabAIService** | Translates business needs into AI requests. Manages prompt selection and result parsing. |
| **VocabPrompts** | Formats specific prompts for the Vocab module by replacing placeholders in templates. |
| **AIPromptLoader** | **Global Component**: Reads raw text templates from `src/main/resources/prompts/`. |
| **AIOrchestratorService** | **Global Component**: Handles usage limits, API key rotation, model selection, and retry logic. |
| **AIResponseValidator** | **Global Component**: Ensures AI output is clean (no Markdown blocks) and valid JSON. |
| **GoogleGeminiProvider** | Communicates with Google's API, enforcing structured output via `response_mime_type`. |
