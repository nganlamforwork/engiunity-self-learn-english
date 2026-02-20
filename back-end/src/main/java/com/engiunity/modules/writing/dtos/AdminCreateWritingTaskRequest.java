package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTaskDifficulty;
import com.engiunity.modules.writing.entities.WritingTaskSubtype;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminCreateWritingTaskRequest {

    @NotBlank(message = "Body is required")
    @Size(max = 10_000)
    private String body;

    @NotNull(message = "Task type is required (TASK_1 or TASK_2)")
    private TaskType taskType;

    @NotNull(message = "Task subtype is required")
    private WritingTaskSubtype taskSubtype;

    @Size(max = 200)
    private String name;

    @Size(max = 2048)
    private String illustrationImageUrl;

    @NotBlank(message = "Topic is required")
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
