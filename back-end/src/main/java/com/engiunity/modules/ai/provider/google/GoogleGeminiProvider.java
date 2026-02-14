package com.engiunity.modules.ai.provider.google;

import com.engiunity.modules.ai.provider.AIProviderService;
import com.engiunity.common.ai.*;
import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.AIProvider;
import com.engiunity.common.utils.JsonUtils;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.entities.GeminiModelInfo;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service("googleGeminiProvider")
@Slf4j
/**
 * Implementation of the {@link AIProviderService} for Google's Gemini models.
 * <p>
 * This class handles the actual HTTP communication with Google's Vertex AI or
 * Gemini API.
 * It maps the generic {@link AIRequest} to the provider-specific format.
 * <p>
 * TODO: Currently a stub. Needs integration with `google-cloud-vertexai` or
 * REST client.
 */
public class GoogleGeminiProvider implements AIProviderService {

    private static final String MODELS_URL = "https://generativelanguage.googleapis.com/v1beta/models?key=%s";
    private static final String API_URL_TEMPLATE = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";

    private final HttpClient client = HttpClient.newHttpClient();

    @Override
    public Map<AIFeature, FeatureModelConfig> getFeatureConfigurations() {
        return GeminiFeatureConfig.FEATURE_CONFIGS;
    }

    @Override
    public AIProvider getProvider() {
        return AIProvider.GOOGLE_GEMINI;
    }

    @Override
    public boolean validateKey(String apiKey) {
        // Validation now checks if we can fetch models
        List<GeminiModelInfo> models = fetchAvailableModels(apiKey);
        return !models.isEmpty();
    }

