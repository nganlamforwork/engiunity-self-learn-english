package com.engiunity.modules.ai.dtos;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.enums.ModelSelectionMode;
import com.engiunity.common.ai.enums.RetryMode;
import com.engiunity.modules.ai.entities.AIConfig;
import lombok.Data;

@Data
public class AIPreferencesRequest {
    private ModelSelectionMode selectionMode;
    private String preferredModel;
    private RetryMode retryMode;
    private Boolean usageLimitsEnabled;
    private AIConfig.UsageLimits.LimitConfig daily;
    private AIConfig.UsageLimits.LimitConfig monthly;
}
