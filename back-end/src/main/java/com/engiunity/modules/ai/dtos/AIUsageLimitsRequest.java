package com.engiunity.modules.ai.dtos;

import com.engiunity.modules.ai.entities.AIConfig;
import lombok.Data;

@Data
public class AIUsageLimitsRequest {
    private Boolean enabled;
    private AIConfig.UsageLimits.LimitConfig daily;
    private AIConfig.UsageLimits.LimitConfig monthly;
}
