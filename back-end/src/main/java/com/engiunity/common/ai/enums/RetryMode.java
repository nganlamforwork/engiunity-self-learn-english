package com.engiunity.common.ai.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum RetryMode {
    FIRST_ONLY("first_only"),
    RETRY_IN_ORDER("retry_in_order");

    private final String value;

    RetryMode(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static RetryMode fromValue(String value) {
        for (RetryMode mode : RetryMode.values()) {
            if (mode.value.equals(value)) {
                return mode;
            }
        }
        throw new IllegalArgumentException("Unknown RetryMode: " + value);
    }
}
