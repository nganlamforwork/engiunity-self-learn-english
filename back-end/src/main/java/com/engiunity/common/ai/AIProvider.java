package com.engiunity.common.ai;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum AIProvider {
    GOOGLE_GEMINI("google_gemini");

    private final String value;

    AIProvider(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static AIProvider fromValue(String value) {
        for (AIProvider provider : AIProvider.values()) {
            if (provider.value.equals(value)) {
                return provider;
            }
        }
        throw new IllegalArgumentException("Unknown AIProvider: " + value);
    }
}
