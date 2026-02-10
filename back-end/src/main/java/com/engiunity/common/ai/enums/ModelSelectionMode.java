package com.engiunity.common.ai.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum ModelSelectionMode {
    FLEXIBLE("flexible"),
    STRICT("strict");

    private final String value;

    ModelSelectionMode(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static ModelSelectionMode fromValue(String value) {
        for (ModelSelectionMode mode : ModelSelectionMode.values()) {
            if (mode.value.equals(value)) {
                return mode;
            }
        }
        throw new IllegalArgumentException("Unknown ModelSelectionMode: " + value);
    }
}
