package com.engiunity.modules.vocab.dtos;

import com.engiunity.modules.vocab.enums.SessionStatus;
import com.engiunity.modules.vocab.enums.SessionPhase;
import com.engiunity.modules.vocab.enums.VocabSourceTag;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Filter criteria for searching Vocab Mastery sessions.
 * Handled via POST body to allow flexible, multi-field filtering.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VocabSessionFilter {
    private SessionStatus status;
    private SessionPhase phase;  // Filter by current active phase
    private String topic;
    private String level;         // Filter by CEFR level
    private VocabSourceTag sourceTag;
    
    // Date Range Filtering
    private Long createdFrom;
    private Long createdTo;

    // Optional: Min/Max word count
    private Integer minWordCount;
    private Integer maxWordCount;
}
