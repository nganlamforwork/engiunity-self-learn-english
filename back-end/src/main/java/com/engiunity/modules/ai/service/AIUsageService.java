package com.engiunity.modules.ai.service;

import com.engiunity.common.ai.*;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.entities.AIUsageHistory;
import com.engiunity.modules.ai.repositories.AIUsageHistoryRepository;
import com.engiunity.modules.ai.dtos.AIUsageSummaryDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
/**
 * Service for tracking AI usage and enforcing limits.
 * <p>
 * Key functionalities:
 * - Limit Enforcement: Checks daily and monthly token limits before
 * allowing requests.
 * - Usage Tracking: Logs every request with token counts, latency, and
 * status.
 * - Cost Calculation: Estimates cost based on input/output tokens and
 * model pricing.
 * - Reporting: Aggregates usage data for user dashboards.
 */
public class AIUsageService {

    private final AIUsageHistoryRepository aiUsageHistoryRepository;
    private final AIUserManagementService aiUserManagementService;

    /**
     * Checks if a user has exceeded their usage limits.
     * Should be called BEFORE making an AI request.
     */
    public void checkLimits(String userId) {
        AIConfig config = aiUserManagementService.getOrCreateConfig(userId);

        if (!config.getUsageLimits().isEnabled()) {
            return;
        }

        // Check Daily Limit
        if (config.getUsageLimits().getDaily().isEnabled()) {
            checkLimit(userId, config.getUsageLimits().getDaily(), LimitPeriod.DAILY);
        }

        // Check Monthly Limit
        if (config.getUsageLimits().getMonthly().isEnabled()) {
            checkLimit(userId, config.getUsageLimits().getMonthly(), LimitPeriod.MONTHLY);
        }
    }

    private void checkLimit(String userId, AIConfig.UsageLimits.LimitConfig limitConfig, LimitPeriod period) {
        Instant start = getStartOfPeriod(period);
        Instant end = Instant.now();

        List<AIUsageHistory> usage = aiUsageHistoryRepository.findByUserIdAndTimestampBetween(userId, start, end);
        int totalTokens = usage.stream().mapToInt(AIUsageHistory::getTotalTokens).sum();

        if (totalTokens >= limitConfig.getTokenLimit()) {
            AIAlertType type = period == LimitPeriod.DAILY ? AIAlertType.DAILY_LIMIT_EXCEEDED
                    : AIAlertType.MONTHLY_LIMIT_EXCEEDED;

            throw new AIException(AIErrorCode.LIMIT_EXCEEDED, "Usage limit exceeded: " + type);
        }
    }

    /**
     * Records a completed AI interaction.
     */
    public void trackUsage(String userId, String keyId, GeminiModel model, AIFeature feature,
            int inputTokens, int outputTokens, AICallStatus status, AIErrorCode errorCode) {

        AIUsageHistory history = new AIUsageHistory();
        history.setUserId(userId);
        history.setKeyId(keyId);
        history.setProvider(AIProvider.GOOGLE_GEMINI);
        history.setModel(model);
        history.setFeature(feature);
        history.setInputTokens(inputTokens);
        history.setOutputTokens(outputTokens);
        history.setTotalTokens(inputTokens + outputTokens);
        history.setStatus(status);
        history.setErrorCode(errorCode);
        history.setTimestamp(Instant.now());
        history.setCreatedAt(Instant.now());

        // Calculate Cost
        ModelPricing pricing = AIConstants.MODEL_PRICING.getOrDefault(model, new ModelPricing(0, 0));
        double cost = (inputTokens * pricing.getInputCostPerMillion() / 1_000_000.0) +
                (outputTokens * pricing.getOutputCostPerMillion() / 1_000_000.0);
        history.setCost(cost);

        aiUsageHistoryRepository.save(history);
    }

    public AIUsageSummaryDto getUsageSummary(String userId, AggregationPeriod period) {
        Instant now = Instant.now();
        Instant start = switch (period) {
            case CURRENT_MONTH -> getStartOfPeriod(LimitPeriod.MONTHLY);
            case LAST_MONTH -> getStartOfPeriod(LimitPeriod.MONTHLY).minus(1, ChronoUnit.MONTHS); // Simplified
            case LAST_3_MONTHS -> now.minus(90, ChronoUnit.DAYS);
            case ALL_TIME -> Instant.EPOCH;
        };

        List<AIUsageHistory> history = aiUsageHistoryRepository.findByUserIdAndTimestampBetween(userId, start, now);

        AIUsageSummaryDto summary = new AIUsageSummaryDto();
        summary.setUserId(userId);
        summary.setPeriodStart(start);
        summary.setPeriodEnd(now);
        summary.setTotalRequests(history.size());
        summary.setTotalTokens(history.stream().mapToInt(AIUsageHistory::getTotalTokens).sum());
        summary.setTotalCost(history.stream().mapToDouble(AIUsageHistory::getCost).sum());

        // Populate Limits Status
        AIConfig config = aiUserManagementService.getOrCreateConfig(userId);
        Map<LimitPeriod, AIUsageSummaryDto.LimitStatus> limits = new HashMap<>();

        if (config.getUsageLimits().isEnabled()) {
            if (config.getUsageLimits().getDaily().isEnabled()) {
                limits.put(LimitPeriod.DAILY,
                        calculateLimitStatus(userId, config.getUsageLimits().getDaily(), LimitPeriod.DAILY));
            }
            if (config.getUsageLimits().getMonthly().isEnabled()) {
                limits.put(LimitPeriod.MONTHLY,
                        calculateLimitStatus(userId, config.getUsageLimits().getMonthly(), LimitPeriod.MONTHLY));
            }
        }
        summary.setLimits(limits);

        return summary;
    }

    private AIUsageSummaryDto.LimitStatus calculateLimitStatus(String userId,
            AIConfig.UsageLimits.LimitConfig limitConfig, LimitPeriod period) {
        Instant start = getStartOfPeriod(period);
        List<AIUsageHistory> currentUsage = aiUsageHistoryRepository.findByUserIdAndTimestampBetween(userId, start,
                Instant.now());
        int usedTokens = currentUsage.stream().mapToInt(AIUsageHistory::getTotalTokens).sum();

        AIUsageSummaryDto.LimitStatus status = new AIUsageSummaryDto.LimitStatus();
        status.setLimit(limitConfig.getTokenLimit());
        status.setUsed(usedTokens);
        status.setPercentageUsed((double) usedTokens / limitConfig.getTokenLimit() * 100.0);
        status.setExceeded(usedTokens >= limitConfig.getTokenLimit());
        status.setResetTime(getEndOfPeriod(period));

        return status;
    }

    private Instant getStartOfPeriod(LimitPeriod period) {
        ZonedDateTime now = ZonedDateTime.now(ZoneId.of("UTC"));
        return switch (period) {
            case DAILY -> now.toLocalDate().atStartOfDay(ZoneId.of("UTC")).toInstant();
            case MONTHLY -> now.withDayOfMonth(1).toLocalDate().atStartOfDay(ZoneId.of("UTC")).toInstant();
        };
    }

    private Instant getEndOfPeriod(LimitPeriod period) {
        ZonedDateTime now = ZonedDateTime.now(ZoneId.of("UTC"));
        return switch (period) {
            case DAILY -> now.plusDays(1).toLocalDate().atStartOfDay(ZoneId.of("UTC")).toInstant();
            case MONTHLY ->
                now.plusMonths(1).withDayOfMonth(1).toLocalDate().atStartOfDay(ZoneId.of("UTC")).toInstant();
        };
    }
}
