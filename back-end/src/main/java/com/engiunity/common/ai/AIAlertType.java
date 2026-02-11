package com.engiunity.common.ai;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum AIAlertType {
    DAILY_USAGE_THRESHOLD("DAILY_USAGE_THRESHOLD"),
    MONTHLY_USAGE_THRESHOLD("MONTHLY_USAGE_THRESHOLD"),
    DAILY_LIMIT_EXCEEDED("DAILY_LIMIT_EXCEEDED"),
    MONTHLY_LIMIT_EXCEEDED("MONTHLY_LIMIT_EXCEEDED"),
    INVALID_KEY("INVALID_KEY"),
    HIGH_COST("HIGH_COST"),
    RATE_LIMIT("RATE_LIMIT"),
    ALL_KEYS_INVALID("ALL_KEYS_INVALID"),
    KEY_QUOTA_WARNING("KEY_QUOTA_WARNING"),
    RETRY_MODE_LATENCY("RETRY_MODE_LATENCY");

    private final String value;

    AIAlertType(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static AIAlertType fromValue(String value) {
        for (AIAlertType type : AIAlertType.values()) {
            if (type.value.equals(value)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown AIAlertType: " + value);
    }
}
