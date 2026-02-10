package com.engiunity.modules.ai.dtos;

import com.engiunity.common.ai.enums.LimitPeriod;
import lombok.Data;

import java.time.Instant;
import java.util.Map;

@Data
public class AIUsageSummaryDto {
    private String userId;
    private Instant periodStart;
    private Instant periodEnd;
    private int totalRequests;
    private int totalTokens;
    private double totalCost;

    // Limits status
    private Map<LimitPeriod, LimitStatus> limits;

    @Data
    public static class LimitStatus {
        private int limit;
        private int used;
        private double percentageUsed;
        private boolean isExceeded;
        private Instant resetTime;
    }
}
