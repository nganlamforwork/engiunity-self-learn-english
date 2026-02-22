package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.WritingPracticeMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class WritingAttemptStartRequest {
    @NotBlank(message = "Task ID is required")
    private String taskId;
    
    @NotNull(message = "Practice mode is required")
    private WritingPracticeMode practiceMode;
}
