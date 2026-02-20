package com.engiunity.modules.ai.dtos;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AIResponse {
    private String content;
    private int inputTokens;
    private int outputTokens;
    private long latencyMs;
    private String usageId;
}
