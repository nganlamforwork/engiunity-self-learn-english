package com.engiunity.modules.ai.provider;

import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import org.springframework.stereotype.Service;

import java.util.Random;

@Service("googleGeminiProvider")
public class GoogleGeminiProvider implements AIProviderService {

    @Override
    public boolean validateKey(String apiKey) {
        // TODO: Real implementation with Google API
        return apiKey != null && apiKey.startsWith("AIza");
    }

    @Override
    public AIResponse generate(AIRequest request, String apiKey) {
        // TODO: This is a stub! Replace with real Google AI Client call (Vertex AI or
        // Gemini API)

        try {
            // Simulate network latency
            Thread.sleep(500 + new Random().nextInt(1000));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        return AIResponse.builder()
                .content("Stub response for prompt: " + request.getPrompt())
                .inputTokens(request.getPrompt().length() / 4)
                .outputTokens(50)
                .latencyMs(800)
                .build();
    }
}
