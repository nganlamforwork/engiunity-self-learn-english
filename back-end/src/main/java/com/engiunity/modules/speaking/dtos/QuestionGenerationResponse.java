package com.engiunity.modules.speaking.dtos;

import com.engiunity.modules.speaking.entities.SpeakingSimulationSession.SimulationContent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionGenerationResponse {
    private String suggestedName; // Suggested session name based on content
    private SimulationContent content; // Generated questions for all selected parts
    
    // Token usage for tracking
    private Integer inputTokens;
    private Integer outputTokens;
    private Integer totalTokens;
}
