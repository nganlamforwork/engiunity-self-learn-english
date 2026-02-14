package com.engiunity.modules.vocab.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for advanced wordbook filtering.
 * Filter parameters are passed in the request body.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VocabWordbookSearchRequest {
    
    // Core word filters
    private String word;
    private String pos;
    
    // Metadata filters (from WordSource)
    private String topic;
    private String subTopic;
    private String level;
    
    // Mastery/SRS filters
    private Integer reviewCountMin;
    private Integer reviewCountMax;
    private Long lastReviewedStart;
    private Long lastReviewedEnd;
    
    // Chronological filters
    private Long addedStart;
    private Long addedEnd;
    
    // Pagination
    @Builder.Default
    private int page = 0;
    @Builder.Default
    private int size = 20;
    
    @Builder.Default
    private String sortBy = "normalized";
    @Builder.Default
    private String sortDir = "asc"; // "asc" or "desc"
}
