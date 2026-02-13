package com.engiunity.modules.ai.dtos;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.AIResponseFormat;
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
    private AIResponseFormat responseFormat;
    @Builder.Default
    private java.util.Map<String, String> metadata = new java.util.HashMap<>();
}
