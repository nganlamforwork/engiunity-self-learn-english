package com.engiunity.modules.ai.provider;

import com.engiunity.common.ai.AIErrorCode;
import com.engiunity.common.ai.AIException;
import com.engiunity.common.ai.AIProvider;
import com.engiunity.common.ai.GeminiModel;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service("googleGeminiProvider")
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

    private static final String VALIDATION_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro?key=%s";

    @Override
    public AIProvider getProvider() {
        return AIProvider.GOOGLE_GEMINI;
    }

    @Override
    public boolean validateKey(String apiKey) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return false;
        }

        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(String.format(VALIDATION_URL, apiKey)))
                    .GET()
                    .build();

            HttpResponse<String> response = client.send(request,
                    HttpResponse.BodyHandlers.ofString());

            // 200 OK means the key is valid and has permission to list models
            return response.statusCode() == 200;
        } catch (Exception e) {
            // Log error
            return false;
        }
    }

    private static final String API_URL_TEMPLATE = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public AIResponse generate(AIRequest request, String apiKey) {
        try {
            // 1. Construct the URL
            String model = (request.getModel() != null)
                    ? request.getModel().getValue()
                    : GeminiModel.FLASH_002.getValue();

            String url = String.format(API_URL_TEMPLATE, model, apiKey);

            // 2. Build JSON Payload manually or via a simple inner DTO if we preferred,
            // but map works well for flexible structures.
            var contentPart = Map.of("text", request.getPrompt());
            var parts = List.of(contentPart);
            var content = Map.of("parts", parts);

            var payloadMap = new HashMap<String, Object>();
            payloadMap.put("contents", List.of(content));

            // Add generation config
            var genConfig = new HashMap<String, Object>();
            if (request.getMaxOutputTokens() > 0) {
                genConfig.put("maxOutputTokens", request.getMaxOutputTokens());
            }
            if (request.getTemperature() > 0) {
                genConfig.put("temperature", request.getTemperature());
            }
            payloadMap.put("generationConfig", genConfig);

            String requestBody = objectMapper.writeValueAsString(payloadMap);

            // 3. Send Request
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            long startTime = System.currentTimeMillis();
            HttpResponse<String> response = client.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            long latency = System.currentTimeMillis() - startTime;

            if (response.statusCode() != 200) {
                throw new AIException(
                        AIErrorCode.PROVIDER_ERROR,
                        "Gemini API Error: " + response.statusCode() + " " + response.body());
            }

            // 4. Parse Response
            var responseNode = objectMapper.readTree(response.body());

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
            throw new AIException(AIErrorCode.UNKNOWN_ERROR,
                    "Request interrupted");
        } catch (Exception e) {
            throw new AIException(AIErrorCode.PROVIDER_ERROR,
                    "Error calling Gemini API: " + e.getMessage());
        }
    }
}
