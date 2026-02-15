package com.engiunity.modules.speaking.service;

import com.engiunity.modules.speaking.dtos.CreateSimulationSessionRequest;
import com.engiunity.modules.speaking.dtos.QuestionGenerationRequest;
import com.engiunity.modules.speaking.dtos.SimulationSessionFilter;
import com.engiunity.modules.speaking.enums.QuestionsSource;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession;
import com.engiunity.modules.speaking.enums.GradingMode;
import com.engiunity.modules.speaking.enums.PartStatus;
import com.engiunity.modules.speaking.enums.SessionStatus;
import com.engiunity.modules.speaking.repositories.SpeakingSimulationSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Service layer for Speaking Simulation sessions.
 * Handles session lifecycle, status management, and business logic.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SpeakingSimulationService {

    private final SpeakingSimulationSessionRepository sessionRepository;
    private final SpeakingAIService speakingAIService;
    private final MongoTemplate mongoTemplate;

    /**
     * Creates a new speaking simulation session
     */
    public SpeakingSimulationSession createSession(Long userId, CreateSimulationSessionRequest request) {
        log.info("Creating speaking simulation session for user: {}", userId);

        // Validate part selection (Part 3 requires Part 2)
        validatePartSelection(request.getSelectedParts());

        // Initialize part states based on selection
        var partStates = initializePartStates(request.getSelectedParts());

        // Determine current part (first non-bypassed part)
        Integer currentPart = determineCurrentPart(request.getSelectedParts());

        // Initialize content container
        SpeakingSimulationSession.SimulationContent content = request.getContent();

        // Handle content generation based on source
        QuestionsSource source = request.getQuestionsSource() != null 
                ? request.getQuestionsSource() 
                : QuestionsSource.AI_GENERATED;

        if (source == QuestionsSource.AI_GENERATED && (content == null || isContentEmpty(content))) {
            log.info("Generating questions via AI for session");
            var aiRequest = QuestionGenerationRequest.builder()
                    .selectedParts(request.getSelectedParts())
                    .part1Topic(request.getPart1Topic())
                    .part1Subtopic(request.getPart1Subtopic())
                    .part2And3Topic(request.getPart2And3Topic())
                    .part2And3Subtopic(request.getPart2And3Subtopic())
                    .build();
            
            var aiResponse = speakingAIService.generateQuestions(userId.toString(), aiRequest);
            content = convertToEntityContent(aiResponse.getContent());
            
            // Use AI suggested name if user left it blank
            if ((request.getName() == null || request.getName().isBlank()) && aiResponse.getSuggestedName() != null) {
                request.setName(aiResponse.getSuggestedName());
            }
        } else if (content == null) {
            content = SpeakingSimulationSession.SimulationContent.builder()
                    .part1(new SpeakingSimulationSession.SimulationContent.Part1Content())
                    .part2(new SpeakingSimulationSession.SimulationContent.Part2Content())
                    .part3(new SpeakingSimulationSession.SimulationContent.Part3Content())
                    .build();
        }

        SpeakingSimulationSession session = SpeakingSimulationSession.builder()
                .userId(userId)
                .config(SpeakingSimulationSession.SessionConfig.builder()
                        .name(request.getName())
                        .gradingMode(request.getGradingMode() != null ? request.getGradingMode() : GradingMode.PER_PART)
                        .selectedParts(request.getSelectedParts())
                        .questionsSource(source)
                        .part1Topic(request.getPart1Topic())
                        .part1Subtopic(request.getPart1Subtopic())
                        .part2And3Topic(request.getPart2And3Topic())
                        .part2And3Subtopic(request.getPart2And3Subtopic())
                        .metadata(request.getMetadata())
                        .build())
                .journey(SpeakingSimulationSession.SimulationJourney.builder()
                        .currentPart(currentPart)
                        .overallStatus(SessionStatus.IN_PROGRESS)
                        .partStates(partStates)
                        .build())
                .content(content)
                .createdAt(System.currentTimeMillis())
                .updatedAt(System.currentTimeMillis())
                .build();

        return sessionRepository.save(session);
    }

    private boolean isContentEmpty(SpeakingSimulationSession.SimulationContent content) {
        boolean part1Empty = content.getPart1() == null || content.getPart1().getQuestions() == null || content.getPart1().getQuestions().isEmpty();
        boolean part2Empty = content.getPart2() == null || content.getPart2().getCueCard() == null || 
                (content.getPart2().getCueCard().getInstructions() == null && content.getPart2().getCueCard().getBulletPoints().isEmpty());
        boolean part3Empty = content.getPart3() == null || content.getPart3().getQuestions() == null || content.getPart3().getQuestions().isEmpty();
        
        return part1Empty && part2Empty && part3Empty;
    }

    /**
     * Helper to map from DTO content to Entity content (they share the same structure mostly but mapped to inner classes)
     */
    private SpeakingSimulationSession.SimulationContent convertToEntityContent(SpeakingSimulationSession.SimulationContent source) {
        // Since they are defined as public static class inside the entity and the DTO just references them, 
        // we can actually just return it directly if they are the same classes.
        // Looking at CreateSimulationSessionRequest.java: import com.engiunity.modules.speaking.entities.SpeakingSimulationSession.SimulationContent;
        // They ARE the same classes.
        return source;
    }

    /**
     * Retrieves a session by ID with ownership verification
     */
    public SpeakingSimulationSession getSessionById(String sessionId, Long userId) {
        SpeakingSimulationSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to session");
        }

        return session;
    }

    /**
     * Lists sessions with filtering and pagination using dynamic query
     */
    public Page<SpeakingSimulationSession> getSessions(Long userId, SimulationSessionFilter filter, Pageable pageable) {
        List<Criteria> criteriaList = new ArrayList<>();

        // Ownership filter
        criteriaList.add(Criteria.where("userId").is(userId));

        // Filter out DELETED and ARCHIVED sessions by default unless explicitly requested
        if (filter == null || (filter.getStatus() != SessionStatus.DELETED && filter.getStatus() != SessionStatus.ARCHIVED)) {
            criteriaList.add(Criteria.where("journey.overallStatus").nin(SessionStatus.DELETED, SessionStatus.ARCHIVED));
        }

        if (filter != null) {
            // Status filter
            if (filter.getStatus() != null) {
                criteriaList.add(Criteria.where("journey.overallStatus").is(filter.getStatus()));
            }

            // Topic & Name search (searches name, topics and subtopics)
            if (filter.getTopic() != null && !filter.getTopic().isBlank()) {
                String searchRegex = ".*" + java.util.regex.Pattern.quote(filter.getTopic()) + ".*";
                criteriaList.add(new Criteria().orOperator(
                        Criteria.where("config.name").regex(searchRegex, "i"),
                        Criteria.where("config.part1Topic").regex(searchRegex, "i"),
                        Criteria.where("config.part1Subtopic").regex(searchRegex, "i"),
                        Criteria.where("config.part2And3Topic").regex(searchRegex, "i"),
                        Criteria.where("config.part2And3Subtopic").regex(searchRegex, "i")
                ));
            }

            // Grading mode filter
            if (filter.getGradingMode() != null) {
                criteriaList.add(Criteria.where("config.gradingMode").is(filter.getGradingMode()));
            }

            // Date range filters
            if (filter.getCreatedFrom() != null && filter.getCreatedTo() != null) {
                criteriaList.add(Criteria.where("createdAt").gte(filter.getCreatedFrom()).lte(filter.getCreatedTo()));
            } else if (filter.getCreatedFrom() != null) {
                criteriaList.add(Criteria.where("createdAt").gte(filter.getCreatedFrom()));
            } else if (filter.getCreatedTo() != null) {
                criteriaList.add(Criteria.where("createdAt").lte(filter.getCreatedTo()));
            }
        }

        Criteria mainCriteria = new Criteria().andOperator(criteriaList.toArray(new Criteria[0]));
        
        // Count all matching documents first
        Query countQuery = new Query(mainCriteria);
        long total = mongoTemplate.count(countQuery, SpeakingSimulationSession.class);

        // Then execute the paginated find query
        Query findQuery = new Query(mainCriteria).with(pageable);
        List<SpeakingSimulationSession> sessions = mongoTemplate.find(findQuery, SpeakingSimulationSession.class);

        return new PageImpl<>(sessions, pageable, total);
    }

    /**
     * Archives a session
     */
    public SpeakingSimulationSession archiveSession(String sessionId, Long userId) {
        SpeakingSimulationSession session = getSessionById(sessionId, userId);
        
        session.getJourney().setOverallStatus(SessionStatus.ARCHIVED);
        session.setArchivedAt(System.currentTimeMillis());
        session.setUpdatedAt(System.currentTimeMillis());
        
        return sessionRepository.save(session);
    }

    /**
     * Unarchives a session, restoring it to appropriate active status
     */
    public SpeakingSimulationSession unarchiveSession(String sessionId, Long userId) {
        SpeakingSimulationSession session = getSessionById(sessionId, userId);

        if (session.getJourney().getOverallStatus() != SessionStatus.ARCHIVED) {
            throw new RuntimeException("Only archived sessions can be unarchived");
        }

        // Recalculate status based on part states
        SessionStatus newStatus = calculateSessionStatus(session.getJourney().getPartStates());
        session.getJourney().setOverallStatus(newStatus);
        session.setArchivedAt(null);
        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Soft deletes a session (only archived sessions can be deleted)
     */
    public void deleteSession(String sessionId, Long userId) {
        SpeakingSimulationSession session = getSessionById(sessionId, userId);

        if (session.getJourney().getOverallStatus() != SessionStatus.ARCHIVED) {
            throw new RuntimeException("Only archived sessions can be deleted");
        }

        session.getJourney().setOverallStatus(SessionStatus.DELETED);
        session.setDeletedAt(System.currentTimeMillis());
        session.setUpdatedAt(System.currentTimeMillis());

        sessionRepository.save(session);
    }

    /**
     * Validates part selection rules
     */
    private void validatePartSelection(Map<Integer, Boolean> selectedParts) {
        if (selectedParts == null || selectedParts.isEmpty()) {
            throw new RuntimeException("At least one part must be selected");
        }

        Boolean part2Selected = selectedParts.getOrDefault(2, false);
        Boolean part3Selected = selectedParts.getOrDefault(3, false);

        // Part 3 requires Part 2
        if (part3Selected && !part2Selected) {
            throw new RuntimeException("Part 3 cannot be selected without Part 2");
        }
    }

    /**
     * Initializes part states based on user selection
     */
    private SpeakingSimulationSession.SimulationJourney.PartStates initializePartStates(Map<Integer, Boolean> selectedParts) {
        long now = System.currentTimeMillis();

        PartStatus part1Status = selectedParts.getOrDefault(1, false) ? PartStatus.PENDING : PartStatus.BYPASSED;
        PartStatus part2Status = selectedParts.getOrDefault(2, false) ? PartStatus.PENDING : PartStatus.BYPASSED;
        PartStatus part3Status = selectedParts.getOrDefault(3, false) ? PartStatus.PENDING : PartStatus.BYPASSED;

        return SpeakingSimulationSession.SimulationJourney.PartStates.builder()
                .part1(SpeakingSimulationSession.SimulationJourney.PartState.builder()
                        .status(part1Status)
                        .build())
                .part2(SpeakingSimulationSession.SimulationJourney.PartState.builder()
                        .status(part2Status)
                        .build())
                .part3(SpeakingSimulationSession.SimulationJourney.PartState.builder()
                        .status(part3Status)
                        .build())
                .build();
    }

    /**
     * Determines the current part (first non-bypassed part)
     */
    private Integer determineCurrentPart(Map<Integer, Boolean> selectedParts) {
        if (selectedParts.getOrDefault(1, false)) return 1;
        if (selectedParts.getOrDefault(2, false)) return 2;
        if (selectedParts.getOrDefault(3, false)) return 3;
        return 1; // Default fallback
    }

    /**
     * Calculates overall session status based on part states
     */
    private SessionStatus calculateSessionStatus(SpeakingSimulationSession.SimulationJourney.PartStates partStates) {
        List<PartStatus> activePartStatuses = new ArrayList<>();

        if (!partStates.getPart1().getStatus().equals(PartStatus.BYPASSED)) {
            activePartStatuses.add(partStates.getPart1().getStatus());
        }
        if (!partStates.getPart2().getStatus().equals(PartStatus.BYPASSED)) {
            activePartStatuses.add(partStates.getPart2().getStatus());
        }
        if (!partStates.getPart3().getStatus().equals(PartStatus.BYPASSED)) {
            activePartStatuses.add(partStates.getPart3().getStatus());
        }

        // Check if any part is still in progress
        boolean hasInProgress = activePartStatuses.stream()
                .anyMatch(status -> status == PartStatus.PENDING || status == PartStatus.DOING);

        if (hasInProgress) {
            return SessionStatus.IN_PROGRESS;
        }

        // Check if all are submitted but not graded
        boolean allDone = !activePartStatuses.isEmpty() && activePartStatuses.stream()
                .allMatch(status -> status == PartStatus.DONE);

        if (allDone) {
            return SessionStatus.PARTIALLY_COMPLETED;
        }

        // Check if all are graded
        boolean allMarked = !activePartStatuses.isEmpty() && activePartStatuses.stream()
                .allMatch(status -> status == PartStatus.MARKED);

        if (allMarked) {
            return SessionStatus.COMPLETED;
        }

        // Mixed state (some marked, some done) - still in progress
        return SessionStatus.IN_PROGRESS;
    }
}
