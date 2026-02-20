package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTaskSubtype;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAIWritingTaskRequest {

    @NotNull(message = "Task type is required")
    private TaskType taskType;

    @NotNull(message = "Task subtype is required")
    private WritingTaskSubtype taskSubtype;

    @NotBlank(message = "Topic is required")
    private String topic;

    private String subtopic;
}
