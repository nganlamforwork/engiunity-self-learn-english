package com.engiunity.modules.vocab.dtos;

import com.engiunity.modules.vocab.enums.VocabSourceTag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Data Transfer Object for creating a new Vocab Mastery Session.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateSessionRequest {
    @NotBlank(message = "Topic is required")
    private String topic;

    private String subTopic;

    @NotBlank(message = "CEFR level is required")
    private String level; // A1–C2

    @NotNull(message = "Source tag is required")
    private VocabSourceTag sourceTag;

    @Min(value = 5, message = "Word count must be at least 5")
    @Max(value = 50, message = "Word count cannot exceed 50")
    private int wordCount;

    private List<String> manualWords; // Optional: specific words for MANUAL source

    private String mode; // "STRICT" or "FLEXIBLE"
}
