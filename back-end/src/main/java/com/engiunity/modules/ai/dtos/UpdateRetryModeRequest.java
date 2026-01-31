package com.engiunity.modules.ai.dtos;

import com.engiunity.common.ai.RetryMode;
import lombok.Data;

@Data
public class UpdateRetryModeRequest {
    private RetryMode retryMode;
}
