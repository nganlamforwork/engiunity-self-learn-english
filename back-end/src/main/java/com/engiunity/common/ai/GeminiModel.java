package com.engiunity.common.ai;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum GeminiModel {
    FLASH_002("gemini-1.5-flash-002"),
    FLASH_8B("gemini-1.5-flash-8b"),
    PRO_002("gemini-1.5-pro-002"),
    FLASH_2_0_EXP("gemini-2.0-flash-exp"),
    FLASH_2_0("gemini-2.0-flash"),
    FLASH_LITE_2_0("gemini-2.0-flash-lite-preview-02-05"),
    PRO_1_5("gemini-1.5-pro"),
    PRO_1_0("gemini-1.0-pro");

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
