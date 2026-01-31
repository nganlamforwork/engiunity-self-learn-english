package com.engiunity.common.ai;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum CostTrend {
    INCREASING("increasing"),
    DECREASING("decreasing"),
    STABLE("stable");

    private final String value;

    CostTrend(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static CostTrend fromValue(String value) {
        for (CostTrend trend : CostTrend.values()) {
            if (trend.value.equals(value)) {
                return trend;
            }
        }
        throw new IllegalArgumentException("Unknown CostTrend: " + value);
    }
}
