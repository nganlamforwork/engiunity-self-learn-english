package com.engiunity.modules.vocab.dtos;

import com.engiunity.modules.vocab.enums.VocabSourceTag;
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
    private String topic;
    private String subTopic;
    private String level; // CEFR Level (A1-C2)
    private VocabSourceTag sourceTag;
    private int wordCount;
    private List<String> manualWords; // Optional: specific words for MANUAL source
    private String mode; // "STRICT" or "FLEXIBLE"
}
