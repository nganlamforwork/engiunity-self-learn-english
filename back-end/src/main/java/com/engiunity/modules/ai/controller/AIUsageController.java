package com.engiunity.modules.ai.controller;

import com.engiunity.common.ai.AggregationPeriod;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.repositories.AIConfigRepository;
import com.engiunity.modules.ai.dtos.AIUsageSummaryDto;
import com.engiunity.modules.ai.dtos.UpdateUsageLimitsRequest;
import com.engiunity.modules.ai.service.AIUsageService;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.user.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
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
    private final UserRepository userRepository;

    private String getUserId(UserDetails userDetails) {
        User user = userRepository.findByEmailAndDeletedAtIsNull(userDetails.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return String.valueOf(user.getId());
    }

    @GetMapping("/usage")
    public ResponseEntity<AIUsageSummaryDto> getUsageSummary(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "CURRENT_MONTH") AggregationPeriod period) {
        String userId = getUserId(userDetails);
        return ResponseEntity.ok(aiUsageService.getUsageSummary(userId, period));
    }

    @PutMapping("/limits")
    public ResponseEntity<AIConfig> updateUsageLimits(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UpdateUsageLimitsRequest request) {
        String userId = getUserId(userDetails);

        AIConfig config = aiConfigRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("AI Config not found for user: " + userId));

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
