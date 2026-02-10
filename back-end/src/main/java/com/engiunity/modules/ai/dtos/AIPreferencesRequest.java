package com.engiunity.modules.ai.dtos;

import com.engiunity.common.ai.GeminiModel;
import com.engiunity.common.ai.enums.ModelSelectionMode;
import com.engiunity.common.ai.enums.RetryMode;
import com.engiunity.modules.ai.entities.AIConfig;
import lombok.Data;

@Data
public class AIPreferencesRequest {
    private ModelSelectionMode modelSelectionMode;
    private GeminiModel strictModeModel;
    private RetryMode retryMode;
    private Boolean usageLimitsEnabled;
    private AIConfig.UsageLimits.LimitConfig daily;
    private AIConfig.UsageLimits.LimitConfig monthly;
}
