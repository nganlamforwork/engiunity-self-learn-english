package com.engiunity.modules.speaking.dtos;

import com.engiunity.modules.speaking.entities.SpeakingSimulationSession.Difficulty;
import com.engiunity.modules.speaking.enums.GradingMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;

/**
 * Request DTO for cloning an existing speaking simulation session
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CloneSimulationSessionRequest {
    
    @NotBlank(message = "Session name is required")
    private String name;
    
    @NotNull(message = "Grading mode is required")
    private GradingMode gradingMode;

    private Difficulty difficulty;

    private String source;

    private String notes;
}