    @Override
    public List<GeminiModelInfo> fetchAvailableModels(String apiKey) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return List.of();
        }

        try {
            log.debug("[GoogleGeminiProvider][fetchAvailableModels] Fetching available Gemini models...");
            // Use shared client
            String maskedKey = apiKey.length() > 8 ? "..." + apiKey.substring(apiKey.length() - 8) : "InvalidKeyLength";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(String.format(MODELS_URL, apiKey)))
                    .GET()
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                var responseNode = JsonUtils.readTree(response.body());
                if (responseNode.has("models") && responseNode.get("models").isArray()) {
                    List<GeminiModelInfo> models = new ArrayList<>();
                    responseNode.get("models").forEach(modelNode -> {
                        try {
                            if (modelNode.isObject()) {
                                ((ObjectNode) modelNode).put("providerType",
                                        "GOOGLE_GEMINI");
                            }
                            GeminiModelInfo info = JsonUtils.treeToValue(modelNode,
                                    GeminiModelInfo.class);

                            // Whitelist filtering: keep only models that are in any feature config
                            List<String> allAllowed = getAllSupportedModelIds();
                            boolean isWhitelisted = allAllowed.stream()
                                    .anyMatch(id -> info.getName().endsWith(id));

                            if (isWhitelisted) {
                                models.add(info);
                            }
                        } catch (Exception e) {
                            log.warn("[GoogleGeminiProvider][fetchAvailableModels] Error parsing model node: {}",
                                    e.getMessage());
                        }
                    });
                    log.info(
                            "[GoogleGeminiProvider][fetchAvailableModels] Successfully fetched {} models for key ending in {}",
                            models.size(), maskedKey);
                    return models;
                }
            }

            log.warn("[GoogleGeminiProvider][fetchAvailableModels] Failed to fetch models: {} - {}",
                    response.statusCode(), response.body());
            return List.of();
        } catch (Exception e) {
            log.error("[GoogleGeminiProvider][fetchAvailableModels] Error fetching Gemini models: {}", e.getMessage(),
                    e);
            return List.of();
        }
    }

    @Override
    public AIResponse generate(AIRequest request, String apiKey) {
        try {
            // 1. Construct the URL
            String model = request.getModel();
            if (model == null) {
                model = getRecommendedModel(request.getFeature());
            }
            if (model == null) {
                model = GeminiModel.FLASH_2_0.getValue(); // Final fallback
            }

            log.info("[GoogleGeminiProvider][generate] Generating content using Gemini model: {}", model);
            String url = String.format(API_URL_TEMPLATE, model, apiKey);

            // 2. Build JSON Payload manually or via a simple inner DTO if we preferred,
            // but map works well for flexible structures.
            var contentPart = Map.of("text", request.getPrompt());
            var parts = List.of(contentPart);
            var content = Map.of("parts", parts);

            var payloadMap = new HashMap<String, Object>();
            payloadMap.put("contents", List.of(content));

            // Add system instruction if present
            if (request.getSystemInstruction() != null && !request.getSystemInstruction().trim().isEmpty()) {
                payloadMap.put("system_instruction", Map.of(
                    "parts", List.of(Map.of("text", request.getSystemInstruction()))
                ));
            }

            // Add generation config
            var genConfig = new HashMap<String, Object>();
            if (request.getMaxOutputTokens() > 0) {
                genConfig.put("maxOutputTokens", request.getMaxOutputTokens());
            }
            if (request.getTemperature() > 0) {
                genConfig.put("temperature", request.getTemperature());
            }
            if (request.getResponseFormat() == AIResponseFormat.JSON) {
                genConfig.put("response_mime_type", "application/json");
            }
            payloadMap.put("generationConfig", genConfig);

            String requestBody = JsonUtils.toJson(payloadMap);
            log.debug("[GoogleGeminiProvider][generate] Gemini Request Body: {}", requestBody);

            // 3. Send Request
            // client is now a field
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            long startTime = System.currentTimeMillis();
            HttpResponse<String> response = client.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            long latency = System.currentTimeMillis() - startTime;

            log.info("[GoogleGeminiProvider][generate] Gemini API received response: {} in {}ms", response.statusCode(),
                    latency);

            if (response.statusCode() != 200) {
                log.error("[GoogleGeminiProvider][generate] Gemini API failed with status {}: {}", response.statusCode(), response.body());
                
                AIErrorCode code = switch (response.statusCode()) {
                    case 429 -> {
                        String body = response.body().toLowerCase();
                        if (body.contains("quota") || body.contains("limit")) {
                            yield AIErrorCode.QUOTA_EXCEEDED;
                        }
                        yield AIErrorCode.RATE_LIMIT_EXCEEDED;
                    }
                    case 401, 403 -> AIErrorCode.INVALID_API_KEY;
                    case 400 -> AIErrorCode.INVALID_REQUEST;
                    default -> AIErrorCode.PROVIDER_ERROR;
                };

                throw new AIException(code, "Gemini API Error [" + response.statusCode() + "]: " + response.body());
            }

            // 4. Parse Response
            var responseNode = JsonUtils.readTree(response.body());

            // Extract text: candidates[0].content.parts[0].text
            String text = "";
            if (responseNode.has("candidates") && responseNode.get("candidates").isArray()
                    && !responseNode.get("candidates").isEmpty()) {
                var candidate = responseNode.get("candidates").get(0);
                if (candidate.has("content") && candidate.get("content").has("parts")) {
                    var partsNode = candidate.get("content").get("parts");
                    if (partsNode.isArray() && !partsNode.isEmpty()) {
                        text = partsNode.get(0).get("text").asText();
                    }
                }
            }

            // Estimate tokens if not provided (Gemini doesn't always return usage metadata
            // in basic calls unless requested)
            // Ideally we parse "usageMetadata" if available.
            int inputTokens = request.getPrompt().length() / 4;
            int outputTokens = text.length() / 4;

            if (responseNode.has("usageMetadata")) {
                var usage = responseNode.get("usageMetadata");
                if (usage.has("promptTokenCount"))
                    inputTokens = usage.get("promptTokenCount").asInt();
                if (usage.has("candidatesTokenCount"))
                    outputTokens = usage.get("candidatesTokenCount").asInt();
            }

            log.debug("[GoogleGeminiProvider][generate] Gemini usage: inputTokens={}, outputTokens={}", inputTokens,
                    outputTokens);

            return AIResponse.builder()
                    .content(text)
                    .inputTokens(inputTokens)
                    .outputTokens(outputTokens)
                    .latencyMs(latency)
                    .build();

        } catch (AIException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.warn("[GoogleGeminiProvider][generate] Gemini request interrupted");
            throw new AIException(AIErrorCode.UNKNOWN_ERROR,
                    "Request interrupted");
        } catch (Exception e) {
            log.error("[GoogleGeminiProvider][generate] Gemini API call failed", e);
            throw new AIException(AIErrorCode.PROVIDER_ERROR,
                    "Error calling Gemini API: " + e.getMessage());
        }
    }
}
