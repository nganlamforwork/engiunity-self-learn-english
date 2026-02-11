package com.engiunity.common.ai;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum AggregationPeriod {
    CURRENT_MONTH("current_month"),
    LAST_MONTH("last_month"),
    LAST_3_MONTHS("last_3_months"),
    ALL_TIME("all_time");

    private final String value;

    AggregationPeriod(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static AggregationPeriod fromValue(String value) {
        for (AggregationPeriod period : AggregationPeriod.values()) {
            if (period.value.equals(value)) {
                return period;
            }
        }
        throw new IllegalArgumentException("Unknown AggregationPeriod: " + value);
    }
}
