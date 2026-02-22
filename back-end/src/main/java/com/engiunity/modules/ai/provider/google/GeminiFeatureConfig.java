package com.engiunity.modules.ai.provider.google;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.FeatureModelConfig;
import com.engiunity.common.ai.GeminiModel;

import java.util.List;
import java.util.Map;

import static java.util.Map.entry;

/**
 * Registry for Google Gemini specific feature configurations.
 * Decoupled from the provider service to support future extensibility and maintainability.
 */
public class GeminiFeatureConfig {

    private static final List<String> COMMON_FLASH_PRO_MODELS = List.of(
            GeminiModel.FLASH_2_5.getValue(),
            GeminiModel.PRO_2_5.getValue(),
            GeminiModel.PRO_1_5.getValue(),
            GeminiModel.FLASH_2_0.getValue(),
            GeminiModel.FLASH_LITE_2_5.getValue(),
            GeminiModel.FLASH_LATEST.getValue(),
            GeminiModel.PRO_LATEST.getValue());

    public static final Map<AIFeature, FeatureModelConfig> FEATURE_CONFIGS = Map.ofEntries(
            entry(AIFeature.VOCAB_GENERATION, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build()),
            entry(AIFeature.NARRATIVE_GENERATION, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(List.of(
                            GeminiModel.FLASH_2_5.getValue(),
                            GeminiModel.PRO_2_5.getValue(),
                            GeminiModel.PRO_1_5.getValue(),
                            GeminiModel.PRO_3_0.getValue(),
                            GeminiModel.PRO_002.getValue(),
                            GeminiModel.FLASH_3_0.getValue(),
                            GeminiModel.PRO_LATEST.getValue()))
                    .build()),
            entry(AIFeature.CODE_SWITCHING, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(List.of(
                            GeminiModel.FLASH_2_0.getValue(),
                            GeminiModel.FLASH_2_5.getValue(),
                            GeminiModel.PRO_2_5.getValue(),
                            GeminiModel.PRO_1_5.getValue(),
                            GeminiModel.FLASH_LITE_2_0.getValue(),
                            GeminiModel.FLASH_LATEST.getValue(),
                            GeminiModel.PRO_LATEST.getValue()))
                    .build()),
            entry(AIFeature.WRITING_EVALUATION, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(List.of(
                            GeminiModel.PRO_2_5.getValue(),
                            GeminiModel.PRO_1_5.getValue(),
                            GeminiModel.FLASH_2_5.getValue(),
                            GeminiModel.PRO_3_0.getValue(),
                            GeminiModel.GEMMA_3_27B.getValue(),
                            GeminiModel.PRO_LATEST.getValue()))
                    .build()),
            entry(AIFeature.CONTENT_REWRITE, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(List.of(
                            GeminiModel.FLASH_2_5.getValue(),
                            GeminiModel.PRO_2_5.getValue(),
                            GeminiModel.PRO_1_5.getValue(),
                            GeminiModel.FLASH_2_0.getValue(),
                            GeminiModel.FLASH_LITE_2_5.getValue(),
                            GeminiModel.FLASH_LATEST.getValue()))
                    .build()),
            /**
             * Speaking
             */
            entry(AIFeature.SPEAKING_QUESTION_GEN, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build()),
            entry(AIFeature.SPEAKING_GRADING_PER_PART, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build()),
            entry(AIFeature.SPEAKING_GRADING_FINAL, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build()),
            entry(AIFeature.SPEAKING_EXAMPLE_RESPONSE_GEN, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build()),
            /**
             * Writing
             */
            entry(AIFeature.WRITING_TASK_GEN, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build()),
            entry(AIFeature.WRITING_GRADING, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build()),
            entry(AIFeature.WRITING_SAMPLE_ANSWER_REFINE, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build()),
            entry(AIFeature.WRITING_SAMPLE_ANSWER_CREATE, FeatureModelConfig.builder()
                    .recommendedModel(GeminiModel.FLASH_2_5.getValue())
                    .allowedModels(COMMON_FLASH_PRO_MODELS)
                    .build())
    );
}
