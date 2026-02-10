package com.engiunity.common.ai.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum LimitPeriod {
    DAILY("daily"),
    MONTHLY("monthly");

    private final String value;

    LimitPeriod(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static LimitPeriod fromValue(String value) {
        for (LimitPeriod period : LimitPeriod.values()) {
            if (period.value.equals(value)) {
                return period;
            }
        }
        throw new IllegalArgumentException("Unknown LimitPeriod: " + value);
    }
}
