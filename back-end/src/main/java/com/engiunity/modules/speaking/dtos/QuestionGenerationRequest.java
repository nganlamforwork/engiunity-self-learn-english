package com.engiunity.modules.speaking.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionGenerationRequest {
    private String id;
    private Map<Integer, Boolean> selectedParts; // Which parts to generate (1, 2, 3)
    
    // Part 1 configuration
    private String part1Topic;
    private String part1Subtopic;
    
    // Parts 2-3 configuration (shared topic)
    private String part2And3Topic;
    private String part2And3Subtopic;
}
