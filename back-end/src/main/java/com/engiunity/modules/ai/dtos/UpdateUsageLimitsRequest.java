package com.engiunity.modules.ai.dtos;

import com.engiunity.modules.ai.entities.AIConfig;
import lombok.Data;

@Data
public class UpdateUsageLimitsRequest {
    private boolean enabled;
    private AIConfig.UsageLimits.LimitConfig daily;
    private AIConfig.UsageLimits.LimitConfig monthly;
}
