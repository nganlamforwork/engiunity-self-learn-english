package com.engiunity.modules.ai.controller;

import com.engiunity.common.ai.AggregationPeriod;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.repositories.AIConfigRepository;
import com.engiunity.modules.ai.dtos.AIUsageSummaryDto;
import com.engiunity.modules.ai.dtos.UpdateUsageLimitsRequest;
import com.engiunity.modules.ai.service.AIUsageService;
import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.modules.user.entities.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1/users/ai")
@RequiredArgsConstructor
/**
 * REST Controller for AI Usage Analytics and Limits.
 * <p>
 * Provides endpoints to:
 * - Retrieve usage summaries (current month, last month, all time).
 * - Configure usage limits (enable/disable, set thresholds).
 */
public class AIUsageController {

    private final AIUsageService aiUsageService;
    private final AIConfigRepository aiConfigRepository;

    @GetMapping("/usage")
    public ResponseEntity<AIUsageSummaryDto> getUsageSummary(
            @CurrentUser User user,
            @RequestParam(defaultValue = "CURRENT_MONTH") AggregationPeriod period) {
        String userIdStr = String.valueOf(user.getId());
        return ResponseEntity.ok(aiUsageService.getUsageSummary(userIdStr, period));
    }

    @PutMapping("/limits")
    public ResponseEntity<AIConfig> updateUsageLimits(
            @CurrentUser User user,
            @RequestBody UpdateUsageLimitsRequest request) {
        String userIdStr = String.valueOf(user.getId());

        AIConfig config = aiConfigRepository.findByUserId(userIdStr)
                .orElseThrow(() -> new RuntimeException("AI Config not found for user: " + userIdStr));

        if (request.isEnabled() != config.getUsageLimits().isEnabled()) {
            config.getUsageLimits().setEnabled(request.isEnabled());
        }

        if (request.getDaily() != null) {
            config.getUsageLimits().setDaily(request.getDaily());
        }

        if (request.getMonthly() != null) {
            config.getUsageLimits().setMonthly(request.getMonthly());
        }

        config.setUpdatedAt(Instant.now());
        AIConfig updated = aiConfigRepository.save(config);

        return ResponseEntity.ok(updated);
    }
}
