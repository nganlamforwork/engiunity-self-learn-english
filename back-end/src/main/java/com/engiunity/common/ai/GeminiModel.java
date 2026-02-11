package com.engiunity.common.ai;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum GeminiModel {
    FLASH_002("gemini-1.5-flash-002"),
    FLASH_8B("gemini-1.5-flash-8b"),
    PRO_002("gemini-1.5-pro-002"),
    FLASH_2_0_EXP("gemini-2.0-flash-exp"),
    FLASH_2_0("gemini-2.0-flash"),
    FLASH_LITE_2_0("gemini-2.0-flash-lite"),
    PRO_1_5("gemini-1.5-pro"),
    PRO_1_0("gemini-1.0-pro"),
    FLASH_2_5("gemini-2.5-flash"),
    PRO_2_5("gemini-2.5-pro"),
    FLASH_3_0("gemini-3-flash-preview"),
    PRO_3_0("gemini-3-pro-preview"),
    FLASH_LITE_2_5("gemini-2.5-flash-lite"),
    FLASH_LATEST("gemini-flash-latest"),
    PRO_LATEST("gemini-pro-latest"),
    GEMINI_2_5_AUDIO("gemini-2.5-flash-native-audio-latest"),
    GEMMA_3_27B("gemma-3-27b-it");

    private final String value;

    GeminiModel(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static GeminiModel fromValue(String value) {
        for (GeminiModel model : GeminiModel.values()) {
            if (model.value.equals(value)) {
                return model;
            }
        }
        throw new IllegalArgumentException("Unknown GeminiModel: " + value);
    }
}
