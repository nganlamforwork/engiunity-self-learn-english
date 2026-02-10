# AI Module Extension Guide

This guide describes how to add new AI features and integrate new AI providers into the system.

## Adding a New AI Feature

To add a new AI capability (e.g., "Image Analysis"), follow these steps:

1.  **Update `AIFeature` Enum**:
    Add the new feature to `com.engiunity.common.ai.AIFeature`.
    ```java
    public enum AIFeature {
        // ... existing features
        IMAGE_ANALYSIS
    }
    ```

2.  **Configure Provider Mappings**:
    Update the provider's specific configuration registry (e.g., `provider/google/GeminiFeatureConfig.java`) to include the new feature.
    
    > [!IMPORTANT]
    > The `recommendedModel` MUST also be included in the `allowedModels` list for consistency.

    ```java
    // In GeminiFeatureConfig.java
    AIFeature.IMAGE_ANALYSIS, FeatureModelConfig.builder()
            .recommendedModel(GeminiModel.FLASH_002.getValue())
            .allowedModels(List.of(
                    GeminiModel.FLASH_002.getValue(),
                    GeminiModel.PRO_002.getValue()))
            .build()
    ```

3.  **Implement Logic**:
    Use the feature in your service by calling `AIOrchestratorService.generateContent()` with a request targeting the new feature.

## Integrating a New AI Provider

To add a new provider (e.g., "Claude" by Anthropic):

1.  **Update `AIProvider` Enum**:
    Add the new provider to `com.engiunity.common.ai.AIProvider`.
    ```java
    public enum AIProvider {
        GOOGLE_GEMINI,
        ANTHROPIC_CLAUDE
    }
    ```

2.  **Create Model Interface/Entities** (Optional):
    If the provider returns unique model metadata, create a class extending `AIModelInfo`.

3.  **Implement `AIProviderService`**:
    Create a new subpackage (e.g., `provider/anthropic/`) and implement the `AIProviderService` interface in a new class (e.g., `AnthropicClaudeProvider`).
    -   Create a specialized registry (e.g., `ClaudeFeatureConfig.java`) for its feature mappings.
    -   Implement `validateKey`, `generate`, and `fetchAvailableModels` using the provider's specific API.

4.  **Register in `AIProviderFactory`**:
    Ensure the new service is picked up by the factory (automatically handled if annotated with `@Service`).

5.  **Configure Defaults**:
    Decide if the new provider should be the default for some users/features in `AIConstants`.
