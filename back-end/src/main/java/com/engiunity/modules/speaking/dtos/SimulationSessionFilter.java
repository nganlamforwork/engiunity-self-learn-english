package com.engiunity.modules.speaking.dtos;

import com.engiunity.modules.speaking.enums.GradingMode;
import com.engiunity.modules.speaking.enums.QuestionsSource;
import com.engiunity.modules.speaking.enums.SessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Filter DTO for searching/listing speaking simulation sessions
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SimulationSessionFilter {
    
    private SessionStatus status;
    private String topic; // Searches in both part1Topic and part2And3Topic
    private GradingMode gradingMode;
    private QuestionsSource questionsSource;
    private Integer part;
    
    // Date range
    private Long createdFrom;
    private Long createdTo;
}
