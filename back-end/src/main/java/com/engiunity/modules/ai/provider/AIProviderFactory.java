package com.engiunity.modules.ai.provider;

import com.engiunity.common.ai.AIProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
/**
 * Factory for retrieving the appropriate AI Provider implementation at runtime.
 * <p>
 * Uses the Strategy Pattern to select the correct {@link AIProviderService}
 * bean
 * based on the {@link com.engiunity.common.ai.AIProvider} enum.
 */
public class AIProviderFactory {

    private final Map<String, AIProviderService> providers;

    @Autowired
    public AIProviderFactory(Map<String, AIProviderService> providers) {
        this.providers = providers;
    }

    public AIProviderService getProvider(AIProvider provider) {
        // Simple mapping based on bean names.
        // GoogleGeminiProvider is named "googleGeminiProvider"
        String beanName = switch (provider) {
            case GOOGLE_GEMINI -> "googleGeminiProvider";
            default -> throw new IllegalArgumentException("Unsupported provider: " + provider);
        };

        AIProviderService service = providers.get(beanName);
        if (service == null) {
            throw new IllegalStateException("Provider bean not found for: " + provider);
        }
        return service;
    }
}
