package com.engiunity.modules.ai.service;

import com.engiunity.common.ai.*;
import com.engiunity.common.ai.enums.LimitPeriod;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.entities.AIUsageHistory;
import com.engiunity.modules.ai.repositories.AIUsageHistoryRepository;
import com.engiunity.modules.ai.dtos.AIUsageSummaryDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.support.PageableExecutionUtils;

import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service for tracking AI usage and enforcing limits.
 *
 * <p>Key responsibilities:
 * <ul>
 *   <li>Limit Enforcement — checks daily/monthly token limits before allowing requests</li>
 *   <li>Usage Tracking — logs every request with token counts, latency, and status</li>
 *   <li>Cost Calculation — estimates cost based on input/output tokens and model pricing</li>
 *   <li>Reporting — aggregates usage data for user dashboards</li>
 * </ul>
 */
@Service
@RequiredArgsConstructor
public class AIUsageService {

    private final AIUsageHistoryRepository aiUsageHistoryRepository;
    private final AIUserManagementService aiUserManagementService;
    private final MongoTemplate mongoTemplate;

    /**
     * Retrieves paged usage history for a specific user with filtering.
     */
    public Page<AIUsageHistory> getUsageHistory(
            String userId,
            AIFeature feature,
            AICallStatus status,
            AIErrorCode errorCode,
            Long fromDate,
            Long toDate,
            Pageable pageable) {

        Query query = new Query().with(pageable);
        Criteria criteria = Criteria.where("userId").is(userId);

        if (feature != null) {
            criteria.and("feature").is(feature);
        }
        if (status != null) {
            criteria.and("status").is(status);
        }
        if (errorCode != null) {
            criteria.and("errorCode").is(errorCode);
        }
        if (fromDate != null && toDate != null) {
            criteria.and("timestamp").gte(fromDate).lte(toDate);
        } else if (fromDate != null) {
            criteria.and("timestamp").gte(fromDate);
        } else if (toDate != null) {
            criteria.and("timestamp").lte(toDate);
        }

        query.addCriteria(criteria);

        List<AIUsageHistory> list = mongoTemplate.find(query, AIUsageHistory.class);

        return PageableExecutionUtils.getPage(
                list,
                pageable,
                () -> mongoTemplate.count(Query.of(query).skip(-1).limit(-1), AIUsageHistory.class));
    }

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
        long start = getStartOfPeriod(period).toEpochMilli();
        long end = System.currentTimeMillis();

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
     * Returns the saved history record.
     */
    public AIUsageHistory trackUsage(String userId, String keyId, String model, AIFeature feature,
            int inputTokens, int outputTokens, long latencyMs, AICallStatus status, AIErrorCode errorCode,
            java.util.Map<String, String> metadata) {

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
        history.setLatency(latencyMs);
        history.setTimestamp(System.currentTimeMillis());
        history.setMetadata(metadata);

        // Calculate Cost based on Gemini pricing (Approximate)
        history.setCost(calculateCost(model, inputTokens, outputTokens));

        return aiUsageHistoryRepository.save(history);
    }

    /**
     * Updates metadata for an existing usage history record.
     */
    public void updateMetadata(String historyId, Map<String, String> extraMetadata) {
        if (historyId == null || extraMetadata == null || extraMetadata.isEmpty()) return;
        
        aiUsageHistoryRepository.findById(historyId).ifPresent(history -> {
            Map<String, String> metadata = history.getMetadata();
            if (metadata == null) {
                metadata = new HashMap<>();
            } else {
                metadata = new HashMap<>(metadata); // Make mutable
            }
            metadata.putAll(extraMetadata);
            history.setMetadata(metadata);
            aiUsageHistoryRepository.save(history);
        });
    }

    private double calculateCost(String model, int inputTokens, int outputTokens) {
        if (model == null) return 0.0;
        
        // Approximate Gemini pricing per 1M tokens
        double inputRate;
        double outputRate;
        
        if (model.contains("pro")) {
            inputRate = 1.25 / 1_000_000.0;
            outputRate = 3.75 / 1_000_000.0;
        } else {
            // Flash or default
            inputRate = 0.1 / 1_000_000.0;
            outputRate = 0.4 / 1_000_000.0;
        }
        
        return (inputTokens * inputRate) + (outputTokens * outputRate);
    }

    public AIUsageSummaryDto getUsageSummary(String userId, AggregationPeriod period) {
        ZonedDateTime utcNow = ZonedDateTime.now(ZoneId.of("UTC"));
        long now = System.currentTimeMillis();
        
        ZonedDateTime startZdt;
        switch (period) {
            case CURRENT_MONTH -> startZdt = utcNow.withDayOfMonth(1).truncatedTo(ChronoUnit.DAYS);
            case LAST_MONTH -> startZdt = utcNow.withDayOfMonth(1).truncatedTo(ChronoUnit.DAYS).minus(1, ChronoUnit.MONTHS);
            case LAST_3_MONTHS -> startZdt = utcNow.minus(90, ChronoUnit.DAYS);
            case ALL_TIME -> startZdt = ZonedDateTime.of(1970, 1, 1, 0, 0, 0, 0, ZoneId.of("UTC"));
            default -> startZdt = utcNow;
        }
        long start = startZdt.toInstant().toEpochMilli();

        List<AIUsageHistory> history = aiUsageHistoryRepository.findByUserIdAndTimestampBetween(userId, start, now);

        AIUsageSummaryDto summary = new AIUsageSummaryDto();
        summary.setUserId(userId);
        summary.setPeriodStart(Instant.ofEpochMilli(start));
        summary.setPeriodEnd(Instant.ofEpochMilli(now));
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
        long start = getStartOfPeriod(period).toEpochMilli();
        long now = System.currentTimeMillis();
        List<AIUsageHistory> currentUsage = aiUsageHistoryRepository.findByUserIdAndTimestampBetween(userId, start,
                now);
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
            case DAILY -> now.truncatedTo(ChronoUnit.DAYS).toInstant();
            case MONTHLY -> now.withDayOfMonth(1).truncatedTo(ChronoUnit.DAYS).toInstant();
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
