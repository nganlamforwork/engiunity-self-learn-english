package com.engiunity.common.ai;

import com.engiunity.common.ai.enums.ModelSelectionMode;
import com.engiunity.common.ai.enums.RetryMode;

import java.util.Map;

public class AIConstants {
    public static final ModelSelectionMode DEFAULT_MODEL_SELECTION_MODE = ModelSelectionMode.FLEXIBLE;
    public static final RetryMode DEFAULT_RETRY_MODE = RetryMode.FIRST_ONLY;
    public static final int MAX_API_KEYS = 3;

    public static final Map<AIFeature, GeminiModel> DEFAULT_RECOMMENDED_MODELS = Map.of(
            AIFeature.VOCAB_GENERATION, GeminiModel.FLASH_002,
            AIFeature.NARRATIVE_GENERATION, GeminiModel.PRO_002,
            AIFeature.CODE_SWITCHING, GeminiModel.FLASH_002,
            AIFeature.WRITING_EVALUATION, GeminiModel.PRO_002,
            AIFeature.CONTENT_REWRITE, GeminiModel.FLASH_002
    );
}
