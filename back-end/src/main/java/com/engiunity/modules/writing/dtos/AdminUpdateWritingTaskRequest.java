package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTaskDifficulty;
import com.engiunity.modules.writing.entities.WritingTaskSubtype;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * PATCH body for admin: full edit (same as create except id).
 * taskType, name, body, topic, subtopic, difficulty, sourceLabel, notes, illustrationImageUrl.
 * At least one field should be present.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminUpdateWritingTaskRequest {

    private TaskType taskType;

    private WritingTaskSubtype taskSubtype;

    @Size(max = 200)
    private String name;

    @Size(max = 10_000)
    private String body;

    /** Public URL for Task 1 illustration; null to clear. */
    @Size(max = 2048)
    private String illustrationImageUrl;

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
