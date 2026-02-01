package com.engiunity.modules.ai.entities;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.util.List;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class GeminiModelInfo extends AIModelInfo {
    private List<String> supportedGenerationMethods;
    private double temperature;
    private double topP;
    private int topK;
    private double maxTemperature; // Optional in some models? JSON shows it.
    private boolean thinking; // "thinking": true in JSON
}
