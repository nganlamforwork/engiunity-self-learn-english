package com.engiunity.modules.speaking.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for generating AI example responses.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GenerateExampleResponseRequest {
    
    public enum Mode {
        REFINE, // Improve based on user's original answer
        CREATE  // Create a completely new answer
    }
    
    private Integer partNumber;
    
    /**
     * Target band score increment (e.g., 0.5, 1.0, 1.5, 2.0).
     * Used mainly for REFINE mode.
     * For CREATE mode, it can represent "how much higher than current level".
     */
    private Double targetBandIncrement;
    
    private Mode mode;
}
