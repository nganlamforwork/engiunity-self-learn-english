package com.engiunity.modules.ai.provider.google;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.FeatureModelConfig;
import com.engiunity.common.ai.GeminiModel;

import java.util.List;
import java.util.Map;

/**
 * Registry for Google Gemini specific feature configurations.
 * Decoupled from the provider service to support future extensibility and maintainability.
 */
public class GeminiFeatureConfig {

    public static final Map<AIFeature, FeatureModelConfig> FEATURE_CONFIGS = Map.of(
            AIFeature.VOCAB_GENERATION, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_002.getValue())
                    .allowedModels(List.of(
                            GeminiModel.FLASH_002.getValue(),
                            GeminiModel.FLASH_8B.getValue(),
                            GeminiModel.PRO_002.getValue(),
                            GeminiModel.FLASH_2_0.getValue(),
                            GeminiModel.FLASH_LITE_2_0.getValue()))
                    .build(),
            AIFeature.NARRATIVE_GENERATION, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.PRO_002.getValue())
                    .allowedModels(List.of(
                            GeminiModel.PRO_002.getValue(),
                            GeminiModel.FLASH_002.getValue(),
                            GeminiModel.FLASH_2_0_EXP.getValue(),
                            GeminiModel.PRO_1_5.getValue()))
                    .build(),
            AIFeature.CODE_SWITCHING, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_002.getValue())
                    .allowedModels(List.of(
                            GeminiModel.FLASH_002.getValue(),
                            GeminiModel.FLASH_8B.getValue(),
                            GeminiModel.FLASH_2_0.getValue()))
                    .build(),
            AIFeature.WRITING_EVALUATION, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.PRO_002.getValue())
                    .allowedModels(List.of(
                            GeminiModel.PRO_002.getValue(),
                            GeminiModel.FLASH_002.getValue(),
                            GeminiModel.FLASH_2_0_EXP.getValue(),
                            GeminiModel.PRO_1_5.getValue()))
                    .build(),
            AIFeature.CONTENT_REWRITE, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_002.getValue())
                    .allowedModels(List.of(
                            GeminiModel.FLASH_002.getValue(),
                            GeminiModel.FLASH_8B.getValue(),
                            GeminiModel.PRO_002.getValue(),
                            GeminiModel.FLASH_2_0.getValue()))
                    .build()
    );
}
