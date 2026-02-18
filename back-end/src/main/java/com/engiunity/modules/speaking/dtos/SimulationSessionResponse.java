package com.engiunity.modules.speaking.dtos;

import com.engiunity.modules.speaking.enums.GradingMode;
import com.engiunity.modules.speaking.enums.PartStatus;
import com.engiunity.modules.speaking.enums.SessionStatus;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/**
 * Response DTO for speaking simulation session.
 * Simplified flat structure for frontend consumption.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SimulationSessionResponse {
    
    // Basic info
    private String id;
    private Long userId;
    private String name;
    
    // Configuration
    private GradingMode gradingMode;
    private Map<Integer, Boolean> selectedParts;
    private com.engiunity.modules.speaking.enums.QuestionsSource questionsSource;
    private String part1Topic;
    private String part1Subtopic;
    private String part2And3Topic;
    private String part2And3Subtopic;
    private SpeakingSimulationSession.SessionMetadata metadata;
    
    // Journey
    private Integer currentPart;
    private SessionStatus overallStatus;
    
    // Part statuses
    private PartStatus part1Status;
    private PartStatus part2Status;
    private PartStatus part3Status;
    
    // Progress summary
    private Integer completedParts; // How many parts are MARKED
    private Integer totalActiveParts; // How many parts are not BYPASSED
    private SpeakingSimulationSession.GradingSummary gradingSummary;
    
    // Timestamps
    private Long createdAt;
    private Long updatedAt;
    private Long archivedAt;
    
    // For detailed view, include full content
    // This will be null in list views for performance
    private Object fullContent; // Will contain questions, responses, grading when needed
    
    // Notifications
    private String noticeMessage;
}
