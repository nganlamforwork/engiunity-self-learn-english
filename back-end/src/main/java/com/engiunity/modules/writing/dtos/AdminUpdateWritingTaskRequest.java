package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.WritingTaskDifficulty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * PATCH body for admin: name, body, topic, subtopic, difficulty, sourceLabel (Nguồn), notes.
 * At least one field should be present.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminUpdateWritingTaskRequest {

    @Size(max = 200)
    private String name;

    @Size(max = 10_000)
    private String body;

    @Size(max = 100)
    private String topic;

    @Size(max = 100)
    private String subtopic;

    private WritingTaskDifficulty difficulty;

    @Size(max = 100)
    private String sourceLabel;

    @Size(max = 500)
    private String notes;
}
