package com.engiunity.modules.speaking.dtos;

import com.engiunity.modules.speaking.entities.SpeakingSimulationSession.Difficulty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for updating session title and metadata (difficulty, source, notes).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSessionMetadataRequest {

    private String name;

    private Difficulty difficulty;

    private String source;

    private String notes;
}
