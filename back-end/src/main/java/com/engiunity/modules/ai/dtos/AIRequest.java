package com.engiunity.modules.ai.dtos;

import com.engiunity.common.ai.AIFeature;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AIRequest {
    private String prompt;
    private AIFeature feature;
    private String model; // Optional, can be null if Flexible mode logic applies later
    private String systemInstruction;
    private double temperature;
    private int maxOutputTokens;
    private boolean jsonMode;
}
