package com.engiunity.modules.ai.provider;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.AIProvider;
import com.engiunity.common.ai.FeatureModelConfig;
import com.engiunity.modules.ai.entities.AIModelInfo;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;

import java.util.List;
import java.util.Map;

public interface AIProviderService {

    AIProvider getProvider();

    boolean validateKey(String apiKey);

    AIResponse generate(AIRequest request, String apiKey);

    List<? extends AIModelInfo> fetchAvailableModels(String apiKey);

    Map<AIFeature, FeatureModelConfig> getFeatureConfigurations();

    default String getRecommendedModel(AIFeature feature) {
        FeatureModelConfig config = getFeatureConfigurations().get(feature);
        return config != null ? config.getRecommendedModel() : null;
    }

    default boolean isModelSupported(AIFeature feature, String modelId) {
        FeatureModelConfig config = getFeatureConfigurations().get(feature);
        return config != null && config.getAllowedModels().contains(modelId);
    }

    default List<String> getAllSupportedModelIds() {
        return getFeatureConfigurations().values().stream()
                .flatMap(config -> config.getAllowedModels().stream())
                .distinct()
                .toList();
    }
}
