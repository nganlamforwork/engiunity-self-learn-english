package com.engiunity.modules.speaking.mapper;

import com.engiunity.modules.speaking.dtos.SimulationSessionResponse;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession;
import com.engiunity.modules.speaking.enums.PartStatus;
import org.springframework.stereotype.Component;

/**
 * Mapper to convert SpeakingSimulationSession entity to response DTO
 */
@Component
public class SpeakingMapper {

    /**
     * Convert entity to response DTO (summary view for lists)
     */
    public SimulationSessionResponse toResponse(SpeakingSimulationSession session) {
        if (session == null) {
            return null;
        }

        var journey = session.getJourney();
        var config = session.getConfig();
        var partStates = journey.getPartStates();

        // Calculate progress
        int completedParts = 0;
        int totalActiveParts = 0;

        if (!partStates.getPart1().getStatus().equals(PartStatus.BYPASSED)) {
            totalActiveParts++;
            if (partStates.getPart1().getStatus().equals(PartStatus.MARKED)) {
                completedParts++;
            }
        }

        if (!partStates.getPart2().getStatus().equals(PartStatus.BYPASSED)) {
            totalActiveParts++;
            if (partStates.getPart2().getStatus().equals(PartStatus.MARKED)) {
                completedParts++;
            }
        }

        if (!partStates.getPart3().getStatus().equals(PartStatus.BYPASSED)) {
            totalActiveParts++;
            if (partStates.getPart3().getStatus().equals(PartStatus.MARKED)) {
                completedParts++;
            }
        }

        if (completedParts > 0) {
            // Logic handled by gradingSummary in entity now
        }

        return SimulationSessionResponse.builder()
                .id(session.getId())
                .userId(session.getUserId())
                .name(config.getName())
                .gradingMode(config.getGradingMode())
                .selectedParts(config.getSelectedParts())
                .questionsSource(config.getQuestionsSource())
                .part1Topic(config.getPart1Topic())
                .part1Subtopic(config.getPart1Subtopic())
                .part2And3Topic(config.getPart2And3Topic())
                .part2And3Subtopic(config.getPart2And3Subtopic())
                .metadata(config.getMetadata())
                .currentPart(journey.getCurrentPart())
                .overallStatus(journey.getOverallStatus())
                .part1Status(partStates.getPart1().getStatus())
                .part2Status(partStates.getPart2().getStatus())
                .part3Status(partStates.getPart3().getStatus())
                .completedParts(completedParts)
                .totalActiveParts(totalActiveParts)
                .gradingSummary(session.getGradingSummary())
                .createdAt(session.getCreatedAt())
                .updatedAt(session.getUpdatedAt())
                .archivedAt(session.getArchivedAt())
                .noticeMessage(session.getNoticeMessage())
                .fullContent(null) // Not included in list view
                .build();
    }

    /**
     * Convert entity to response DTO (detailed view with full content)
     */
    public SimulationSessionResponse toDetailedResponse(SpeakingSimulationSession session) {
        SimulationSessionResponse response = toResponse(session);
        if (response != null) {
            response.setFullContent(session.getContent());
        }
        return response;
    }
}
