package com.engiunity.modules.speaking.service;

import com.engiunity.modules.speaking.dtos.*;
import com.engiunity.modules.speaking.enums.QuestionsSource;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession;
import com.engiunity.modules.speaking.enums.GradingMode;
import com.engiunity.modules.speaking.enums.PartStatus;
import com.engiunity.modules.speaking.enums.SessionStatus;
import com.engiunity.modules.speaking.repositories.SpeakingSimulationSessionRepository;
import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Service layer for Speaking Simulation sessions.
 * Handles session lifecycle, status management, and business logic.
 */
@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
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

        // Handle content generation based on source
        QuestionsSource source = request.getQuestionsSource() != null 
                ? request.getQuestionsSource() 
                : QuestionsSource.AI_GENERATED;

        // Validate topics for AI generation
        if (source == QuestionsSource.AI_GENERATED) {
            validateAITopics(request);
        }

        // Initialize part states based on selection
        var partStates = initializePartStates(request.getSelectedParts());

        // Determine current part (first non-bypassed part)
        Integer currentPart = determineCurrentPart(request.getSelectedParts());

        // Initialize content container
        SpeakingSimulationSession.SimulationContent content = request.getContent();
        String id = UUID.randomUUID().toString();

        if (source == QuestionsSource.AI_GENERATED && (content == null || isContentEmpty(content))) {
            log.info("Generating questions via AI for session");
            var aiRequest = QuestionGenerationRequest.builder()
                    .id(id)
                    .selectedParts(request.getSelectedParts())
                    .part1Topic(request.getPart1Topic())
                    .part1Subtopic(request.getPart1Subtopic())
                    .part2And3Topic(request.getPart2And3Topic())
                    .part2And3Subtopic(request.getPart2And3Subtopic())
                    .build();
            
            var aiResponse = speakingAIService.generateQuestions(userId.toString(), aiRequest);
            content = aiResponse.getContent();
            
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

        // Metadata (source, difficulty, notes) only applies to manual or CSV imports
        SpeakingSimulationSession.SessionMetadata metadata = request.getMetadata();
        if (source == QuestionsSource.AI_GENERATED) {
            metadata = null;
        }

        SpeakingSimulationSession session = SpeakingSimulationSession.builder()
                .id(id)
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
                        .metadata(metadata)
                        .build())
                .journey(SpeakingSimulationSession.SimulationJourney.builder()
                        .currentPart(currentPart)
                        .overallStatus(calculateSessionStatus(partStates, content))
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
     * Retrieves a session by ID with ownership verification
     */
    public SpeakingSimulationSession getSessionById(String id, Long userId) {
        SpeakingSimulationSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to session");
        }

        return session;
    }

    /**
     * Clones an existing speaking simulation session
     */
    public SpeakingSimulationSession cloneSession(String originalId, Long userId, CloneSimulationSessionRequest request) {
        log.info("Cloning speaking simulation session: {} for user: {}", originalId, userId);

        // Load original session
        SpeakingSimulationSession original = getSessionById(originalId, userId);

        // Reset part states based on original selection
        var partStates = initializePartStates(original.getConfig().getSelectedParts());

        // Determine current part (first non-bypassed part)
        Integer currentPart = determineCurrentPart(original.getConfig().getSelectedParts());

        // Construct new content (only copy questions/cue card)
        SpeakingSimulationSession.SimulationContent originalContent = original.getContent();
        SpeakingSimulationSession.SimulationContent newContent = SpeakingSimulationSession.SimulationContent.builder()
                .part1(SpeakingSimulationSession.SimulationContent.Part1Content.builder()
                        .questions(new ArrayList<>(originalContent.getPart1().getQuestions()))
                        .responses(new ArrayList<>())
                        .build())
                .part2(SpeakingSimulationSession.SimulationContent.Part2Content.builder()
                        .cueCard(originalContent.getPart2().getCueCard())
                        .preparationNotes(null)
                        .mainResponse(null)
                        .wordCount(null)
                        .build())
                .part3(SpeakingSimulationSession.SimulationContent.Part3Content.builder()
                        .questions(new ArrayList<>(originalContent.getPart3().getQuestions()))
                        .responses(new ArrayList<>())
                        .build())
                .build();

        String newId = UUID.randomUUID().toString();

        SpeakingSimulationSession clonedSession = SpeakingSimulationSession.builder()
                .id(newId)
                .userId(userId)
                .config(SpeakingSimulationSession.SessionConfig.builder()
                        .name(request.getName())
                        .gradingMode(request.getGradingMode())
                        .selectedParts(original.getConfig().getSelectedParts())
                        .questionsSource(QuestionsSource.MANUAL) // Force to MANUAL for clones
                        .part1Topic(original.getConfig().getPart1Topic())
                        .part1Subtopic(original.getConfig().getPart1Subtopic())
                        .part2And3Topic(original.getConfig().getPart2And3Topic())
                        .part2And3Subtopic(original.getConfig().getPart2And3Subtopic())
                        .metadata(SpeakingSimulationSession.SessionMetadata.builder()
                                .source(request.getSource())
                                .difficulty(request.getDifficulty())
                                .notes(request.getNotes())
                                .clonedFrom(originalId)
                                .build())
                        .build())
                .journey(SpeakingSimulationSession.SimulationJourney.builder()
                        .currentPart(currentPart)
                        .overallStatus(calculateSessionStatus(partStates, newContent))
                        .partStates(partStates)
                        .build())
                .content(newContent)
                .createdAt(System.currentTimeMillis())
                .updatedAt(System.currentTimeMillis())
                .build();

        return sessionRepository.save(clonedSession);
    }

    /**
     * Updates session title (name) and metadata (difficulty, source, notes). Partial update: only non-null fields are applied.
     */
    public SpeakingSimulationSession updateSessionMetadata(String id, Long userId, UpdateSessionMetadataRequest request) {
        log.info("Updating session metadata for session: {} by user: {}", id, userId);
        SpeakingSimulationSession session = getSessionById(id, userId);
        var config = session.getConfig();
        if (config == null) {
            config = SpeakingSimulationSession.SessionConfig.builder().build();
            session.setConfig(config);
        }

        if (request.getName() != null) {
            config.setName(request.getName());
        }

        if (request.getDifficulty() != null || request.getSource() != null || request.getNotes() != null) {
            SpeakingSimulationSession.SessionMetadata meta = config.getMetadata();
            if (meta == null) {
                meta = SpeakingSimulationSession.SessionMetadata.builder().build();
                config.setMetadata(meta);
            }
            if (request.getDifficulty() != null) meta.setDifficulty(request.getDifficulty());
            if (request.getSource() != null) meta.setSource(request.getSource());
            if (request.getNotes() != null) meta.setNotes(request.getNotes());
        }

        session.setUpdatedAt(System.currentTimeMillis());
        return sessionRepository.save(session);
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

            // Questions source filter
            if (filter.getQuestionsSource() != null) {
                criteriaList.add(Criteria.where("config.questionsSource").is(filter.getQuestionsSource()));
            }

            // Part filter (checks if the specific part is selected)
            if (filter.getPart() != null) {
                criteriaList.add(Criteria.where("config.selectedParts." + filter.getPart()).is(true));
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
     * Submits a response to a specific question or cue card
     */
    public SpeakingSimulationSession submitResponse(String id, Long userId, SubmitResponseRequest request) {
        log.info("Submitting response for session: {}, part: {}", id, request.getPartNumber());
        SpeakingSimulationSession session = getSessionById(id, userId);
        SpeakingSimulationSession.SimulationContent content = session.getContent();
        SpeakingSimulationSession.SimulationJourney journey = session.getJourney();

        int partNumber = request.getPartNumber();
        long now = System.currentTimeMillis();

        if (partNumber == 1) {
            SpeakingSimulationSession.SimulationContent.Response response = SpeakingSimulationSession.SimulationContent.Response.builder()
                    .questionId(request.getQuestionId())
                    .responseText(request.getResponseText())
                    .wordCount(countWords(request.getResponseText()))
                    .submittedAt(now)
                    .build();
            
            // Remove old response for the same question if exists, then add new one
            content.getPart1().getResponses().removeIf(r -> r.getQuestionId().equals(request.getQuestionId()));
            content.getPart1().getResponses().add(response);
            
            // Update part status to DOING if it was PENDING
            if (journey.getPartStates().getPart1().getStatus() == PartStatus.PENDING) {
                journey.getPartStates().getPart1().setStatus(PartStatus.DOING);
                journey.getPartStates().getPart1().setStartedAt(now);
            }
        } else if (partNumber == 2) {
            content.getPart2().setMainResponse(request.getResponseText());
            content.getPart2().setWordCount(countWords(request.getResponseText()));
            
            if (journey.getPartStates().getPart2().getStatus() == PartStatus.PENDING) {
                journey.getPartStates().getPart2().setStatus(PartStatus.DOING);
                journey.getPartStates().getPart2().setStartedAt(now);
            }
        } else if (partNumber == 3) {
            SpeakingSimulationSession.SimulationContent.Response response = SpeakingSimulationSession.SimulationContent.Response.builder()
                    .questionId(request.getQuestionId())
                    .responseText(request.getResponseText())
                    .wordCount(countWords(request.getResponseText()))
                    .submittedAt(now)
                    .build();
            
            content.getPart3().getResponses().removeIf(r -> r.getQuestionId().equals(request.getQuestionId()));
            content.getPart3().getResponses().add(response);
            
            if (journey.getPartStates().getPart3().getStatus() == PartStatus.PENDING) {
                journey.getPartStates().getPart3().setStatus(PartStatus.DOING);
                journey.getPartStates().getPart3().setStartedAt(now);
            }
        } else {
            throw new RuntimeException("Invalid part number: " + partNumber);
        }

        // Recalculate status - will move from NEW to IN_PROGRESS if this is the first response
        journey.setOverallStatus(calculateSessionStatus(journey.getPartStates(), content));
        session.setUpdatedAt(now);

        return sessionRepository.save(session);
    }

    private int countWords(String text) {
        if (text == null || text.isBlank()) return 0;
        return text.trim().split("\\s+").length;
    }

    /**
     * Archives a session
     */
    public SpeakingSimulationSession archiveSession(String id, Long userId) {
        SpeakingSimulationSession session = getSessionById(id, userId);
        
        session.getJourney().setOverallStatus(SessionStatus.ARCHIVED);
        session.setArchivedAt(System.currentTimeMillis());
        session.setUpdatedAt(System.currentTimeMillis());
        
        return sessionRepository.save(session);
    }

    /**
     * Unarchives a session, restoring it to appropriate active status
     */
    public SpeakingSimulationSession unarchiveSession(String id, Long userId) {
        SpeakingSimulationSession session = getSessionById(id, userId);

        if (session.getJourney().getOverallStatus() != SessionStatus.ARCHIVED) {
            throw new RuntimeException("Only archived sessions can be unarchived");
        }

        // Recalculate status based on part states and content
        SessionStatus newStatus = calculateSessionStatus(session.getJourney().getPartStates(), session.getContent());
        session.getJourney().setOverallStatus(newStatus);
        session.setArchivedAt(null);
        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Soft deletes a session (only archived sessions can be deleted)
     */
    public void deleteSession(String id, Long userId) {
        SpeakingSimulationSession session = getSessionById(id, userId);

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
     * Validates topics for AI generation
     */
    private void validateAITopics(CreateSimulationSessionRequest request) {
        Map<Integer, Boolean> selectedParts = request.getSelectedParts();
        if (selectedParts == null || selectedParts.isEmpty()) {
            throw new RuntimeException("No parts selected for AI generation");
        }
        
        if (Boolean.TRUE.equals(selectedParts.get(1)) && (request.getPart1Topic() == null || request.getPart1Topic().isBlank())) {
            throw new RuntimeException("Topic for Part 1 is required for AI generation");
        }
        
        boolean needsPart23Topic = Boolean.TRUE.equals(selectedParts.get(2)) || Boolean.TRUE.equals(selectedParts.get(3));
        if (needsPart23Topic && (request.getPart2And3Topic() == null || request.getPart2And3Topic().isBlank())) {
            throw new RuntimeException("Topic for Part 2 & 3 is required for AI generation");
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
     * Calculates overall session status based on part states and existing responses
     */
    private SessionStatus calculateSessionStatus(
            SpeakingSimulationSession.SimulationJourney.PartStates partStates,
            SpeakingSimulationSession.SimulationContent content) {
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

        // A session is NEW only if it has NO responses yet
        if (!hasAnyResponse(content)) {
            return SessionStatus.NEW;
        }

        // Check if any part is still in progress (PENDING or DOING)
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

    private boolean hasAnyResponse(SpeakingSimulationSession.SimulationContent content) {
        if (content == null) return false;
        
        boolean hasPart1Response = content.getPart1() != null && content.getPart1().getResponses() != null && !content.getPart1().getResponses().isEmpty();
        boolean hasPart2Response = content.getPart2() != null && content.getPart2().getMainResponse() != null && !content.getPart2().getMainResponse().isBlank();
        boolean hasPart3Response = content.getPart3() != null && content.getPart3().getResponses() != null && !content.getPart3().getResponses().isEmpty();
        
        return hasPart1Response || hasPart2Response || hasPart3Response;
    }

    /**
     * Submits all responses for a specific part (NO auto-grading).
     */
    public SpeakingSimulationSession submitPart(String id, Long userId, com.engiunity.modules.speaking.dtos.SubmitPartRequest request) {
        log.info("Submitting Part {} for session: {}", request.getPartNumber(), id);
        SpeakingSimulationSession session = getSessionById(id, userId);
        
        Integer partNumber = request.getPartNumber();
        long now = System.currentTimeMillis();
        
        // Save all responses for the part
        if (partNumber == 1 || partNumber == 3) {
            saveQAResponses(session, partNumber, request.getResponses(), now);
        } else if (partNumber == 2) {
            savePart2Response(session, request.getPart2Response(), now);
        }
        
        // Update part status to DONE (user must manually grade)
        updatePartStatus(session, partNumber, PartStatus.DONE, now);
        
        // Update session status
        session.getJourney().setOverallStatus(calculateSessionStatus(session.getJourney().getPartStates(), session.getContent()));
        session.setUpdatedAt(now);
        
        return sessionRepository.save(session);
    }

    /**
     * Manually grade a specific part (PER_PART mode).
     */
    public SpeakingSimulationSession gradePartManually(String id, Long userId, Integer partNumber) {
        log.info("Manually grading Part {} for session: {}", partNumber, id);
        SpeakingSimulationSession session = getSessionById(id, userId);
        
        // Validate grading mode - cannot grade individual parts in FINAL mode
        if (session.getConfig().getGradingMode() == GradingMode.FINAL) {
            throw new IllegalStateException(
                "Cannot grade individual parts when gradingMode is FINAL. " +
                "Please use submitAndGradeAll endpoint to grade all parts together."
            );
        }
        
        // Verify part is DONE (not already MARKED)
        PartStatus status = getPartStatus(session, partNumber);
        if (status != PartStatus.DONE) {
            throw new RuntimeException("Part must be submitted (DONE) before grading. Current status: " + status);
        }
        
        // Grade the part
        gradePart(session, partNumber);
        
        // Update session status
        session.getJourney().setOverallStatus(calculateSessionStatus(session.getJourney().getPartStates(), session.getContent()));
        session.setUpdatedAt(System.currentTimeMillis());
        
        return sessionRepository.save(session);
    }

    /**
     * Submits and grades all parts together (FINAL mode only).
     */
    public SpeakingSimulationSession submitAndGradeAll(String id, Long userId) {
        log.info("Submitting and grading all parts for session: {}", id);
        SpeakingSimulationSession session = getSessionById(id, userId);
        
        if (session.getConfig().getGradingMode() != GradingMode.FINAL) {
            throw new RuntimeException("This endpoint is only for FINAL grading mode");
        }
        
        // Grade all parts in a single AI call
        gradeAllParts(session);
        
        // Update session status to COMPLETED
        session.getJourney().setOverallStatus(SessionStatus.COMPLETED);
        session.setUpdatedAt(System.currentTimeMillis());
        
        return sessionRepository.save(session);
    }

    /**
     * Gets details for a specific part including questions and current responses.
     */
    public PartDetailsResponse getPartDetails(String id, Long userId, Integer partNumber) {
        SpeakingSimulationSession session = getSessionById(id, userId);
        SpeakingSimulationSession.SimulationContent content = session.getContent();
        
        var builder = PartDetailsResponse.builder()
                .partNumber(partNumber)
                .status(getPartStatus(session, partNumber));
        
        if (partNumber == 1) {
            builder.questions(content.getPart1().getQuestions())
                   .currentResponses(content.getPart1().getResponses())
                   .grading(content.getPart1().getGrading())
                   .suggestionHistory(content.getPart1().getSuggestionHistory());
        } else if (partNumber == 2) {
            builder.cueCard(content.getPart2().getCueCard())
                   .preparationNotes(content.getPart2().getPreparationNotes())
                   .mainResponse(content.getPart2().getMainResponse())
                   .wordCount(content.getPart2().getWordCount())
                   .grading(content.getPart2().getGrading())
                   .suggestionHistory(content.getPart2().getSuggestionHistory());
        } else if (partNumber == 3) {
            builder.questions(content.getPart3().getQuestions())
                   .currentResponses(content.getPart3().getResponses())
                   .grading(content.getPart3().getGrading())
                   .suggestionHistory(content.getPart3().getSuggestionHistory());
        }
        
        return builder.build();
    }

    /**
     * Generates example responses for all parts in one go (Final Mode).
     */
    public SpeakingSimulationSession generateAllExampleResponsesFinal(String id, Long userId, GenerateExampleResponseRequest request) {
        log.info("Generating all example responses for session: {} using FINAL mode with target increment: {} and mode: {}", 
                id, request.getTargetBandIncrement(), request.getMode());
        SpeakingSimulationSession session = getSessionById(id, userId);
        
        // Relaxed: Allow for both FINAL and PER_PART modes
        // but still require at least some grading to have occurred for target calculation
        if (session.getGradingSummary() == null || session.getGradingSummary().getOverallBand() == null) {
             boolean hasAnyGradedPart = session.getContent().getPart1().getGrading() != null ||
                                      session.getContent().getPart2().getGrading() != null ||
                                      session.getContent().getPart3().getGrading() != null;
            if (!hasAnyGradedPart) {
                throw new RuntimeException("Cannot generate all example responses for an ungraded session. Please grade the session or at least one part first.");
            }
        }

        // Uniqueness Check for all parts
        // We consider it a duplicate if ANY part already has this exact mode+increment
        var partStates = session.getJourney().getPartStates();

        // Determine which parts to process: must be selected AND not bypassed
        List<Integer> partsToProcess = session.getConfig().getSelectedParts().entrySet().stream()
                .filter(Map.Entry::getValue)
                .map(Map.Entry::getKey)
                .filter(partNum -> {
                    if (partNum == 1) return partStates.getPart1().getStatus() != PartStatus.BYPASSED;
                    if (partNum == 2) return partStates.getPart2().getStatus() != PartStatus.BYPASSED;
                    if (partNum == 3) return partStates.getPart3().getStatus() != PartStatus.BYPASSED;
                    return false;
                })
                .sorted()
                .toList();

        if (partsToProcess.isEmpty()) {
            log.warn("No valid parts to process for example responses in session: {}", id);
            return session;
        }

        // Gather context ONLY for parts to process
        // Prepare context and check for existing samples to avoid duplicates
        List<Integer> finalPartsToProcess = new ArrayList<>();
        List<Integer> skippedParts = new ArrayList<>();
        Double targetInc = request.getTargetBandIncrement();
        String genMode = request.getMode().name();

        for (Integer partNum : partsToProcess) {
            List<SpeakingSimulationSession.SimulationContent.SuggestedVersion> existingSets = null;
            if (partNum == 1) existingSets = session.getContent().getPart1().getSuggestionHistory();
            else if (partNum == 2) existingSets = session.getContent().getPart2().getSuggestionHistory();
            else if (partNum == 3) existingSets = session.getContent().getPart3().getSuggestionHistory();

            boolean exists = existingSets != null && existingSets.stream().anyMatch(s ->
                    genMode.equals(s.getType()) &&
                    s.getTargetBandIncrement() != null &&
                    Math.abs(s.getTargetBandIncrement() - targetInc) < 0.01
            );

            if (exists) {
                skippedParts.add(partNum);
            } else {
                finalPartsToProcess.add(partNum);
            }
        }

        if (finalPartsToProcess.isEmpty()) {
            log.info("All selected parts for FINAL generation already have matching example responses. Skipping AI call.");
            session.setNoticeMessage("Sample answers already exist for all selected parts with the same mode and increment. Skipping generation.");
            return sessionRepository.save(session);
        }

        if (!skippedParts.isEmpty()) {
            session.setNoticeMessage("Sample answers already exist for Part(s): " + skippedParts + ". These were skipped.");
        }

        String p1Q = "";
        String p1R = "";
        if (finalPartsToProcess.contains(1)) {
            p1Q = formatQuestions(session.getContent().getPart1().getQuestions());
            p1R = formatResponses(session.getContent().getPart1().getResponses());
        }
        
        String p2Q = "";
        String p2R = "";
        if (finalPartsToProcess.contains(2)) {
            p2Q = formatPart2CueCard(session);
            p2R = session.getContent().getPart2().getMainResponse();
        }
        
        String p3Q = "";
        String p3R = "";
        if (finalPartsToProcess.contains(3)) {
            p3Q = formatQuestions(session.getContent().getPart3().getQuestions());
            p3R = formatResponses(session.getContent().getPart3().getResponses());
        }

        Double currentOverallBand = null;
        // ... (existing band score calculation) ...
        if (session.getGradingSummary() != null && session.getGradingSummary().getOverallBand() != null) {
            currentOverallBand = session.getGradingSummary().getOverallBand();
        } else {
            List<Double> scores = new ArrayList<>();
            if (session.getContent().getPart1().getGrading() != null) scores.add(session.getContent().getPart1().getGrading().getOverallBand());
            if (session.getContent().getPart2().getGrading() != null) scores.add(session.getContent().getPart2().getGrading().getOverallBand());
            if (session.getContent().getPart3().getGrading() != null) scores.add(session.getContent().getPart3().getGrading().getOverallBand());
            if (!scores.isEmpty()) {
                currentOverallBand = scores.stream().mapToDouble(d -> d).average().orElse(6.0);
            } else {
                currentOverallBand = 6.0;
            }
        }

        // Call AI Service
        Map<Integer, SpeakingSimulationSession.SimulationContent.SuggestedVersion> resultMap = 
                speakingAIService.generateAllExampleResponsesFinal(
                        userId.toString(),
                        id,
                        finalPartsToProcess,
                        session.getConfig().getPart1Topic(),
                        session.getConfig().getPart2And3Topic(),
                        p1Q, p1R,
                        p2Q, p2R,
                        p3Q, p3R,
                        currentOverallBand,
                        request.getTargetBandIncrement(),
                        request.getMode().name()
                );

        // Update session with results and set targetBandIncrement
        resultMap.values().forEach(s -> s.setTargetBandIncrement(request.getTargetBandIncrement()));

        if (resultMap.containsKey(1)) {
            session.getContent().getPart1().getSuggestionHistory().add(resultMap.get(1));
        }
        if (resultMap.containsKey(2)) {
            session.getContent().getPart2().getSuggestionHistory().add(resultMap.get(2));
        }
        if (resultMap.containsKey(3)) {
            session.getContent().getPart3().getSuggestionHistory().add(resultMap.get(3));
        }

        session.setUpdatedAt(System.currentTimeMillis());
        return sessionRepository.save(session);
    }

    /**
     * Generates example responses for a specific part by gathering context and calling AI.
     */
    public SpeakingSimulationSession generateExampleResponses(String id, Integer partNumber, Long userId, GenerateExampleResponseRequest request) {
        log.info("Generating example responses for session: {} Part: {} (Mode: {})", id, partNumber, request.getMode());
        SpeakingSimulationSession session = getSessionById(id, userId);
        
        // Validate grading exists
        com.engiunity.modules.speaking.entities.SpeakingSimulationSession.SimulationContent.PartGrading grading = null;
        if (partNumber == 1) grading = session.getContent().getPart1().getGrading();
        else if (partNumber == 2) grading = session.getContent().getPart2().getGrading();
        else if (partNumber == 3) grading = session.getContent().getPart3().getGrading();

        if (grading == null) {
            throw new RuntimeException("Cannot generate example responses for an ungraded part. Please grade Part " + partNumber + " first.");
        }

        // Restrict individual generation if session is in FINAL mode
        if (session.getConfig().getGradingMode() == GradingMode.FINAL) {
            throw new RuntimeException("Individual part sample generation is disabled in FINAL mode. Please use full-session generation (Generate All).");
        }
        
        // Uniqueness Check: Check if a set with the same mode and increment already exists
        List<SpeakingSimulationSession.SimulationContent.SuggestedVersion> existingSets = null;
        if (partNumber == 1) existingSets = session.getContent().getPart1().getSuggestionHistory();
        else if (partNumber == 2) existingSets = session.getContent().getPart2().getSuggestionHistory();
        else if (partNumber == 3) existingSets = session.getContent().getPart3().getSuggestionHistory();

        if (existingSets != null) {
            Double targetInc = request.getTargetBandIncrement();
            String mode = request.getMode().name();
            boolean isExists = existingSets.stream().anyMatch(s -> 
                mode.equals(s.getType()) && 
                s.getTargetBandIncrement() != null && 
                Math.abs(s.getTargetBandIncrement() - targetInc) < 0.01
            );
            
            if (isExists) {
                log.info("Example response set already exists for Part {} with Mode: {} and Increment: {}. Skipping AI call.", partNumber, mode, targetInc);
                session.setNoticeMessage("Sample answers already exist for Part " + partNumber + " with the same mode and increment. Skipping generation.");
                return sessionRepository.save(session);
            }
        }

        // Gather Context
        String topic = partNumber == 1 ? session.getConfig().getPart1Topic() : session.getConfig().getPart2And3Topic();
        String questions = "";
        String responses = "";
        Double currentBand = null;

        if (partNumber == 1) {
            questions = formatQuestions(session.getContent().getPart1().getQuestions());
            responses = formatResponses(session.getContent().getPart1().getResponses());
            if (session.getContent().getPart1().getGrading() != null) {
                currentBand = session.getContent().getPart1().getGrading().getOverallBand();
            }
        } else if (partNumber == 2) {
            questions = formatPart2CueCard(session);
            responses = session.getContent().getPart2().getMainResponse();
            if (session.getContent().getPart2().getGrading() != null) {
                currentBand = session.getContent().getPart2().getGrading().getOverallBand();
            }
        } else if (partNumber == 3) {
            questions = formatQuestions(session.getContent().getPart3().getQuestions());
            responses = formatResponses(session.getContent().getPart3().getResponses());
            if (session.getContent().getPart3().getGrading() != null) {
                currentBand = session.getContent().getPart3().getGrading().getOverallBand();
            }
        }

        // Call AI Service
        SpeakingSimulationSession.SimulationContent.SuggestedVersion suggestionSet = 
                speakingAIService.generateExampleResponses(
                        userId.toString(),
                        id,
                        partNumber,
                        request.getMode().name(),
                        request.getTargetBandIncrement(),
                        topic,
                        questions,
                        responses,
                        currentBand
                );

        // Set the metadata
        suggestionSet.setTargetBandIncrement(request.getTargetBandIncrement());

        // Update session
        if (partNumber == 1) {
            session.getContent().getPart1().getSuggestionHistory().add(suggestionSet);
        } else if (partNumber == 2) {
            session.getContent().getPart2().getSuggestionHistory().add(suggestionSet);
        } else if (partNumber == 3) {
            session.getContent().getPart3().getSuggestionHistory().add(suggestionSet);
        }

        return sessionRepository.save(session);
    }

    private String formatQuestions(List<SpeakingSimulationSession.SimulationContent.Question> questions) {
        if (questions == null) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < questions.size(); i++) {
            SpeakingSimulationSession.SimulationContent.Question q = questions.get(i);
            sb.append("[QuestionID: ").append(q.getId()).append("]\n");
            sb.append("Q").append(i + 1).append(": ").append(q.getQuestionText()).append("\n\n");
        }
        return sb.toString();
    }

    private String formatResponses(List<SpeakingSimulationSession.SimulationContent.Response> responses) {
        if (responses == null) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < responses.size(); i++) {
            SpeakingSimulationSession.SimulationContent.Response r = responses.get(i);
            sb.append("[QuestionID: ").append(r.getQuestionId()).append("]\n");
            sb.append("A").append(i + 1).append(": ").append(r.getResponseText()).append("\n\n");
        }
        return sb.toString();
    }

    /**
     * Gets overall session summary with all parts grading.
     */
    public SessionSummaryResponse getSessionSummary(String id, Long userId) {
        SpeakingSimulationSession session = getSessionById(id, userId);
        SpeakingSimulationSession.SimulationContent content = session.getContent();
        SpeakingSimulationSession.SimulationJourney.PartStates partStates = session.getJourney().getPartStates();
        
        // Get persistent overall band and summary
        Double overallBand = session.getGradingSummary() != null ? session.getGradingSummary().getOverallBand() : null;
        
        return SessionSummaryResponse.builder()
                .id(session.getId())
                .gradingMode(session.getConfig().getGradingMode())
                .part1(SessionSummaryResponse.PartSummary.builder()
                        .partNumber(1)
                        .status(partStates.getPart1().getStatus())
                        .grading(content.getPart1().getGrading())
                        .suggestionHistory(content.getPart1().getSuggestionHistory())
                        .build())
                .part2(SessionSummaryResponse.PartSummary.builder()
                        .partNumber(2)
                        .status(partStates.getPart2().getStatus())
                        .grading(content.getPart2().getGrading())
                        .suggestionHistory(content.getPart2().getSuggestionHistory())
                        .build())
                .part3(SessionSummaryResponse.PartSummary.builder()
                        .partNumber(3)
                        .status(partStates.getPart3().getStatus())
                        .grading(content.getPart3().getGrading())
                        .suggestionHistory(content.getPart3().getSuggestionHistory())
                        .build())
                .gradingSummary(session.getGradingSummary())
                .build();
    }

    // Helper methods
    
    private void saveQAResponses(SpeakingSimulationSession session, Integer partNumber, 
                                  List<com.engiunity.modules.speaking.dtos.SubmitPartRequest.QuestionResponse> responses, long now) {
        if (responses == null) return;
        
        List<SpeakingSimulationSession.SimulationContent.Response> convertedResponses = new ArrayList<>();
        for (var qr : responses) {
            convertedResponses.add(SpeakingSimulationSession.SimulationContent.Response.builder()
                    .questionId(qr.getQuestionId())
                    .responseText(qr.getResponseText())
                    .wordCount(countWords(qr.getResponseText()))
                    .submittedAt(now)
                    .build());
        }
        
        if (partNumber == 1) {
            session.getContent().getPart1().setResponses(convertedResponses);
        } else if (partNumber == 3) {
            session.getContent().getPart3().setResponses(convertedResponses);
        }
    }
    
    private void savePart2Response(SpeakingSimulationSession session, 
                                    com.engiunity.modules.speaking.dtos.SubmitPartRequest.Part2Response part2Response, long now) {
        if (part2Response == null) return;
        
        session.getContent().getPart2().setPreparationNotes(part2Response.getPreparationNotes());
        session.getContent().getPart2().setMainResponse(part2Response.getMainResponse());
        session.getContent().getPart2().setWordCount(countWords(part2Response.getMainResponse()));
    }
    
    private void updatePartStatus(SpeakingSimulationSession session, Integer partNumber, PartStatus status, long now) {
        SpeakingSimulationSession.SimulationJourney.PartState partState = getPartState(session, partNumber);
        partState.setStatus(status);
        
        if (status == PartStatus.DONE) {
            partState.setSubmittedAt(now);
        } else if (status == PartStatus.MARKED) {
            partState.setGradedAt(now);
        }
    }
    
    private PartStatus getPartStatus(SpeakingSimulationSession session, Integer partNumber) {
        return getPartState(session, partNumber).getStatus();
    }
    
    private SpeakingSimulationSession.SimulationJourney.PartState getPartState(SpeakingSimulationSession session, Integer partNumber) {
        if (partNumber == 1) return session.getJourney().getPartStates().getPart1();
        if (partNumber == 2) return session.getJourney().getPartStates().getPart2();
        if (partNumber == 3) return session.getJourney().getPartStates().getPart3();
        throw new RuntimeException("Invalid part number: " + partNumber);
    }
    
    private void gradePart(SpeakingSimulationSession session, Integer partNumber) {
        log.info("Grading Part {} using PER_PART mode", partNumber);
        
        String topic = partNumber == 1 ? session.getConfig().getPart1Topic() : session.getConfig().getPart2And3Topic();
        String contentToGrade;
        
        if (partNumber == 2) {
            String cueCard = formatPart2CueCard(session);
            String response = session.getContent().getPart2().getMainResponse();
            contentToGrade = "Cue Card:\n" + cueCard + "\n\nUser Response:\n" + (response != null ? response : "[No response]");
        } else {
            contentToGrade = formatQuestionsAndResponses(session, partNumber);
        }
        
        List<Integer> selectedParts = session.getConfig().getSelectedParts().entrySet().stream()
                .filter(Map.Entry::getValue)
                .map(Map.Entry::getKey)
                .sorted()
                .toList();

        SpeakingSimulationSession.SimulationContent.PartGrading grading = speakingAIService.gradePartPerPart(
                session.getUserId().toString(),
                session.getId(),
                selectedParts,
                partNumber,
                topic,
                contentToGrade
        );
        
        // Save grading result
        if (partNumber == 1) {
            session.getContent().getPart1().setGrading(grading);
        } else if (partNumber == 2) {
            session.getContent().getPart2().setGrading(grading);
        } else if (partNumber == 3) {
            session.getContent().getPart3().setGrading(grading);
        }
        
        // Update part status to MARKED
        updatePartStatus(session, partNumber, PartStatus.MARKED, System.currentTimeMillis());

        // Calculate and set persistent overallBand
        updateGradingSummary(session);
    }
    
    private void gradeAllParts(SpeakingSimulationSession session) {
        log.info("Grading all parts using FINAL mode");
        
        String part1QA = formatQuestionsAndResponses(session, 1);
        String part2CueCard = formatPart2CueCard(session);
        String part2Response = session.getContent().getPart2().getMainResponse();
        String part3QA = formatQuestionsAndResponses(session, 3);

        List<Integer> selectedParts = session.getConfig().getSelectedParts().entrySet().stream()
                .filter(Map.Entry::getValue)
                .map(Map.Entry::getKey)
                .sorted()
                .toList();
        
        SpeakingAIService.FinalGradingResult result = 
                speakingAIService.gradeAllPartsFinal(
                        session.getUserId().toString(),
                        session.getId(),
                        selectedParts,
                        session.getConfig().getPart1Topic(),
                        session.getConfig().getPart2And3Topic(),
                        part1QA,
                        part2CueCard,
                        part2Response,
                        part3QA
                );
        
        Map<Integer, SpeakingSimulationSession.SimulationContent.PartGrading> gradingMap = result.getParts();
        
        // Save session-wide summary
        session.setGradingSummary(result.getSummary());
        
        // Save grading results
        long now = System.currentTimeMillis();
        if (gradingMap.containsKey(1)) {
            session.getContent().getPart1().setGrading(gradingMap.get(1));
            updatePartStatus(session, 1, PartStatus.MARKED, now);
        }
        if (gradingMap.containsKey(2)) {
            session.getContent().getPart2().setGrading(gradingMap.get(2));
            updatePartStatus(session, 2, PartStatus.MARKED, now);
        }
        if (gradingMap.containsKey(3)) {
            session.getContent().getPart3().setGrading(gradingMap.get(3));
            updatePartStatus(session, 3, PartStatus.MARKED, now);
        }

        // Calculate and set persistent overallBand
        updateGradingSummary(session);
    }

    private void updateGradingSummary(SpeakingSimulationSession session) {
        SpeakingSimulationSession.GradingSummary summary = session.getGradingSummary();
        if (summary == null) {
            summary = SpeakingSimulationSession.GradingSummary.builder().build();
            session.setGradingSummary(summary);
        }

        var partStates = session.getJourney().getPartStates();
        double sum = 0;
        int count = 0;

        if (!partStates.getPart1().getStatus().equals(PartStatus.BYPASSED) &&
            session.getContent().getPart1().getGrading() != null) {
            sum += session.getContent().getPart1().getGrading().getOverallBand();
            count++;
        }
        if (!partStates.getPart2().getStatus().equals(PartStatus.BYPASSED) &&
            session.getContent().getPart2().getGrading() != null) {
            sum += session.getContent().getPart2().getGrading().getOverallBand();
            count++;
        }
        if (!partStates.getPart3().getStatus().equals(PartStatus.BYPASSED) &&
            session.getContent().getPart3().getGrading() != null) {
            sum += session.getContent().getPart3().getGrading().getOverallBand();
            count++;
        }

        if (count > 0) {
            double overallBand = sum / count;
            // Round to 0.5
            overallBand = Math.round(overallBand * 2) / 2.0;
            summary.setOverallBand(overallBand);
        }
    }
    
    private String formatQuestionsAndResponses(SpeakingSimulationSession session, Integer partNumber) {
        StringBuilder sb = new StringBuilder();
        
        if (partNumber == 1 || partNumber == 3) {
            List<SpeakingSimulationSession.SimulationContent.Question> questions;
            List<SpeakingSimulationSession.SimulationContent.Response> responses;
            
            if (partNumber == 1) {
                questions = session.getContent().getPart1().getQuestions();
                responses = session.getContent().getPart1().getResponses();
            } else {
                questions = session.getContent().getPart3().getQuestions();
                responses = session.getContent().getPart3().getResponses();
            }
            
            for (var question : questions) {
                sb.append("Q: ").append(question.getQuestionText()).append("\n");
                
                // Find matching response
                var response = responses.stream()
                        .filter(r -> r.getQuestionId().equals(question.getId()))
                        .findFirst()
                        .orElse(null);
                
                if (response != null) {
                    sb.append("A: ").append(response.getResponseText()).append("\n\n");
                } else {
                    sb.append("A: [No response]\n\n");
                }
            }
        }
        
        return sb.toString();
    }
    
    private String formatPart2CueCard(SpeakingSimulationSession session) {
        var cueCard = session.getContent().getPart2().getCueCard();
        if (cueCard == null) return "";
        
        StringBuilder sb = new StringBuilder();
        sb.append(cueCard.getInstructions()).append("\n");
        for (String bullet : cueCard.getBulletPoints()) {
            sb.append("• ").append(bullet).append("\n");
        }
        return sb.toString();
    }
}
