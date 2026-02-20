package com.engiunity.modules.writing.dtos;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class WritingAttemptSubmitRequest {
    @NotBlank(message = "Content is required")
    private String content;
}
